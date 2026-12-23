// العملات: الجنيه المصري هو عملة الحساب (base)، وأي عملة تانية ليها سعر تحويل مسجّل.
//
// القاعدة اللي مش بنتنازل عنها: **كل الفلوس المتخزّنة في المستندات بالجنيه**.
// العملة التانية بتتسجل على المستند (العملة + سعر التحويل + المبلغ الأصلي) للمراجعة،
// لكن الرقم اللي بيدخل الخزنة والحسابات هو الجنيه — عشان مايبقاش عندنا رقمين لنفس الفلوس.

/**
 * عملة الورشة: **اختيار عرض بس، من غير أي تحويل**. الورشة اللي في السعودية بتشتغل
 * بالريال من أول يوم، والأرقام اللي بتتكتب هي اللي بتتحفظ — مفيش سعر تحويل ولا عملة أساس.
 * الرمز بيختلف بين العربي والإنجليزي، والأرقام لاتينية في الحالتين.
 */
export const WORKSHOP_CURRENCIES = [
  { code: 'EGP', nameAr: 'جنيه مصري', nameEn: 'Egyptian pound', ar: 'ج.م', en: 'EGP' },
  { code: 'SAR', nameAr: 'ريال سعودي', nameEn: 'Saudi riyal', ar: 'ر.س', en: 'SAR' },
  { code: 'AED', nameAr: 'درهم إماراتي', nameEn: 'UAE dirham', ar: 'د.إ', en: 'AED' },
  { code: 'KWD', nameAr: 'دينار كويتي', nameEn: 'Kuwaiti dinar', ar: 'د.ك', en: 'KWD' },
  { code: 'QAR', nameAr: 'ريال قطري', nameEn: 'Qatari riyal', ar: 'ر.ق', en: 'QAR' },
  { code: 'BHD', nameAr: 'دينار بحريني', nameEn: 'Bahraini dinar', ar: 'د.ب', en: 'BHD' },
  { code: 'OMR', nameAr: 'ريال عماني', nameEn: 'Omani rial', ar: 'ر.ع', en: 'OMR' },
  { code: 'JOD', nameAr: 'دينار أردني', nameEn: 'Jordanian dinar', ar: 'د.أ', en: 'JOD' },
  { code: 'LBP', nameAr: 'ليرة لبنانية', nameEn: 'Lebanese pound', ar: 'ل.ل', en: 'LBP' },
  { code: 'SYP', nameAr: 'ليرة سورية', nameEn: 'Syrian pound', ar: 'ل.س', en: 'SYP' },
  { code: 'IQD', nameAr: 'دينار عراقي', nameEn: 'Iraqi dinar', ar: 'ع.د', en: 'IQD' },
  { code: 'YER', nameAr: 'ريال يمني', nameEn: 'Yemeni rial', ar: 'ر.ي', en: 'YER' },
  { code: 'LYD', nameAr: 'دينار ليبي', nameEn: 'Libyan dinar', ar: 'د.ل', en: 'LYD' },
  { code: 'TND', nameAr: 'دينار تونسي', nameEn: 'Tunisian dinar', ar: 'د.ت', en: 'TND' },
  { code: 'DZD', nameAr: 'دينار جزائري', nameEn: 'Algerian dinar', ar: 'د.ج', en: 'DZD' },
  { code: 'MAD', nameAr: 'درهم مغربي', nameEn: 'Moroccan dirham', ar: 'د.م', en: 'MAD' },
  { code: 'MRU', nameAr: 'أوقية موريتانية', nameEn: 'Mauritanian ouguiya', ar: 'أ.م', en: 'MRU' },
  { code: 'SDG', nameAr: 'جنيه سوداني', nameEn: 'Sudanese pound', ar: 'ج.س', en: 'SDG' },
  { code: 'SOS', nameAr: 'شلن صومالي', nameEn: 'Somali shilling', ar: 'ش.ص', en: 'SOS' },
  { code: 'DJF', nameAr: 'فرنك جيبوتي', nameEn: 'Djiboutian franc', ar: 'ف.ج', en: 'DJF' },
  { code: 'KMF', nameAr: 'فرنك قمري', nameEn: 'Comorian franc', ar: 'ف.ق', en: 'KMF' },
  { code: 'USD', nameAr: 'دولار أمريكي', nameEn: 'US dollar', ar: '$', en: 'USD' }
];

export const DEFAULT_WORKSHOP_CURRENCY = 'EGP';

/** عملة الورشة كاملة (الرمز بالعربي والإنجليزي) من الكود المحفوظ. */
export function workshopCurrency(code) {
  const want = String(code || DEFAULT_WORKSHOP_CURRENCY).toUpperCase();
  return WORKSHOP_CURRENCIES.find((c) => c.code === want) || WORKSHOP_CURRENCIES[0];
}

const r2 = (n) => Math.round((Number(n) || 0) * 100) / 100;

export const BASE_CODE = 'EGP';

/** عملة الحساب = عملة الورشة. الورشة اللي بالريال دفاترها بالريال،
 *  وأي عملة تانية على مستند بتتحول من الريال — مش من الجنيه. */
export const baseCodeOf = (settings = {}) => String(settings.currency || DEFAULT_WORKSHOP_CURRENCY).toUpperCase();

/** العملات الافتراضية: الجنيه أساس، والدولار واليورو بسعر بيتعدّل من الإعدادات. */
export const DEFAULT_CURRENCIES = [
  { code: 'EGP', name: 'جنيه مصري', symbol: 'ج.م', rate: 1, base: true },
  { code: 'USD', name: 'دولار أمريكي', symbol: '$', rate: 50 },
  { code: 'EUR', name: 'يورو', symbol: '€', rate: 54 }
];

/** تغيير عملة الورشة: أسعار التحويل القديمة كانت بالنسبة للعملة القديمة،
 *  فمينفعش تفضل زي ما هي. بنسيب العملة الجديدة أساس بسعر ١، وأسعار الباقي بتتفضى
 *  (مش بنخترع سعر) لحد ما الورشة تكتبها من جديد. */
export function rebaseCurrencies(settings = {}, newBase) {
  const base = String(newBase || '').toUpperCase();
  const old = currenciesOf(settings);
  if (baseCodeOf(settings) === base) return old;
  const others = old
    .filter((c) => c.code !== base)
    .map((c) => ({ code: c.code, name: c.name, symbol: c.symbol, rate: null }));
  const w = workshopCurrency(base);
  return [{ code: w.code, name: w.nameAr, symbol: w.ar, rate: 1, base: true }, ...others];
}

/** قايمة العملات من الإعدادات، والجنيه دايمًا موجود وأساسي. */
export function currenciesOf(settings = {}) {
  const base = baseCodeOf(settings);
  const list = Array.isArray(settings.currencies) && settings.currencies.length ? settings.currencies : DEFAULT_CURRENCIES;
  const cleaned = list
    .filter((c) => c && c.code)
    .map((c) => ({
      code: String(c.code).toUpperCase().slice(0, 4),
      name: String(c.name || c.code),
      symbol: String(c.symbol || ''),
      rate: String(c.code).toUpperCase() === base ? 1 : r2(c.rate),
      base: String(c.code).toUpperCase() === base
    }));
  if (!cleaned.some((c) => c.base)) {
    const w = workshopCurrency(base);
    cleaned.unshift({ code: w.code, name: w.nameAr, symbol: w.ar, rate: 1, base: true });
  }
  return cleaned;
}

export function currencyOf(settings = {}, code = null) {
  const want = String(code || baseCodeOf(settings)).toUpperCase();
  const list = currenciesOf(settings);
  return list.find((c) => c.code === want) || list[0];
}

/** سعر التحويل: كام جنيه للوحدة الواحدة من العملة. */
export function rateOf(settings = {}, code = null) {
  return currencyOf(settings, code).rate || 0;
}

/** تحويل مبلغ من عملة للجنيه. سعر مش مسجل = null (مش صفر). */
export function toBase(amount, code, settings = {}) {
  const rate = rateOf(settings, code);
  if (!(rate > 0)) return null;
  return r2((Number(amount) || 0) * rate);
}

/** من الجنيه لعملة تانية. */
export function fromBase(amountBase, code, settings = {}) {
  const rate = rateOf(settings, code);
  if (!(rate > 0)) return null;
  return r2((Number(amountBase) || 0) / rate);
}

/**
 * سطر سعر بعملة أجنبية: بيرجّع الجنيه اللي بيتخزّن + بيانات العملة للمراجعة.
 * @returns {{base: number|null, code, rate, foreign: number, problems: string[]}}
 */
export function fxLine({ amount = 0, code = null, settings = {} } = {}) {
  const cur = currencyOf(settings, code);
  const foreign = r2(amount);
  const problems = [];
  if (!(foreign > 0)) problems.push('amount');
  if (!(cur.rate > 0)) problems.push('rate');
  const base = problems.length ? null : toBase(foreign, cur.code, settings);
  return { base, code: cur.code, rate: cur.rate, foreign, problems };
}

/** وصف قصير: «1,000 $ · بسعر 50 = 50,000 ج». */
export function fxLabel(line = {}, money = (n) => String(n)) {
  if (line.base == null) return '';
  if (!line.code || line.code === BASE_CODE) return money(line.base);
  return `${line.foreign} ${line.code} × ${line.rate} = ${money(line.base)}`;
}
