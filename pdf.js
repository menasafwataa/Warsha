// مولّد PDF صغير بيشتغل أوفلاين ومن غير أي مكتبة.
//
// ليه كده: البرنامج بيطبع من نافذة الطباعة بس، ومابينزّلش ملف. مينا بيشتغل من الموبايل
// وبيبعت للعميل على واتساب — لازم **ملف**.
//
// الطريقة: كل صفحة بتترسم على canvas (زي الورقة الحرارية، فالعربي بيتشكّل صح)،
// وبتتحوّل JPEG، والملف بيحطها في صفحة A4. يعني الـPDF صورة — مش نص قابل للبحث.
// المقابل: مفيش مشاكل خطوط ولا تشكيل عربي، وحجم معقول (٥٠–١٥٠ كيلو للصفحة).

const A4 = { w: 595.28, h: 841.89 }; // نقاط (72/بوصة)

/** ترميز بايتات نصية لاتينية (PDF بيرفض أي حاجة بره ASCII في الهيكل). */
const latin1 = (s) => {
  const out = [];
  for (const ch of String(s)) out.push(ch.charCodeAt(0) & 0xff);
  return out;
};

/**
 * يبني ملف PDF من صفحات صور.
 * @param {{jpeg: Uint8Array, width: number, height: number}[]} pages
 * @param {{title?: string, author?: string}} [meta]
 * @returns {Uint8Array}
 */
export function buildPdf(pages, meta = {}) {
  const list = (pages || []).filter((p) => p && p.jpeg && p.jpeg.length);
  if (!list.length) throw new Error('مفيش صفحات');
  const chunks = [];
  const push = (v) => {
    if (typeof v === 'string') chunks.push(Uint8Array.from(latin1(v)));
    else if (v instanceof Uint8Array) chunks.push(v);
    else if (Array.isArray(v)) chunks.push(Uint8Array.from(v));
    else chunks.push(Uint8Array.from([v & 0xff]));
  };
  const offsets = [];
  let length = 0;
  const emit = (v) => { const before = length; push(v); length += (typeof v === 'string' ? latin1(v).length : (v.length || 0)); return before; };
  const obj = (num, body) => { offsets[num] = emit(`${num} 0 obj\n`); emit(body); emit('\nendobj\n'); };

  emit('%PDF-1.4\n');
  emit(Uint8Array.from([0x25, 0xe2, 0xe3, 0xcf, 0xd3, 0x0a])); // سطر بايتات عالية عشان الملف يتحسب ثنائي

  const pageCount = list.length;
  const kids = [];
  // 1 = Catalog, 2 = Pages, 3 = Info, ثم لكل صفحة: Page + Contents + Image
  const firstPageObj = 4;
  for (let i = 0; i < pageCount; i += 1) kids.push(firstPageObj + i * 3);

  obj(1, '<< /Type /Catalog /Pages 2 0 R >>');
  obj(2, `<< /Type /Pages /Count ${pageCount} /Kids [${kids.map((k) => `${k} 0 R`).join(' ')}] >>`);
  const title = String(meta.title || 'مستند');
  obj(3, `<< /Title (${title.replace(/[()\\]/g, ' ')}) /Producer (Warsha) >>`);

  list.forEach((page, i) => {
    const pageNum = firstPageObj + i * 3;
    const contentNum = pageNum + 1;
    const imageNum = pageNum + 2;
    const iw = Math.max(1, Math.round(page.width || 1240));
    const ih = Math.max(1, Math.round(page.height || 1754));
    // الصورة بتتمط على A4 مع الحفاظ على النسبة، وبتتوسّط
    const scale = Math.min(A4.w / iw, A4.h / ih);
    const w = iw * scale;
    const h = ih * scale;
    const x = (A4.w - w) / 2;
    const y = (A4.h - h) / 2;

    obj(pageNum, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${A4.w.toFixed(2)} ${A4.h.toFixed(2)}] /Resources << /XObject << /Im0 ${imageNum} 0 R >> >> /Contents ${contentNum} 0 R >>`);
    const stream = `q\n${w.toFixed(2)} 0 0 ${h.toFixed(2)} ${x.toFixed(2)} ${y.toFixed(2)} cm\n/Im0 Do\nQ\n`;
    obj(contentNum, `<< /Length ${latin1(stream).length} >>\nstream\n${stream}endstream`);
    offsets[imageNum] = emit(`${imageNum} 0 obj\n`);
    emit(`<< /Type /XObject /Subtype /Image /Width ${iw} /Height ${ih} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${page.jpeg.length} >>\nstream\n`);
    push(page.jpeg);
    length += page.jpeg.length;
    emit('\nendstream\nendobj\n');
  });

  const xrefAt = length;
  const total = firstPageObj + pageCount * 3;
  emit(`xref\n0 ${total}\n0000000000 65535 f \n`);
  for (let n = 1; n < total; n += 1) {
    const off = offsets[n] || 0;
    emit(`${String(off).padStart(10, '0')} 00000 n \n`);
  }
  emit(`trailer\n<< /Size ${total} /Root 1 0 R /Info 3 0 R >>\nstartxref\n${xrefAt}\n%%EOF\n`);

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

/** صفحة A4 من canvas: بيرجّع {jpeg, width, height} جاهزة للمولّد. */
export async function pageFromCanvas(canvas, quality = 0.85) {
  const blob = await new Promise((res) => canvas.toBlob(res, 'image/jpeg', quality));
  if (!blob) throw new Error('تعذّر تجهيز الصفحة');
  const jpeg = new Uint8Array(await blob.arrayBuffer());
  return { jpeg, width: canvas.width, height: canvas.height };
}
