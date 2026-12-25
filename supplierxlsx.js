// أسعار الموردين في Excel: تصدير ملف .xlsx حقيقي، واستيراد أسعار مع فحص كل صف قبل الحفظ.
//
// التصدير بيستخدم buildXlsx (نفس مصدّر باقي التقارير)، فالملف بيفتح في Excel الحقيقي.
// الاستيراد بيقرا .xlsx (zip + XML) — الصفوف بتتفحص كلها الأول، وأي صف غلط بيتقال رقمه وسببه،
// ومفيش صف بيتحفظ قبل ما الملف كله يعدّي.
import { buildXlsx } from './xlsx.js';

const HEAD = ['المورد', 'القطاع', 'الجزء', 'سعر العود', 'سعر الكيلو'];
const ROLE_NAMES = { frame: 'حلق', sash: 'درفة', interlock: 'تشابك', kick: 'كعب', screen: 'حماية' };
const ROLE_BY_NAME = { ...Object.fromEntries(Object.entries(ROLE_NAMES).map(([k, v]) => [v, k])), '*': '*', 'كل الأجزاء': '*' };

/** صفوف التصدير: مورد × قطاع × جزء بسعر مسجّل. */
export function supplierPriceRows({ suppliers = [], prices = [], profiles = {} } = {}) {
  const byId = new Map((suppliers || []).map((s) => [s.id, s]));
  const rows = [HEAD.slice()];
  for (const p of prices || []) {
    const sup = byId.get(p.supplierId);
    const ps = (profiles || {})[p.profileSystem] || {};
    rows.push([
      sup ? sup.name || '' : '',
      ps.name || p.profileSystem || '',
      ROLE_NAMES[p.role] || p.role || '',
      Number(p.pricePerBar) > 0 ? Number(p.pricePerBar) : '',
      Number(p.pricePerKg) > 0 ? Number(p.pricePerKg) : ''
    ]);
  }
  return rows;
}

/** ملف Excel لأسعار الموردين. */
export function supplierPricesXlsx(data = {}) {
  return buildXlsx([{ name: 'أسعار الموردين', rows: supplierPriceRows(data) }]);
}

/** فك zip بسيط: بيرجّع خريطة اسم الملف → البايتات (بيفك الضغط لو مضغوط). */
export async function unzip(bytes) {
  const u8 = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
  const out = new Map();
  // نلاقي نهاية الفهرس المركزي
  let eocd = -1;
  for (let i = u8.length - 22; i >= 0 && i > u8.length - 66000; i--) {
    if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
  }
  if (eocd < 0) throw new Error('الملف مش Excel صالح');
  const count = dv.getUint16(eocd + 10, true);
  let ptr = dv.getUint32(eocd + 16, true);
  for (let i = 0; i < count; i++) {
    if (dv.getUint32(ptr, true) !== 0x02014b50) throw new Error('الملف مش Excel صالح');
    const method = dv.getUint16(ptr + 10, true);
    const compSize = dv.getUint32(ptr + 20, true);
    const nameLen = dv.getUint16(ptr + 28, true);
    const extraLen = dv.getUint16(ptr + 30, true);
    const commentLen = dv.getUint16(ptr + 32, true);
    const localOff = dv.getUint32(ptr + 42, true);
    const name = new TextDecoder().decode(u8.subarray(ptr + 46, ptr + 46 + nameLen));
    // مكان البيانات في الترويسة المحلية
    const lNameLen = dv.getUint16(localOff + 26, true);
    const lExtraLen = dv.getUint16(localOff + 28, true);
    const start = localOff + 30 + lNameLen + lExtraLen;
    const raw = u8.subarray(start, start + compSize);
    let data = raw;
    if (method === 8) {
      if (typeof DecompressionStream === 'undefined') throw new Error('فك الضغط مش مدعوم على الجهاز ده');
      const ds = new DecompressionStream('deflate-raw');
      const stream = new Blob([raw]).stream().pipeThrough(ds);
      data = new Uint8Array(await new Response(stream).arrayBuffer());
    } else if (method !== 0) {
      throw new Error('الملف مضغوط بطريقة مش مدعومة');
    }
    out.set(name, data);
    ptr += 46 + nameLen + extraLen + commentLen;
  }
  return out;
}

const unesc = (s) => String(s).replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&');

/** قراءة ورقة أولى من xlsx كصفوف نص/أرقام. */
export async function readFirstSheet(bytes) {
  const files = await unzip(bytes);
  const sheetName = [...files.keys()].filter((n) => /^xl\/worksheets\/sheet1\.xml$/.test(n))[0];
  if (!sheetName) throw new Error('الملف مفيهوش ورقة');
  const sheet = new TextDecoder().decode(files.get(sheetName));
  // النصوص المشتركة (Excel بيكتبها كده)
  const shared = [];
  const ssName = 'xl/sharedStrings.xml';
  if (files.has(ssName)) {
    const xml = new TextDecoder().decode(files.get(ssName));
    for (const m of xml.matchAll(/<si>([\s\S]*?)<\/si>/g)) {
      const parts = [...m[1].matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)].map((x) => unesc(x[1]));
      shared.push(parts.join(''));
    }
  }
  const rows = [];
  for (const rm of sheet.matchAll(/<row[^>]*>([\s\S]*?)<\/row>/g)) {
    const cells = [];
    for (const cm of rm[1].matchAll(/<c([^>]*)>([\s\S]*?)<\/c>/g)) {
      const attrs = cm[1];
      const inner = cm[2];
      const ref = (attrs.match(/r="([A-Z]+)\d+"/) || [])[1] || '';
      const type = (attrs.match(/t="([^"]+)"/) || [])[1] || '';
      const col = ref ? ref.split('').reduce((a, ch) => a * 26 + (ch.charCodeAt(0) - 64), 0) - 1 : cells.length;
      let value = '';
      if (type === 'inlineStr') {
        value = [...inner.matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)].map((x) => unesc(x[1])).join('');
      } else {
        const v = (inner.match(/<v>([\s\S]*?)<\/v>/) || [])[1];
        if (v != null) value = type === 's' ? (shared[Number(v)] != null ? shared[Number(v)] : '') : unesc(v);
      }
      while (cells.length < col) cells.push('');
      cells[col] = value;
    }
    rows.push(cells);
  }
  return rows;
}

/**
 * فحص صفوف الأسعار قبل الحفظ. بيرجّع الصفوف الصالحة + أخطاء فيها رقم الصف وسببه.
 * الأعمدة: المورد | القطاع | الجزء | سعر العود | سعر الكيلو
 */
export function validateSupplierPriceRows(rows = [], { suppliers = [], profiles = {} } = {}) {
  const errors = [];
  const ok = [];
  const supByName = new Map((suppliers || []).map((s) => [String(s.name || '').trim(), s]));
  const psByName = new Map(Object.entries(profiles || {}).map(([id, p]) => [String((p || {}).name || id).trim(), { id, ...(p || {}) }]));
  const psById = new Map(Object.entries(profiles || {}).map(([id, p]) => [id, { id, ...(p || {}) }]));
  if (!rows.length) return { ok, errors: [{ row: 0, message: 'الملف فاضي' }] };
  const head = (rows[0] || []).map((v) => String(v || '').trim());
  if (head[0] !== HEAD[0] || head[1] !== HEAD[1]) {
    return { ok, errors: [{ row: 1, message: `الترويسة غلط — لازم تبدأ بـ «${HEAD[0]}» و«${HEAD[1]}»` }] };
  }
  for (let i = 1; i < rows.length; i++) {
    const r = rows[i] || [];
    const rowNo = i + 1;
    const supName = String(r[0] || '').trim();
    const psName = String(r[1] || '').trim();
    const roleName = String(r[2] || '').trim();
    const perBar = String(r[3] == null ? '' : r[3]).trim();
    const perKg = String(r[4] == null ? '' : r[4]).trim();
    if (!supName && !psName && !perBar && !perKg) continue; // صف فاضي
    const sup = supByName.get(supName);
    if (!sup) { errors.push({ row: rowNo, message: `المورد «${supName || '—'}» مش مسجّل` }); continue; }
    const ps = psByName.get(psName) || psById.get(psName);
    if (!ps) { errors.push({ row: rowNo, message: `القطاع «${psName || '—'}» مش مسجّل` }); continue; }
    const role = ROLE_BY_NAME[roleName] || (roleName ? null : '*');
    if (role == null) { errors.push({ row: rowNo, message: `الجزء «${roleName}» مش معروف` }); continue; }
    const barNum = perBar === '' ? null : Number(perBar);
    const kgNum = perKg === '' ? null : Number(perKg);
    if (barNum == null && kgNum == null) { errors.push({ row: rowNo, message: 'السطر مفيهوش سعر عود ولا سعر كيلو' }); continue; }
    if (barNum != null && !(barNum > 0)) { errors.push({ row: rowNo, message: `سعر العود «${perBar}» مش رقم أكبر من صفر` }); continue; }
    if (kgNum != null && !(kgNum > 0)) { errors.push({ row: rowNo, message: `سعر الكيلو «${perKg}» مش رقم أكبر من صفر` }); continue; }
    ok.push({ supplierId: sup.id, profileSystem: ps.id, role, pricePerBar: barNum, pricePerKg: kgNum });
  }
  return { ok, errors };
}
