// مولّد PDF صغير بيشتغل أوفلاين ومن غير أي مكتبة.
//
// ليه كده: البرنامج بيطبع من نافذة الطباعة بس، ومابينزّلش ملف. مينا بيشتغل من الموبايل
// وبيبعت للعميل على واتساب — لازم **ملف**.
//
// الطريقة: الشكل بيترسم على canvas (زي الورقة، فالعربي بيتشكّل صح) وبيتحوّل JPEG،
// وفوقه **طبقة نص حقيقية غير مرئية** بخط مضمّن (Noto Naskh/Arabic). يعني اللي بيشوفه
// العميل هو الرسم، واللي بيقدر يحدده ويبحث فيه وينسخه هو النص — رقم فاتورة أو بند
// بيتنسخ من الملف زي أي PDF ناتج من وورد.
//
// ليه مش نص مرئي بالكامل: PDF ما بيشكّلش عربي. لو كتبنا الحروف كأساسية، الكلمة تطلع
// مقطّعة وحروفها مش متوصلة — ورق بيتبعت لعميل. عشان كده الرسم هو الظاهر، والنص تحته
// بترتيبه المنطقي عشان النسخ والبحث يطلعوا صح.

const A4 = { w: 595.28, h: 841.89 }; // نقاط (72/بوصة)

/** ترميز بايتات نصية لاتينية (PDF بيرفض أي حاجة بره ASCII في الهيكل). */
const latin1 = (s) => {
  const out = [];
  for (const ch of String(s)) out.push(ch.charCodeAt(0) & 0xff);
  return out;
};

/** نص PDF آمن: سلسلة UTF-16BE بالهيكس. العربي في قوسين عاديين كان بيكسر الملف. */
const pdfString = (s) => {
  let hex = 'FEFF';
  for (let i = 0; i < String(s).length; i += 1) {
    hex += String(s).charCodeAt(i).toString(16).padStart(4, '0').toUpperCase();
  }
  return `<${hex}>`;
};

// ===== قراءة جدول الخط (TTF) =====
// محتاجين تلاتة بس: cmap (حرف ← رقم شكل)، hmtx (عرض الشكل)، head (وحدات الإيم).
function parseTTF(bytes) {
  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const numTables = dv.getUint16(4);
  const tables = {};
  for (let i = 0; i < numTables; i += 1) {
    const at = 12 + i * 16;
    const tag = String.fromCharCode(dv.getUint8(at), dv.getUint8(at + 1), dv.getUint8(at + 2), dv.getUint8(at + 3));
    tables[tag] = { offset: dv.getUint32(at + 8), length: dv.getUint32(at + 12) };
  }
  if (!tables.cmap || !tables.head || !tables.hhea) throw new Error('خط غير صالح');
  const unitsPerEm = dv.getUint16(tables.head.offset + 18) || 1000;
  const numberOfHMetrics = dv.getUint16(tables.hhea.offset + 34);

  // cmap: نختار أول جدول Unicode (منصة 3 ترميز 1 أو 0)
  const cm = tables.cmap.offset;
  const nSub = dv.getUint16(cm + 2);
  let best = 0;
  for (let i = 0; i < nSub; i += 1) {
    const rec = cm + 4 + i * 8;
    const platform = dv.getUint16(rec);
    const encoding = dv.getUint16(rec + 2);
    const sub = cm + dv.getUint32(rec + 4);
    const format = dv.getUint16(sub);
    if (format === 4 && ((platform === 3 && (encoding === 1 || encoding === 10)) || platform === 0)) { best = sub; break; }
  }
  if (!best) throw new Error('cmap غير مدعوم');
  const segX2 = dv.getUint16(best + 6);
  const segCount = segX2 / 2;
  const endAt = best + 14;
  const startAt = endAt + segX2 + 2;
  const deltaAt = startAt + segX2;
  const rangeAt = deltaAt + segX2;
  const gidOf = (code) => {
    if (code > 0xffff) return 0;
    for (let i = 0; i < segCount; i += 1) {
      const end = dv.getUint16(endAt + i * 2);
      if (code > end) continue;
      const start = dv.getUint16(startAt + i * 2);
      if (code < start) return 0;
      const delta = dv.getInt16(deltaAt + i * 2);
      const ro = dv.getUint16(rangeAt + i * 2);
      if (!ro) return (code + delta) & 0xffff;
      const gidAt = rangeAt + i * 2 + ro + (code - start) * 2;
      if (gidAt + 1 >= bytes.length) return 0;
      const g = dv.getUint16(gidAt);
      return g ? (g + delta) & 0xffff : 0;
    }
    return 0;
  };
  const widthOf = (gid) => {
    const idx = gid < numberOfHMetrics ? gid : numberOfHMetrics - 1;
    const at = tables.hmtx.offset + idx * 4;
    if (at + 1 >= bytes.length) return 0;
    return Math.round((dv.getUint16(at) * 1000) / unitsPerEm);
  };
  return { gidOf, widthOf };
}

let fontCache = null;
/**
 * بيحمّل الخط المضمّن مرة واحدة. لو مش موجود، بيرجّع null وبنسيب الملف صور بس.
 * @returns {Promise<{bytes:Uint8Array, gidOf:Function, widthOf:Function}|null>}
 */
export async function loadPdfFont(url = 'fonts/pdf-text.ttf') {
  if (fontCache) return fontCache;
  try {
    const res = await fetch(url, { cache: 'force-cache' });
    if (!res.ok) return null;
    const bytes = new Uint8Array(await res.arrayBuffer());
    const parsed = parseTTF(bytes);
    fontCache = { bytes, ...parsed };
    return fontCache;
  } catch (e) { return null; }
}

/**
 * يبني ملف PDF من صفحات.
 * @param {{jpeg:Uint8Array, width:number, height:number, texts?:{text:string,x:number,y:number,w:number,size:number,align?:string}[]}[]} pages
 * @param {{title?:string, author?:string, font?:object}} [meta]
 * @returns {Uint8Array}
 */
export function buildPdf(pages, meta = {}) {
  const list = (pages || []).filter((p) => p && p.jpeg && p.jpeg.length);
  if (!list.length) throw new Error('مفيش صفحات');
  const font = meta.font && meta.font.gidOf ? meta.font : null;
  const chunks = [];
  const offsets = [];
  let length = 0;
  const push = (v) => {
    const arr = typeof v === 'string' ? Uint8Array.from(latin1(v)) : v;
    chunks.push(arr);
    length += arr.length;
    return length;
  };
  const obj = (num, body) => { offsets[num] = length; push(`${num} 0 obj\n`); push(body); push('\nendobj\n'); };

  // ترقيم الأوبجكتات: 1 كتالوج · 2 صفحات · 3 معلومات · ثم (صفحة + محتوى + صورة) لكل صفحة · ثم الخط
  const pageCount = list.length;
  const fontBase = 4 + pageCount * 3;
  const fontObj = font ? fontBase : 0;          // Type0
  const cidObj = font ? fontBase + 1 : 0;       // CIDFontType2
  const descObj = font ? fontBase + 2 : 0;      // FontDescriptor
  const fileObj = font ? fontBase + 3 : 0;      // FontFile2
  const toUniObj = font ? fontBase + 4 : 0;     // ToUnicode

  // خرائط الأشكال المستخدمة في الملف كله (للخط والـToUnicode)
  const used = new Map(); // gid -> char
  // حروف الرسم مش دايمًا موجودة في الخط: «×» في المقاس و«−» في السالب. لو سبناها
  // بتختفي من الطبقة النصية، فاللي بينسخ المقاس بيقرا «200 120». بنبدّلها بحرف
  // عادي **في الطبقة غير المرئية بس** — الرسم ما بيتغيّرش.
  const FALLBACK = {
    '\u00d7': 'x', '\u2715': 'x', '\u2716': 'x', '\u2a2f': 'x', '\u00f7': '/',
    '\u2212': '-', '\u2013': '-', '\u2014': '-', '\u2012': '-', '\u2010': '-',
    '\u00a0': ' ', '\u200f': '', '\u200e': '', '\u061c': '', '\ufeff': ''
  };
  const hexOf = (ch) => {
    const code = ch.codePointAt(0);
    let use = ch;
    let gid = font.gidOf(code);
    if (!gid && Object.prototype.hasOwnProperty.call(FALLBACK, ch)) {
      use = FALLBACK[ch];
      if (!use) return '';
      gid = font.gidOf(use.codePointAt(0));
    }
    if (!gid) return '';
    if (!used.has(gid)) used.set(gid, use);
    return gid.toString(16).padStart(4, '0').toUpperCase();
  };
  const widthOfText = (txt, size) => {
    let w = 0;
    for (const ch of txt) {
      const alt = Object.prototype.hasOwnProperty.call(FALLBACK, ch) ? FALLBACK[ch] : ch;
      const g = font.gidOf((alt || ch).codePointAt(0));
      w += g ? font.widthOf(g) : 0;
    }
    return (w / 1000) * size;
  };
  // العربي في الـPDF بيتخزّن بترتيب الرؤية (زي ملفات وورد)، والقارئ بيرجّعه لترتيبه
  // المنطقي لما ينسخ أو يبحث. لو خزّناه منطقي بيطلع معكوس عند النسخ.
  const RTL_RE = /[\u0590-\u05FF\u0600-\u06FF\u0700-\u074F\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;
  const segmentsOf = (text) => {
    const out = [];
    let cur = '';
    let curRtl = null;
    for (const ch of String(text)) {
      const r = RTL_RE.test(ch);
      if (curRtl === null) { curRtl = r; cur = ch; continue; }
      if (r === curRtl) cur += ch;
      else { out.push({ text: cur, rtl: curRtl }); cur = ch; curRtl = r; }
    }
    if (cur) out.push({ text: cur, rtl: curRtl });
    return out;
  };
  // بيرجّع [{hex, x}] — خانة لكل اتجاه، بمكانها من إحداثيات الرسم
  const encodeRun = (t) => {
    if (!font) return [];
    const segs = segmentsOf(t.text);
    if (!segs.length) return [];
    const size = Math.max(4, Number(t.size) || 12);
    const baseRtl = RTL_RE.test(String(t.text).charAt(0));
    const startX = Number(t.x) || 0;
    const totalW = Number(t.w) > 0 ? Number(t.w) : widthOfText(t.text, size);
    const out = [];
    let cursor = baseRtl ? startX + totalW : startX;
    for (const seg of segs) {
      const w = widthOfText(seg.text, size);
      const chars = seg.rtl ? [...seg.text].reverse() : [...seg.text];
      let hex = '';
      for (const ch of chars) hex += hexOf(ch);
      if (hex) out.push({ hex, x: baseRtl ? cursor - w : cursor, y: Number(t.y) || 0, size });
      cursor += baseRtl ? -w : w;
    }
    return out;
  };
  // لازم نبني الترميز قبل كتابة الأوبجكتات
  const encodedPages = list.map((page) => (page.texts || []).map((t) => encodeRun(t)));

  push('%PDF-1.4\n');
  push(Uint8Array.from([0x25, 0xe2, 0xe3, 0xcf, 0xd3, 0x0a])); // سطر بايتات عالية عشان الملف يتحسب ثنائي

  const kids = [];
  for (let i = 0; i < pageCount; i += 1) kids.push(4 + i * 3);
  obj(1, '<< /Type /Catalog /Pages 2 0 R >>');
  obj(2, `<< /Type /Pages /Count ${pageCount} /Kids [${kids.map((k) => `${k} 0 R`).join(' ')}] >>`);
  // معلومات المستند: العربي هيكس UTF-16 — القوسين العاديين كانوا بيكسروا الأوبجكت
  obj(3, `<< /Title ${pdfString(meta.title || 'مستند')} /Producer ${pdfString('Warsha')} >>`);

  list.forEach((page, i) => {
    const pageNum = 4 + i * 3;
    const contentNum = pageNum + 1;
    const imageNum = pageNum + 2;
    const iw = Math.max(1, Math.round(page.width || 1240));
    const ih = Math.max(1, Math.round(page.height || 1754));
    // مقاس الصفحة: A4 افتراضيًا، أو مقاس الرول (نقاط) لو الصفحة حددته —
    // الورقة الحرارية ٥٨ مم = ١٦٤٫٤ نقطة، ٨٠ مم = ٢٢٦٫٨ نقطة
    const pw = Number(page.wPt) > 0 ? Number(page.wPt) : A4.w;
    const ph = Number(page.hPt) > 0 ? Number(page.hPt) : A4.h;
    const scale = Math.min(pw / iw, ph / ih);
    const w = iw * scale;
    const h = ih * scale;
    const x = (pw - w) / 2;
    const y = (ph - h) / 2;
    const res = `<< /XObject << /Im0 ${imageNum} 0 R >>${font ? ` /Font << /F1 ${fontObj} 0 R >>` : ''} >>`;

    // طبقة النص: غير مرئية (3 Tr)، بترتيب منطقي عشان النسخ والبحث
    let textOps = '';
    const runs = encodedPages[i] || [];
    if (font && runs.length) {
      textOps = 'BT\n3 Tr\n';
      for (const t of runs) {
        for (const piece of t) {
          if (!piece || !piece.hex) continue;
          // إحداثيات الصفحة (نقاط) من إحداثيات الصورة
          const px = (Number(piece.x) || 0) * scale + x;
          const py = ph - ((Number(piece.y) || 0) * scale + y);
          textOps += `/F1 ${(Number(piece.size) || 12).toFixed(2)} Tf\n1 0 0 1 ${px.toFixed(2)} ${py.toFixed(2)} Tm\n<${piece.hex}> Tj\n`;
        }
      }
      textOps += 'ET\n';
    }
    const stream = `q\n${w.toFixed(2)} 0 0 ${h.toFixed(2)} ${x.toFixed(2)} ${y.toFixed(2)} cm\n/Im0 Do\nQ\n${textOps}`;

    obj(pageNum, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pw.toFixed(2)} ${ph.toFixed(2)}] /Resources ${res} /Contents ${contentNum} 0 R >>`);
    obj(contentNum, `<< /Length ${latin1(stream).length} >>\nstream\n${stream}endstream`);
    offsets[imageNum] = length;
    push(`${imageNum} 0 obj\n`);
    push(`<< /Type /XObject /Subtype /Image /Width ${iw} /Height ${ih} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${page.jpeg.length} >>\nstream\n`);
    push(page.jpeg);
    push('\nendstream\nendobj\n');
  });

  if (font) {
    const widths = [...used.keys()].sort((a, b) => a - b).map((gid) => `${gid} [${font.widthOf(gid)}]`).join(' ');
    obj(fontObj, `<< /Type /Font /Subtype /Type0 /BaseFont /NotoArabic /Encoding /Identity-H /DescendantFonts [${cidObj} 0 R] /ToUnicode ${toUniObj} 0 R >>`);
    obj(cidObj, `<< /Type /Font /Subtype /CIDFontType2 /BaseFont /NotoArabic /CIDSystemInfo << /Registry (Adobe) /Ordering (Identity) /Supplement 0 >> /FontDescriptor ${descObj} 0 R /DW 1000 /W [${widths}] /CIDToGIDMap /Identity >>`);
    obj(descObj, `<< /Type /FontDescriptor /FontName /NotoArabic /Flags 4 /FontBBox [-600 -400 1600 1200] /ItalicAngle 0 /Ascent 1100 /Descent -400 /CapHeight 700 /StemV 80 /FontFile2 ${fileObj} 0 R >>`);
    offsets[fileObj] = length;
    push(`${fileObj} 0 obj\n`);
    push(`<< /Length ${font.bytes.length} /Length1 ${font.bytes.length} >>\nstream\n`);
    push(font.bytes);
    push('\nendstream\nendobj\n');

    // خريطة الشكل ← الحرف: هي اللي بتخلي النص يتقرا ويتنسخ
    const pairs = [...used.entries()].sort((a, b) => a[0] - b[0]);
    const utf16 = (ch) => {
      const code = ch.codePointAt(0);
      if (code > 0xffff) {
        const v = code - 0x10000;
        return (0xd800 + (v >> 10)).toString(16).padStart(4, '0').toUpperCase()
          + (0xdc00 + (v & 0x3ff)).toString(16).padStart(4, '0').toUpperCase();
      }
      return code.toString(16).padStart(4, '0').toUpperCase();
    };
    let bf = '';
    for (let i = 0; i < pairs.length; i += 100) {
      const part = pairs.slice(i, i + 100);
      bf += `${part.length} beginbfchar\n${part.map(([gid, ch]) => `<${gid.toString(16).padStart(4, '0').toUpperCase()}> <${utf16(ch)}>`).join('\n')}\nendbfchar\n`;
    }
    const cmap = `/CIDInit /ProcSet findresource begin\n12 dict begin\nbegincmap\n/CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def\n/CMapName /Adobe-Identity-UCS def\n/CMapType 2 def\n1 begincodespacerange\n<0000> <FFFF>\nendcodespacerange\n${bf}endcmap\nCMapName currentdict /CMap defineresource pop\nend\nend\n`;
    obj(toUniObj, `<< /Length ${latin1(cmap).length} >>\nstream\n${cmap}endstream`);
  }

  const xrefAt = length;
  const total = font ? fontBase + 5 : 4 + pageCount * 3;
  push(`xref\n0 ${total}\n0000000000 65535 f \n`);
  for (let n = 1; n < total; n += 1) push(`${String(offsets[n] || 0).padStart(10, '0')} 00000 n \n`);
  push(`trailer\n<< /Size ${total} /Root 1 0 R /Info 3 0 R >>\nstartxref\n${xrefAt}\n%%EOF\n`);

  const out = new Uint8Array(length);
  let at = 0;
  for (const c of chunks) { out.set(c, at); at += c.length; }
  return out;
}

/** نفس المولّد بس بيرجّع Blob جاهز للتنزيل أو المشاركة. */
export function buildPdfBlob(pages, meta = {}) {
  const bytes = buildPdf(pages, meta);
  return new Blob([bytes], { type: 'application/pdf' });
}

/** صفحة A4 من canvas: بيرجّع {jpeg, width, height, texts} جاهزة للمولّد. */
export async function pageFromCanvas(canvas, quality = 0.85, texts = []) {
  const blob = await new Promise((res) => canvas.toBlob(res, 'image/jpeg', quality));
  if (!blob) throw new Error('تعذّر تجهيز الصفحة');
  const jpeg = new Uint8Array(await blob.arrayBuffer());
  return { jpeg, width: canvas.width, height: canvas.height, texts };
}
