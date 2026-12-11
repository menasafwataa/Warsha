// كتابة ملف Excel (.xlsx) من غير أي مكتبة: ملف zip مخزّن (بدون ضغط) + XML.
// كل تقرير في البرنامج بيقدر يطلع Excel زي ما بيطلع ورق، والملف بيفتح على الموبايل
// (Excel / Google Sheets / WPS) وبيتعامل مع العربي والاتجاه من اليمين.
//
// الاستخدام:
//   const bytes = buildXlsx([{ name: 'المواد', rows: [['الاسم','العدد'], ['حلق', 4]] }]);
//   download('report.xlsx', bytes)   ← في الواجهة

const enc = new TextEncoder();

const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1;
    t[i] = c >>> 0;
  }
  return t;
})();

export function crc32(bytes) {
  let c = 0xFFFFFFFF;
  for (let i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 0xFF] ^ (c >>> 8);
  return (c ^ 0xFFFFFFFF) >>> 0;
}

/** zip مخزّن: كافي لملفات xlsx، ومفيش ضغط عشان مفيش مكتبة. */
export function zipStore(files) {
  const chunks = [];
  const central = [];
  let offset = 0;
  for (const f of files) {
    const nameBytes = enc.encode(f.name);
    const data = f.data;
    const crc = crc32(data);
    const local = new Uint8Array(30 + nameBytes.length);
    const dv = new DataView(local.buffer);
    dv.setUint32(0, 0x04034b50, true);
    dv.setUint16(4, 20, true);        // الإصدار المطلوب
    dv.setUint16(6, 0x0800, true);    // أسماء UTF-8
    dv.setUint16(8, 0, true);         // بدون ضغط
    dv.setUint16(10, 0, true);        // وقت
    dv.setUint16(12, 0x21, true);     // تاريخ ١٩٨٠-٠١-٠١
    dv.setUint32(14, crc, true);
    dv.setUint32(18, data.length, true);
    dv.setUint32(22, data.length, true);
    dv.setUint16(26, nameBytes.length, true);
    dv.setUint16(28, 0, true);
    local.set(nameBytes, 30);
    chunks.push(local, data);
    central.push({ nameBytes, crc, size: data.length, offset });
    offset += local.length + data.length;
  }

  const cdStart = offset;
  for (const c of central) {
    const h = new Uint8Array(46 + c.nameBytes.length);
    const dv = new DataView(h.buffer);
    dv.setUint32(0, 0x02014b50, true);
    dv.setUint16(4, 20, true);
    dv.setUint16(6, 20, true);
    dv.setUint16(8, 0x0800, true);
    dv.setUint16(10, 0, true);
    dv.setUint16(12, 0, true);
    dv.setUint16(14, 0x21, true);
    dv.setUint32(16, c.crc, true);
    dv.setUint32(20, c.size, true);
    dv.setUint32(24, c.size, true);
    dv.setUint16(28, c.nameBytes.length, true);
    dv.setUint32(42, c.offset, true);
    h.set(c.nameBytes, 46);
    chunks.push(h);
    offset += h.length;
  }
  const cdSize = offset - cdStart;
  const end = new Uint8Array(22);
  const edv = new DataView(end.buffer);
  edv.setUint32(0, 0x06054b50, true);
  edv.setUint16(8, central.length, true);
  edv.setUint16(10, central.length, true);
  edv.setUint32(12, cdSize, true);
  edv.setUint32(16, cdStart, true);
  chunks.push(end);

  const total = chunks.reduce((a, c) => a + c.length, 0);
  const out = new Uint8Array(total);
  let p = 0;
  for (const c of chunks) { out.set(c, p); p += c.length; }
  return out;
}

const escXml = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/** A, B, ... Z, AA, AB ... */
export function colName(i) {
  let s = '';
  let n = i;
  while (n >= 0) {
    s = String.fromCharCode(65 + (n % 26)) + s;
    n = Math.floor(n / 26) - 1;
  }
  return s;
}

const isNum = (v) => typeof v === 'number' && Number.isFinite(v);

function cellXml(v, ref, styleId) {
  const st = styleId ? ` s="${styleId}"` : '';
  if (v == null || v === '') return '';
  if (isNum(v)) return `<c r="${ref}"${st}><v>${v}</v></c>`;
  return `<c r="${ref}"${st} t="inlineStr"><is><t xml:space="preserve">${escXml(v)}</t></is></c>`;
}

/** ورقة واحدة كـ XML. الصف الأول بيتحطّ عريض، والشيت من اليمين لليسار. */
export function sheetXml(rows) {
  const body = rows.map((row, r) => {
    const cells = (row || []).map((v, c) => cellXml(v, `${colName(c)}${r + 1}`, r === 0 ? 1 : 0)).join('');
    return `<row r="${r + 1}">${cells}</row>`;
  }).join('');
  const cols = `<cols><col min="1" max="1" width="26" customWidth="1"/><col min="2" max="12" width="14" customWidth="1"/></cols>`;
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView rightToLeft="1" workbookViewId="0"${rows.length ? ' tabSelected="1"' : ''}/></sheetViews>${cols}<sheetData>${body}</sheetData></worksheet>`;
}

const STYLES = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`;

const safeSheetName = (name, i) => {
  const base = String(name || `ورقة${i + 1}`).replace(/[\\/?*[\]:]/g, ' ').trim().slice(0, 31);
  return base || `ورقة${i + 1}`;
};

/**
 * ملف xlsx كامل كـ Uint8Array.
 * @param {{name:string, rows:(string|number|null)[][]}[]} sheets
 */
export function buildXlsx(sheets) {
  const list = (sheets && sheets.length ? sheets : [{ name: 'ورقة1', rows: [] }]);
  const used = new Set();
  const names = list.map((s, i) => {
    let n = safeSheetName(s.name, i);
    let k = 2;
    while (used.has(n)) { n = `${safeSheetName(s.name, i).slice(0, 28)} ${k++}`; }
    used.add(n);
    return n;
  });

  const files = [];
  const add = (name, text) => files.push({ name, data: enc.encode(text) });

  add('[Content_Types].xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>${list.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>`);

  add('_rels/.rels', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`);

  add('xl/workbook.xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>${names.map((n, i) => `<sheet name="${escXml(n)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets></workbook>`);

  add('xl/_rels/workbook.xml.rels', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${list.map((_, i) => `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}<Relationship Id="rId${list.length + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`);

  add('xl/styles.xml', STYLES);
  list.forEach((s, i) => add(`xl/worksheets/sheet${i + 1}.xml`, sheetXml(s.rows || [])));

  return zipStore(files);
}

/** اسم ملف نضيف للتنزيل. */
export function xlsxFileName(base) {
  const clean = String(base || 'تقرير').replace(/[\\/:*?"<>|]/g, '-').trim().slice(0, 60);
  return `${clean}.xlsx`;
}
