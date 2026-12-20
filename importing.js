import { moneyNum } from './model.js';

// استيراد من Excel/CSV + تقرير مطابقة.
//
// البرنامج بيقرا ملف CSV اللي Excel بيصدّره (UTF-8 أو بترميز الويندوز، بفاصلة أو فاصلة منقوطة)،
// وبيمطابق الأعمدة بأسمائها العربية أو الإنجليزية، وبيديك معاينة قبل أي كتابة:
//   عملاء    : الاسم، التليفون، العنوان، رصيد افتتاحي
//   أصناف    : الكود، الاسم، التصنيف، الوحدة، السعر
//   أرصدة    : اسم العميل + الرصيد
//
// تقرير المطابقة: بعد الاستيراد بيقولك كام اتضاف، كام اتحدّث، كام اتخطى وليه، وإجمالي
// الأرصدة اللي دخلت — عشان تتأكد إن اللي في البرنامج القديم هو اللي في الجديد.
//
// ما بيكتبش على طول: كل دالة بترجع نتيجة، والشاشة هي اللي بتحفظ بعد تأكيدك.

const num = (v, d = 0) => (Number.isFinite(Number(v)) ? Number(v) : d);
const AR_DIGITS_MAP = '٠١٢٣٤٥٦٧٨٩';
const toLatin = (v) => String(v == null ? '' : v).replace(/[٠-٩]/g, (d) => String(AR_DIGITS_MAP.indexOf(d)));

/** تليفون حقيقي: أرقام ومسافات و+ و- وأقواس بس، وفيه ٥ أرقام على الأقل.
 *  «abc» و«اتصل ببابا» كانوا بيتقبلوا وبيتعمل بيهم عميل. */
export function phoneLooksReal(value) {
  const s = toLatin(value).trim();
  if (!s) return true;
  if (!/^[+()\d][\d\s\-()]*$/.test(s)) return false;
  return (s.match(/\d/g) || []).length >= 5;
}
const r2 = (n) => Math.round(n * 100) / 100;

/** قارئ CSV بسيط بيتعامل مع التنصيص والفاصلة والفواصل الجديدة. */
export function parseCSV(text, opts = {}) {
  const raw = String(text || '').replace(/^\uFEFF/, '');
  const delim = opts.delimiter || (raw.split(';').length > raw.split(',').length ? ';' : ',');
  const rows = [];
  let row = [];
  let cell = '';
  let quoted = false;
  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i];
    if (quoted) {
      if (ch === '"' && raw[i + 1] === '"') { cell += '"'; i++; continue; }
      if (ch === '"') { quoted = false; continue; }
      cell += ch;
      continue;
    }
    if (ch === '"') { quoted = true; continue; }
    if (ch === delim) { row.push(cell); cell = ''; continue; }
    if (ch === '\r') continue;
    if (ch === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; continue; }
    cell += ch;
  }
  if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
  return rows.filter((r) => r.some((c) => String(c).trim() !== ''));
}

const norm = (v) => String(v == null ? '' : v).replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/\s+/g, ' ').trim().toLowerCase();

export const FIELD_ALIASES = {
  name: ['الاسم', 'اسم', 'اسم العميل', 'العميل', 'name', 'customer'],
  phone: ['التليفون', 'تليفون', 'الهاتف', 'هاتف', 'الموبايل', 'موبايل', 'phone', 'mobile', 'tel'],
  address: ['العنوان', 'عنوان', 'address'],
  balance: ['الرصيد', 'رصيد', 'رصيد افتتاحي', 'الرصيد الافتتاحي', 'balance', 'opening', 'opening balance'],
  code: ['الكود', 'كود', 'code', 'sku'],
  category: ['التصنيف', 'تصنيف', 'النشاط', 'category', 'type'],
  unit: ['الوحدة', 'وحدة', 'unit'],
  price: ['السعر', 'سعر', 'price']
};

/** خريطة الأعمدة من صف العنوان. */
export function mapColumns(headerRow = []) {
  const map = {};
  headerRow.forEach((h, i) => {
    const key = norm(h);
    for (const [field, aliases] of Object.entries(FIELD_ALIASES)) {
      if (map[field] != null) continue;
      if (aliases.some((a) => norm(a) === key)) { map[field] = i; return; }
    }
  });
  return map;
}

/** معاينة: الأعمدة اللي اتعرّفت واللي ضاعت. */
export function previewImport(text) {
  const rows = parseCSV(text);
  if (!rows.length) return { rows: [], columns: {}, missing: ['الملف فاضي'], header: [] };
  const header = rows[0];
  const columns = mapColumns(header);
  const needed = ['name'];
  const missing = needed.filter((f) => columns[f] == null).map((f) => (f === 'name' ? 'عمود الاسم' : f));
  // الأرصدة والفواتير: اللي جاي من برنامج قديم لازم يشوف قبل ما يستورد إن الفواتير
  // القديمة مش بتستورد، وإن الرصيد اللي في الملف هو اللي هيتسجل — مش يقول له بعدين
  // «إجمالي الأرصدة المستوردة ٠».
  const body = rows.slice(1);
  let balanceRows = 0;
  let balanceTotal = 0;
  if (columns.balance != null) {
    for (const row of body) {
      const v = moneyNum(row[columns.balance]);
      if (Number.isFinite(v) && v !== 0) { balanceRows += 1; balanceTotal += v; }
    }
  }
  return {
    header, columns, rows: body, missing, count: body.length,
    hasBalanceColumn: columns.balance != null,
    balanceRows, balanceTotal: r2(balanceTotal)
  };
}

/** استيراد عملاء: بيرجّع النتيجة والصفوف الجديدة (مفيش كتابة). */
export function importCustomers(preview, existing = [], opts = {}) {
  const cols = preview.columns || {};
  const added = [];
  const updated = [];
  const errors = [];
  let openingTotal = 0;
  for (const [i, row] of (preview.rows || []).entries()) {
    const name = String(row[cols.name] || '').trim();
    if (!name) { errors.push(`سطر ${i + 2}: من غير اسم`); continue; }
    const phoneRaw = cols.phone != null ? String(row[cols.phone] || '').trim() : '';
    // تليفون مش رقم = عميل مش هتعرف تكلمه. كان بيتقبل زي ما هو («abc»).
    if (phoneRaw && !phoneLooksReal(phoneRaw)) {
      errors.push(`سطر ${i + 2}: التليفون «${phoneRaw}» مش رقم`);
      continue;
    }
    const phone = phoneRaw;
    const address = cols.address != null ? String(row[cols.address] || '').trim() : '';
    // الأرقام العربية كانت بتتحول صفر («١٥٠٠» → ٠) — قارئ الفلوس الموحّد بيفهم العربي والفواصل
    const balance = cols.balance != null ? (Number.isFinite(moneyNum(row[cols.balance])) ? moneyNum(row[cols.balance]) : 0) : 0;
    // المطابقة: التليفون هو اللي بيفرّق. لو الاتنين من غير تليفون، الاسم لوحده مش دليل —
    // كان عميلين مختلفين بنفس الاسم بيتدمجوا في سجل واحد.
    const sameName = existing.filter((c) => norm(c.name) === norm(name));
    const hit = phone
      ? (sameName.find((c) => c.phone && norm(c.phone) === norm(phone)) || sameName.find((c) => !c.phone))
      : null;
    if (!phone && sameName.length) {
      errors.push(`سطر ${i + 2}: «${name}» موجود بنفس الاسم والتليفون فاضي في الملف والبرنامج — اتضاف كعميل جديد، راجع لو ده نفس العميل`);
    }
    if (hit) {
      if (opts.updateExisting) {
        updated.push({ ...hit, phone: phone || hit.phone, address: address || hit.address, openingBalance: balance || hit.openingBalance || 0 });
        openingTotal += balance;
      }
      continue;
    }
    added.push({ name, phone, address, openingBalance: balance });
    openingTotal += balance;
  }
  return { added, updated, errors, openingTotal: r2(openingTotal) };
}

/** استيراد أصناف (إكسسوارات/زجاج): كود + اسم + تصنيف + وحدة + سعر. */
export function importItems(preview, existing = []) {
  const cols = preview.columns || {};
  const added = [];
  const updated = [];
  const errors = [];
  for (const [i, row] of (preview.rows || []).entries()) {
    const name = String(row[cols.name] || '').trim();
    if (!name) { errors.push(`سطر ${i + 2}: من غير اسم`); continue; }
    const code = cols.code != null ? String(row[cols.code] || '').trim() : '';
    const category = cols.category != null ? String(row[cols.category] || '').trim() : '';
    const unit = cols.unit != null ? String(row[cols.unit] || '').trim() : '';
    // السعر بيمر على moneyNum: بيفهم «١٥٠٠» العربي و«1,250.75»، مش بيشيل أي حاجة غير لاتيني.
    // قبل كده «١٥٠٠» كانت بتطلع 0 وتتسجل من غير تحذير.
    let price = null;
    const rawPrice = cols.price != null ? String(row[cols.price] == null ? '' : row[cols.price]).trim() : '';
    if (rawPrice) {
      const pv = moneyNum(rawPrice);
      if (Number.isFinite(pv)) price = r2(pv);
      else errors.push(`سطر ${i + 2}: السعر «${rawPrice}» مش رقم مقروء — السعر اتساب فاضي`);
    }
    const hit = existing.find((x) => (code && x.code && norm(x.code) === norm(code)) || norm(x.name) === norm(name));
    if (hit) { updated.push({ ...hit, name, code: code || hit.code, category: category || hit.category, unit: unit || hit.unit, price: price != null ? price : hit.price }); continue; }
    added.push({ code, name, category, unit, price });
  }
  return { added, updated, errors };
}

/**
 * تقرير المطابقة: بيقارن اللي في الملف باللي في البرنامج.
 * imported = نتيجة الاستيراد، before = الحالة قبل
 */
export function reconcileReport(imported = {}, before = {}, opts = {}) {
  const added = (imported.added || []).length;
  const updated = (imported.updated || []).length;
  const errors = imported.errors || [];
  const beforeCount = num(before.count);
  const afterCount = beforeCount + added;
  const importedTotal = r2(imported.openingTotal || 0);
  const beforeTotal = r2(num(before.total));
  return {
    added, updated, skipped: errors.length, errors,
    beforeCount, afterCount,
    beforeTotal, importedTotal,
    afterTotal: r2(beforeTotal + importedTotal),
    ok: errors.length === 0,
    label: opts.label || 'مطابقة الاستيراد'
  };
}

/** نص المطابقة اللي بيتقال للمستخدم. */
export function reconcileText(rep = {}) {
  const bits = [`اتضاف ${rep.added}`, `اتحدّث ${rep.updated}`];
  if (rep.skipped) bits.push(`اتخطى ${rep.skipped}`);
  bits.push(`الأرصدة: ${rep.beforeTotal} + ${rep.importedTotal} = ${rep.afterTotal}`);
  return bits.join(' · ');
}
