// بحث وفلترة الموردين: بالاسم أو التليفون أو العنوان أو النشاط، وفلتر النشاط، وفلتر الرصيد.
//
// النشاط (category) نص حر مش قايمة مقفولة: كل ورشة بتسمّي موردينها زي ما تيجي على بالها
// (قطاعات، زجاج، إكسسوار، دهانات، خدمات...). القايمة المقترحة تحت للاختيار السريع بس،
// وأي اسم جديد بيتحفظ زي ما هو.

export const DEFAULT_SUPPLIER_CATEGORIES = ['قطاعات ألومنيوم', 'زجاج', 'إكسسوار', 'دهانات', 'خدمات'];

const norm = (v) => String(v == null ? '' : v).toLowerCase().replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/\s+/g, ' ').trim();

/** كل الأنشطة المستخدمة فعلًا + المقترحة. */
export function supplierCategories(suppliers = [], settings = {}) {
  const set = new Set([...(settings.supplierCategories || DEFAULT_SUPPLIER_CATEGORIES)]);
  for (const s of suppliers) if (s.category) set.add(String(s.category));
  return [...set];
}

/**
 * فلترة الموردين.
 * q: نص حر — بيتقارن بالاسم والتليفون والعنوان والنشاط والملاحظات
 * category: '' = الكل
 * balance: '' | 'due' (عليه لنا) | 'credit' (ليه عندنا) | 'zero'
 */
export function filterSuppliers(suppliers = [], movesOf = () => ({ balance: 0 }), opts = {}) {
  const q = norm(opts.q);
  const category = opts.category || '';
  const balance = opts.balance || '';
  const governorate = opts.governorate || '';
  const rows = [];
  for (const s of suppliers) {
    if (category && String(s.category || '') !== category) continue;
    if (governorate && String(s.governorate || '') !== governorate) continue;
    const hay = norm([s.name, s.phone, s.address, s.category, s.notes, s.governorate, s.city].join(' '));
    if (q && !q.split(' ').every((part) => hay.includes(part))) continue;
    const t = movesOf(s) || {};
    const bal = Number(t.balance) || 0;
    if (balance === 'due' && !(bal > 0)) continue;
    if (balance === 'credit' && !(bal < 0)) continue;
    if (balance === 'zero' && bal !== 0) continue;
    rows.push({ supplier: s, balance: bal, totals: t });
  }
  if (opts.sort === 'balance') rows.sort((a, b) => b.balance - a.balance);
  else if (opts.sort === 'name') rows.sort((a, b) => String(a.supplier.name).localeCompare(String(b.supplier.name), 'ar'));
  // الافتراضي: الأحدث فوق. أي ترتيب المستخدم بيختاره فوق بيلغي ده.
  else rows.sort((a, b) => String(b.supplier.createdAt || '').localeCompare(String(a.supplier.createdAt || '')));
  return {
    rows,
    total: rows.length,
    all: suppliers.length,
    totalDue: Math.round(rows.reduce((a, r) => a + Math.max(0, r.balance), 0) * 100) / 100,
    totalCredit: Math.round(rows.reduce((a, r) => a + Math.min(0, r.balance), 0) * 100) / 100
  };
}

/**
 * كلام رصيد المورد باتجاهه — الموجب علينا له، والسالب لينا عنده.
 * الرقم السالب لوحده بيتقري بالعكس، فلازم الكلمة تتغير مع الإشارة.
 */
export function supplierBalanceLabel(balance) {
  const b = Math.round((Number(balance) || 0) * 100) / 100;
  if (!b) return { dir: 'zero', label: 'مفيش رصيد مستحق', amount: 0 };
  return b > 0
    ? { dir: 'due', label: 'علينا للمورد', amount: b }
    : { dir: 'credit', label: 'لينا عنده', amount: -b };
}
