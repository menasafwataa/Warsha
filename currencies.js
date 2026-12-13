// العملات: الجنيه المصري هو عملة الحساب (base)، وأي عملة تانية ليها سعر تحويل مسجّل.
//
// القاعدة اللي مش بنتنازل عنها: **كل الفلوس المتخزّنة في المستندات بالجنيه**.
// العملة التانية بتتسجل على المستند (العملة + سعر التحويل + المبلغ الأصلي) للمراجعة،
// لكن الرقم اللي بيدخل الخزنة والحسابات هو الجنيه — عشان مايبقاش عندنا رقمين لنفس الفلوس.

const r2 = (n) => Math.round((Number(n) || 0) * 100) / 100;

export const BASE_CODE = 'EGP';

/** العملات الافتراضية: الجنيه أساس، والدولار واليورو بسعر بيتعدّل من الإعدادات. */
export const DEFAULT_CURRENCIES = [
  { code: 'EGP', name: 'جنيه مصري', symbol: 'ج', rate: 1, base: true },
  { code: 'USD', name: 'دولار أمريكي', symbol: '$', rate: 50 },
  { code: 'EUR', name: 'يورو', symbol: '€', rate: 54 }
];

/** قايمة العملات من الإعدادات، والجنيه دايمًا موجود وأساسي. */
export function currenciesOf(settings = {}) {
  const list = Array.isArray(settings.currencies) && settings.currencies.length ? settings.currencies : DEFAULT_CURRENCIES;
  const cleaned = list
    .filter((c) => c && c.code)
    .map((c) => ({
      code: String(c.code).toUpperCase().slice(0, 4),
      name: String(c.name || c.code),
      symbol: String(c.symbol || ''),
      rate: c.code === BASE_CODE ? 1 : r2(c.rate),
      base: c.code === BASE_CODE
    }));
  if (!cleaned.some((c) => c.code === BASE_CODE)) cleaned.unshift({ ...DEFAULT_CURRENCIES[0] });
  return cleaned;
}

export function currencyOf(settings = {}, code = BASE_CODE) {
  const list = currenciesOf(settings);
  return list.find((c) => c.code === String(code || '').toUpperCase()) || list[0];
}

/** سعر التحويل: كام جنيه للوحدة الواحدة من العملة. */
export function rateOf(settings = {}, code = BASE_CODE) {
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
export function fxLine({ amount = 0, code = BASE_CODE, settings = {} } = {}) {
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
