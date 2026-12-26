import { isApplianceGap } from './designparts.js';
import { workshopCurrency } from './currencies.js';
import { addMonthsISO } from './instalments.js';
// طبقة المنطق: بتحوّل اللي الورشة بتدخله على الشاشة إلى حساب من غير أي DOM.
// كل الحساب في src/، وهنا بس التجميع والتحقق — عشان الشاشات تبقى رقيقة وتتختبر لوحدها.

import { quote } from './cost.js';
import { settingsForMaterial } from './materials.js';
import { finishPrice, findFinish } from './finishes.js';

export const todayISO = (d = new Date()) => {
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};
const AR_MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];

/**
 * الأرقام في البرنامج لاتينية (0 1 2 3) زي برنامج المندوب.
 * السبب: «٠» العربي بيترسم نقطة، فأي رقم فيه صفر كان بيبان غلط على الشاشة
 * («١٠٠» تطلع «١·٠») — وده برنامج فلوس، الرقم لازم يتقري صح.
 * الاسم فضل arDigits عشان مفيش حاجة تتكسر، بس مابيحوّلش خلاص.
 */
export const arDigits = (v) => String(v == null ? '' : v);

/** اسم الأمر اللي المستخدم بيشوفه: «#o1» مش المعرّف الخام «demo-o1».
 *  \u200E (LRM) قبل «#» عشان الرقم يظهر «#o1» جوه سطر عربي مش «o1#».
 *  كل الشاشات بتستخدم دي — قوايم وإنتاج وزجاج وتسليم وهالك وبنش. */
export const orderDocLabel = (o) => {
  // رقم الأمر هو الاسم اللي الورشة شايفاه في قايمة الأوامر (#18) — بيتقدّم على أي اسم تاني،
  // وإلا نفس الأمر يطلع «#o-my2epvql-ur08m» في شاشة و«#18» في شاشة. المعرّف الخام مايتعرضش.
  if (o && typeof o === 'object') {
    const n = Number(o.number);
    if (Number.isFinite(n) && n > 0) return '#' + String(n);
  }
  // اسم مفيد محفوظ على الأمر (زي «أمر ١» في ورقة التعليمات) بيفضل زي ما هو،
  // بس معرّف خام (نفس الـid أو demo-*) مايتعرضش أبدًا.
  if (o && typeof o === 'object') {
    const lab = String(o.label || '').trim();
    const oid = String(o.id || '');
    if (lab && lab !== oid && !/^demo-/.test(lab)) return lab;
  }
  const id = typeof o === 'string' ? o : String((o && o.id) || '');
  // نفس شكل قايمة الأوامر بالحرف (orderDocNo): آخر جزء من المعرّف، مش المعرّف كله —
  // عشان الشاشة اللي معاها id بس ما تعرضش «#o-my3mcv81-nsp46».
  return id ? '\u200E#' + String(id).replace(/^demo-/, '').split('-').pop() : '';
};

/** تاريخ الورق اللي بيطلع للعميل: 2026-12-09 → ٩ ديسمبر ٢٠٢٦ */
/**
 * جمع عربي للعدد اللي قبله: 1 مفرد · 2 مثنى · 3–10 جمع · 11+ مفرد.
 * «4 صنف» غلط، الصح «4 أصناف». أي نص مولّد فيه رقم + اسم يستخدم دي.
 */

/** قارئ أرقام الفلوس: «1,500» و«1،500» و«١٬٥٠٠» كلهم 1500 — مش NaN ولا 1.5. */
export function moneyNum(v) {
  if (v == null) return NaN;
  if (typeof v === 'number') return Number.isFinite(v) ? v : NaN;
  let s = String(v).trim();
  if (!s) return NaN;
  s = s.replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
       .replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
       .replace(/[٬،,]/g, '')
       .replace(/٫/g, '.')
       .replace(/[\s\u200e\u200f]/g, '')
       // العملة **كاملة** الأول (ج.م / جنيه / EGP / LE)، وبعدين حرف الجيم لوحده.
       // قبل كده «ج» كانت بتتشال الأول، فـ«500 ج.م» تفضل «.م» والرقم يطلع NaN → صفر.
       .replace(/(?:ج\.?\s*م|جنيه|EGP|LE|L\.E\.?)/gi, '')
       .replace(/ج/g, '');
  const n = Number(s);
  return Number.isFinite(n) ? n : NaN;
}

export function arPlural(n, forms = []) {
  const v = Math.abs(Number(n) || 0);
  const [one, two, few, many] = forms;
  if (v === 1) return one;
  if (v === 2) return two;
  if (v >= 3 && v <= 10) return few;
  return many;
}

const EN_MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export function arDate(iso) {
  const m = String(iso || '').match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!m) return String(iso || '');
  const idx = Number(m[2]) - 1;
  const name = LANG === 'en' ? EN_MONTHS[idx] : AR_MONTHS[idx];
  if (!name) return String(iso || '');
  return `${arDigits(String(Number(m[3])))} ${name} ${arDigits(m[1])}`;
}

/** وقت مقروء للعميل: 14:30 → ٢:٣٠ م */
export function arTime(hhmm) {
  const m = String(hhmm || '').match(/^(\d{1,2}):(\d{2})/);
  if (!m) return String(hhmm || '');
  const h = Number(m[1]);
  if (LANG === 'en') return `${h}:${m[2]}`; // إنجليزي: ٢٤ ساعة زي جدول الورشة
  const suffix = h < 12 ? 'ص' : 'م';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${arDigits(h12)}:${arDigits(m[2])} ${suffix}`;
}

/** عدد الأيام بالعربي الصح: يوم واحد، يومين، ٣ أيام، ١١ يوم */
export function arDays(n) {
  const v = Math.abs(Number(n) || 0);
  if (v === 1) return 'يوم واحد';
  if (v === 2) return 'يومين';
  if (v <= 10) return arDigits(v) + ' أيام';
  return arDigits(v) + ' يوم';
}

export const uid = (prefix = 'id') =>
  `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

// ===== عرض الأرقام: مكان واحد لكل شاشة وورق وطباعة =====
// فاصل الآلاف العربي (٬) بيتلخبط مع النقط في بعض الخطوط — بنستخدم فاصلة عادية.
// أرقام لاتينية بفاصلة آلاف (1,234) — زي برنامج المندوب. «٠» العربي بيترسم نقطة وبيتلخبط.
// القروش بتظهر لما تبقى موجودة: 16,006.95 بتتعرض 16,006.95 مش 16,007.
// التقريب الصامت في العرض بيعمل رقمين مختلفين لنفس الحساب (الورق 16,007 والخانة 16006.95)،
// والعميل بيدفع اللي في الخانة. الأرقام الصح بتظهر، والصح بتفضل صح.
const arNumber = (n) => {
  const v = Math.round((Math.abs(Number(n) || 0)) * 100) / 100;
  return new Intl.NumberFormat('en-US', { maximumFractionDigits: 2, useGrouping: true }).format(v);
};

/**
 * السالب بين قوسين: علامة الطرح لو اتكتبت قبل رقم عربي بتطلع في آخر الرقم
 * («٨٦٠-») وبتتقري غلط، والقوسين عُرف محاسبي ومقروء في العربي والإنجليزي وعلى الورق.
 * الصفر بيتعرض «٠» من غير أي علامة.
 */
/** مقاس الوحدة في مكان واحد: العرض × الارتفاع دائمًا.
 *  الحراري والـPDF والشاشة والورقة كلهم بياخدوا من هنا — بدل ما كل مسار يبني المقاس بنفسه. */
/** نص مقاس من سجل قديم: لو الرقمين مقلوبين بالنسبة للوحدة، بنرجّع العرض × الارتفاع.
 *  السجلات القديمة فيها نص مقاس مكتوب بترتيب مقلوب — ما ينفعش نطبع بيه للصنايعي. */
export const sizeTextFor = (text, u) => {
  const w = u && u.widthCm != null ? Number(u.widthCm) : null;
  const h = u && u.heightCm != null ? Number(u.heightCm) : null;
  if (w == null || h == null) return String(text || '');
  const nums = String(text || '').match(/\d+(?:\.\d+)?/g);
  if (!nums || nums.length < 2) return unitSize(u);
  const [a2, b2] = nums.map(Number);
  if (a2 === h && b2 === w && w !== h) return unitSize(u);
  return String(text || '') || unitSize(u);
};

export const unitSize = (u) => {
  if (!u) return '';
  const w = u.widthCm != null && u.widthCm !== '' ? u.widthCm : (u.width != null ? u.width : '—');
  const h = u.heightCm != null && u.heightCm !== '' ? u.heightCm : (u.height != null ? u.height : '—');
  return `${w} × ${h}`;
};

export const egpDigits = (n) => {
  const v = Number(n) || 0;
  const s = `${LRI}${arNumber(v)}${PDI}`;
  return v < 0 ? `(${s})` : s;
};

/**
 * أي تاريخ مكتوب 2026-12-11 في نص معروض بيتحول لـ«١١ ديسمبر ٢٠٢٦» — شكل واحد في البرنامج كله.
 * (الحقول اللي بيكتب فيها المستخدم مش بتعدي من هنا.)
 */
export const arDatesInText = (text) => String(text == null ? '' : text)
  .replace(/(\d{4})-(\d{2})-(\d{2})/g, (m) => arDate(m));

/** تليفون: بيفضل لاتيني عشان يتطلب أو يتبعت واتساب من الورق والشاشة. */
export const looksLikePhone = (v) => {
  const t = String(v == null ? '' : v).replace(/[\s()\-]/g, '');
  return /^(\+\d{9,}|0\d{7,})$/.test(t);
};

/**
 * تحويل نص للعرض: كل الأرقام عربية، ما عدا التليفونات (بتتطلب وبتتبعت واتساب)
 * والأكواد المختلطة (حروف لاتينية + أرقام) اللي بتفضل زي ما هي.
 */
export const arDigitsKeepingPhones = (text) => {
  const s = String(text == null ? '' : text);
  if (!s || !/[0-9]/.test(s)) return s;
  if (looksLikeCode(s)) return s;
  const parts = s.split(/(\+?\d[\d\s()\-]{5,}\d)/g);
  return parts.map((part, i) => {
    if (i % 2 === 0) return arDigits(part);
    const digits = part.replace(/\D/g, '');
    const isPhone = part.trim().startsWith('+') ? digits.length >= 9 : (digits.length >= 9 && digits.startsWith('0'));
    return isPhone ? part : arDigits(part);
  }).join('');
};

/** كود صنف أو رقم مرجعي (حروف لاتينية + أرقام): بيفضل لاتيني زي ما هو. */
export const looksLikeCode = (v) => {
  const t = String(v == null ? '' : v);
  return /[A-Za-z]/.test(t) && /[0-9]/.test(t);
};

// مسافة غير قابلة للكسر + عزل اتجاهي: «30,000 ج» ما تتقسمش سطرين و«ج» ما تنزلش لوحدها
const NBSP = '\u00A0';
const LRI = '\u2066';
const PDI = '\u2069';
// v747: رمز العملة من تعريفها (ج.م) مش حرف ثابت — كان فيه مسار بيرسم «ج» ومسار «ج.م».
const money = (n, cur = MONEY_CUR.ar) => `${LRI}${arNumber(n)}${NBSP}${cur}${PDI}`;

// السالب: علامة الطرح الحقيقية ملزوقة في الرقم (مفيش مسافة) جوّه نفس العزل الاتجاهي.
// الأقواس عُرف محاسبين ومينا مش محاسب، والمسافة بين العلامة والرقم بتخليها تقرا شرطة.
// عملة الورشة: بتتحط مرة عند فتح البرنامج من إعداداتها، وكل الأرقام بتطلع بيها.
// مفيش تحويل — اللي بتختاره الورشة هو اللي بيتكتب وبيتحفظ.
let MONEY_CUR = { code: 'EGP', ar: 'ج.م', en: 'EGP' };
// لغة العرض الحالية: «ج» في العربي وEGP في الإنجليزي. أي دالة بتنسيق بتحترمها
// من غير ما كل مكان يبعت اللغة بإيده (ده اللي كان بيخلي «owes 17,034 ج» في الإنجليزي).
let LANG = 'ar';
export function setMoneyLang(code) { LANG = String(code || 'ar').toLowerCase().startsWith('en') ? 'en' : 'ar'; }
export const moneyLang = () => LANG;
export function setMoneyCurrency(c) {
  if (c && c.code) MONEY_CUR = { code: c.code, ar: c.ar || c.code, en: c.en || c.code };
}
export const moneyCurrency = () => MONEY_CUR;

// العملة بتبدّل مع لغة المستند: الورقة اللي بتتطبع بالإنجليزي بتطلع EGP مش «ج»
/** مبلغ بعملة مستند معيّن (أمر/فاتورة/سند/مصروف/شراء).
 *  المستند بيتعرض بعملته هو — مش بعملة الورشة الحالية — عشان رقم قديم ما يتلبسش بعملة تانية. */
/** رمز العملة للعرض: «ج» في العربي وEGP في الإنجليزي — مش الكود الخام على طول.
 *  كشف الحساب وأعمار الديون كانوا بيكتبوا عنوان العمود «EGP» والمبالغ تحته «ج»:
 *  مسارين تنسيق في نفس الشاشة. */
export const curLabel = (code) => {
  const c = workshopCurrency(code || MONEY_CUR.code);
  return LANG === 'en' ? c.en : c.ar;
};

export const egpIn = (doc, n, code = null) => {
  const c = workshopCurrency((doc && doc.currency) || MONEY_CUR.code);
  return fmtMoneyIn(c, n, code || LANG);
};

const fmtMoneyIn = (c, n, code = 'ar') => {
  if (n == null || n === '') return '—';
  const raw = Number(n);
  if (!Number.isFinite(raw)) return '—';
  // سالب صفر: (-0).toLocaleString('en-US') بيرجّع «-0» — وده اللي كان بيطبع «-0 EGP»
  const v = raw === 0 ? 0 : raw;
  const cur = code === 'en' ? c.en : c.ar;
  if (code === 'en') {
    const num = v < 0 ? `−${Math.abs(v).toLocaleString('en-US')}` : v.toLocaleString('en-US');
    return `${num} ${cur}`;
  }
  return v < 0 ? `${LRI}−${arNumber(Math.abs(v))}${NBSP}${cur}${PDI}` : `${LRI}${arNumber(v)}${NBSP}${cur}${PDI}`;
};

export const egp = (n, code = null) => {
  // قيمة مش موجودة = «—» مش صفر. صفر مكان رقم حقيقي بيدّي إحساس غلط إن الحساب خلص.
  if (n == null || n === '') return '—';
  const v = Number(n);
  if (!Number.isFinite(v)) return '—';
  return fmtMoneyIn(MONEY_CUR, v, code || LANG);
};

/**
 * سطر خصم (مرتجعات، خصم): علامة ناقص **قبل** الرقم في نفس النص، على الشاشة والورق بشكل واحد.
 * مش بنستخدم egp للسالب هنا: القوسين عُرف محاسبين والعميل ممكن يقراها رقم موجب.
 */
export const egpMinus = (n) => {
  const v = Math.abs(Number(n) || 0);
  // عملة الورشة الحالية — مش «ج» ثابتة (ورشة بالدولار كانت بتطبع «ج» على المرتجعات)
  return v === 0 ? money(0) : `${LRI}−${arNumber(v)}${NBSP}${MONEY_CUR.ar}${PDI}`; // مفيش «−0»
};

/** سالب بعملة مستند معيّن — نفس شكل egpMinus، بس بعملة المستند نفسه. */
export const egpMinusIn = (doc, n, code = 'ar') => {
  const v = Math.abs(Number(n) || 0);
  const c = workshopCurrency((doc && doc.currency) || MONEY_CUR.code);
  if (code === 'en') return v === 0 ? `0 ${c.en}` : `−${v.toLocaleString('en-US')} ${c.en}`;
  return `${LRI}${v === 0 ? '' : '−'}${arNumber(v)}${NBSP}${c.ar}${PDI}`;
};

/** سطر زيادة (كاش اترد للعميل، رصيد له): علامة موجب **قبل** الرقم في نفس النص، زي egpMinus بالظبط. */
export const egpPlus = (n) => {
  const v = Math.abs(Number(n) || 0);
  return v === 0 ? money(0) : `${LRI}+${arNumber(v)}${NBSP}${MONEY_CUR.ar}${PDI}`;
};

/** موجب بعملة مستند معيّن — نفس شكل egpPlus. */
export const egpPlusIn = (doc, n, code = 'ar') => {
  const v = Math.abs(Number(n) || 0);
  const c = workshopCurrency((doc && doc.currency) || MONEY_CUR.code);
  if (code === 'en') return v === 0 ? `0 ${c.en}` : `+${v.toLocaleString('en-US')} ${c.en}`;
  return `${LRI}${v === 0 ? '' : '+'}${arNumber(v)}${NBSP}${c.ar}${PDI}`;
};

/**
 * نسبة مئوية بإشارة صاحبها: السالب بيتكتب «−710.6٪» في كل الشاشات.
 * كانت بين قوسين «(710.6٪)»، والمراجع شاف نسبة موجب مع ربح سالب في التقارير —
 * القاعدة: النسبة المربوطة برقم لازم تاخد نفس إشارته، وبنفس الشكل في كل شاشة.
 */
export const pctLabel = (n) => {
  const v = Number(n);
  if (n == null || !Number.isFinite(v)) return '';
  const digits = String(Math.abs(v).toFixed(1)).replace(/\.0$/, '');
  return v < 0 ? `${LRI}−${digits}٪${PDI}` : `${digits}٪`;
};

/** عميل جديد — الاسم مطلوب، والتليفون بيتحقق منه لو اتكتب. */
export function validateCustomer(c = {}) {
  const errors = [];
  const str = (v) => String(v == null ? '' : v).trim();
  const name = str(c.name);
  if (!name) errors.push('اسم العميل مطلوب');
  const phoneOk = (p) => !p || /^[0-9+\s-]{8,}$/.test(p);
  const phone = str(c.phone), phone2 = str(c.phone2), whatsapp = str(c.whatsapp);
  if (!phoneOk(phone)) errors.push('رقم الموبايل مش مظبوط');
  if (!phoneOk(phone2)) errors.push('رقم الأرضي مش مظبوط');
  if (!phoneOk(whatsapp)) errors.push('رقم الواتساب مش مظبوط');
  const terms = c.terms === 'credit' ? 'credit' : 'cash';
  const creditLimit = moneyNum(c.creditLimit);
  // الحد بيتحفظ في الوضعين. قبل كده «كاش» كان بيمسحه في السكوت: الخانة ظاهرة
  // وقابلة للكتابة وبعد الحفظ creditLimit = null ورسالة «اتحفظت بيانات العميل».
  if (c.creditLimit !== '' && c.creditLimit != null && !(creditLimit >= 0)) errors.push('حد الائتمان لازم رقم');
  // العناوين: واحد أساسي على الأقل لو فيه عناوين
  let addresses = Array.isArray(c.addresses) ? c.addresses.map((a) => str(a)).filter(Boolean) : [];
  if (!addresses.length && str(c.address)) addresses = [str(c.address)];
  const primary = Math.max(0, Math.min(Number(c.primaryAddress) || 0, addresses.length - 1));
  return {
    ok: errors.length === 0, errors,
    value: {
      name, phone, phone2, whatsapp,
      addresses, address: addresses[primary] || '',
      primaryAddress: addresses.length ? primary : 0,
      taxId: str(c.taxId), crn: str(c.crn), notes: str(c.notes),
      // مسجل في القيمة المضافة؟ افتراضي مقفول، ورقم العميل الضريبي هو نفس خانة taxId
      taxRegistered: c.taxRegistered === true || c.taxRegistered === 'on' || c.taxRegistered === 'true',
      terms, creditLimit: Number.isFinite(creditLimit) ? creditLimit : null,
      openingBalance: Number.isFinite(moneyNum(c.openingBalance)) ? moneyNum(c.openingBalance) : 0
    }
  };
}

export function emptyDraft(customer = null, material = 'aluminium') {
  return {
    id: null, date: todayISO(), material,
    customerId: customer ? customer.id : null,
    customer: customer ? { name: customer.name, phone: customer.phone, address: customer.address } : { name: '', phone: '', address: '' },
    units: [], extras: [],
    pricePerM2: '', priceByType: {}, deposit: '', note: '',
    // الخصم: صفر افتراضي — لو المستخدم ما دخلش حاجة الأرقام زي ما هي بالحرف
    discountType: 'amount', discountValue: '',
    deliveryDate: '', deliveryTime: ''
  };
}

/** وحدة جديدة بالمقاسات الافتراضية للنوع. */
export function defaultUnit(settings, system = 'sliding') {
  const def = (settings.systems || {})[system] || {};
  const unit = {
    id: uid('u'), system,
    widthCm: '', heightCm: '', count: 1,
    profileSystem: (settings.defaultProfileSystemByType || {})[system] || settings.defaultProfileSystem || '',
    color: 'أبيض', glass: 'سنجل 6',
    // المطبخ: حيطة (١–٤) ودور (base/wall_low/wall_high/tall) ونوع الوحدة
    wall: 1, tier: 'base', kind: 'door', opensFrom: 'right'
  };
  if (def.leavesCount != null) unit.leaves = def.leavesCount;
  else if (def.leaves) unit.leaves = system === 'door' ? 1 : 2;
  unit.calc = def.calc || 'pieces';
  if (def.calc === 'sheets') unit.material = def.material;
  return unit;
}

/** الوحدة زي ما المحرك بيقراها: أرقام مش نصوص. */
export function unitInput(u) {
  const out = {
    system: u.system,
    widthCm: Number(u.widthCm), heightCm: Number(u.heightCm),
    count: Number(u.count) || 1,
    sashes: Math.max(1, Number(u.sashes) || 1),
    color: u.color || 'أبيض', glass: u.glass || 'سنجل 6',
    profileSystem: u.profileSystem
  };
  // طريقة القياس وقت إنشاء الوحدة (بالقطعة/بالمساحة): بتتحفظ على الوحدة عشان
  // تغيير الإعداد بعدين ما يغيّرش حساب أمر قديم ولا خطة القص بتاعته.
  if (u.calc) out.calc = u.calc;
  if (u.weldAllowanceMm!=='' && u.weldAllowanceMm!=null)out.weldAllowanceMm=Number(u.weldAllowanceMm);
  if (Number(u.deductionH1Mm)>0) out.deductionH1Mm=Number(u.deductionH1Mm);
  if (u.profileFinishId) out.profileFinishId = String(u.profileFinishId);
  if (u.claddingId) out.claddingId = String(u.claddingId);
  if (u.panelId) out.panelId = String(u.panelId);
  if (u.handleChoice) out.handleChoice = String(u.handleChoice);
  if (u.leaves != null) out.leaves = Number(u.leaves);
  if (u.material) out.material = u.material;
  if (u.accessoryQty && Object.keys(u.accessoryQty).length) out.accessoryQty = { ...u.accessoryQty };
  if (u.accessoryLeaf && Object.keys(u.accessoryLeaf).length) out.accessoryLeaf = { ...u.accessoryLeaf };
  if (Array.isArray(u.accessoryExtra) && u.accessoryExtra.length) out.accessoryExtra = u.accessoryExtra.map((e) => ({ ...e }));
  if (u.cutAngle != null && u.cutAngle !== '') out.cutAngle = Number(u.cutAngle);
  if (u.areaMode) out.areaMode = u.areaMode;
  if (u.slopeDeg != null && u.slopeDeg !== '') out.slopeDeg = Number(u.slopeDeg);
  // سعر اللون في القطاع ده: القطاع + اللون بيدّوا سعر مع بعض
  if (u.finishPricePerM2 > 0) out.finishPricePerM2 = Number(u.finishPricePerM2);
  return out;
}

/**
 * حالة مقاس الوحدة من ناحية الشاشة: لسه محدش كتب حاجة، ولا كتب ناحية ونسي التانية، ولا تمام.
 * الشاشة بتفرّق بينهم: الوحدة الجديدة الفاضية مش «غلط»، هي بس مستنية المقاس.
 */
export function unitSizeState(u) {
  const w = String(u && u.widthCm != null ? u.widthCm : '').trim();
  const h = String(u && u.heightCm != null ? u.heightCm : '').trim();
  if (!w && !h) return 'empty';
  if (!(Number(u.widthCm) > 0) || !(Number(u.heightCm) > 0)) return 'partial';
  return 'ok';
}

/**
 * اللي ناقص في الأمر: نفس القايمة بتشتغل في مكانين — شريط فوق زرار الحفظ في شاشة الأمر،
 * ومنع الطباعة والمشاركة في ورقة العميل والفاتورة. مفتاح واحد، عشان ما يبقاش في منطقتين بيتناقضوا.
 * كل بند: key (للتتبع)، label (اللي بيتقال للورشة)، fix (الشاشة اللي بتصلحه).
 */
export function orderChecklist(draft, computed) {
  const d = draft || {};
  const out = [];
  if (!d.customerId && !(d.customer && d.customer.name)) {
    out.push({ key: 'customer', label: 'العميل', fix: 'customer' });
  }
  const units = d.units || [];
  // الأمر اللي جاي من تصميم أو من بنود مسعّرة فيه شغل فعلي حتى لو units فاضية —
  // «مفيش وحدة» كانت بتقفل طباعة أمر عنده رسمة وأرقام.
  const hasWork = units.some((u) => !isApplianceGap(u))
    || (Array.isArray(d.lines) && d.lines.length > 0)
    || !!d.isDesignQuote;
  if (!hasWork) out.push({ key: 'units', label: 'مفيش وحدة', fix: 'addUnit' });
  units.forEach((u, i) => {
    if (isApplianceGap(u)) return;
    const noProfile=((computed||{}).noProfileNeeded||[]).includes(u.id);
    if(!u.profileSystem&&!noProfile)out.push({key:'profile:'+u.id,label:'القطاع مش متسجل',fix:'settingsProfile'});
    const st = unitSizeState(u);
    if (st === 'ok') return;
    const n = units.length > 1 ? ' ' + (i + 1) : '';
    out.push({ key: 'size:' + u.id, label: st === 'empty' ? 'مقاس الوحدة' + n : 'مقاس الوحدة' + n + ' ناقص', fix: 'unit:' + u.id });
  });
  if (computed && computed.priceLocked) {
    out.push({ key: 'price', label: 'سعر المتر مش متسجل', fix: 'settings' });
  }
  return out;
}

/** هل الوحدة مكمّلة؟ بيرجع سبب لو ناقصة. */
export function unitProblem(u) {
  if (!(Number(u.widthCm) > 0) || !(Number(u.heightCm) > 0)) return 'المقاس ناقص';
  if (Number(u.widthCm) < 20 || Number(u.heightCm) < 20) return 'مقاس أقل من ٢٠ سم';
  if (Number(u.count) > 0 && !Number.isInteger(Number(u.count))) return 'العدد لازم صحيح';
  return null;
}

/**
 * حساب الأمر: بنود كل وحدة بسعر المتر، والمصاريف الإضافية، والإجمالي.
 * الوحدات الناقصة بتتخطى وبتتعدّ، مش بتوقف الحساب.
 */
export function computeOrder(draft, settings) {
  const units = (draft.units || []).filter(u => !isApplianceGap(u));
  const material = draft.material || 'aluminium';
  const S = settingsForMaterial(settings, material);
  const usable = [], problems = [];
  let missingProfile=false;
  // وحدات بأنظمة «ألواح» (سقف معلق/جبسون/كلادينج/تاندة) مش محتاجة قطاع — بنعلّمها بالمعرّف
  // عشان قايمة «الناقص» وشريط الحفظ ما يطلبهوش من غير داعي.
  const sysCalcOf=(system)=>((S.systems||{})[system]||{}).calc||(((settings||{}).systems||{})[system]||{}).calc||'';
  const noProfileNeeded = units.filter((u)=>sysCalcOf(u.system)==='sheets').map((u)=>u.id);
  for (const u of units) {
    const id=u.profileSystem;
    // الأنظمة اللي بتتحسب بالألواح (سقف معلق، جبسون، كلادينج، تاندة) ملهاش جدول تخصيم،
    // فمش مطلوب منها قطاع. طلبه كان بيوقف أمر سقف كامل بلا سبب.
    const needsProfile=sysCalcOf(u.system)!=='sheets';
    const missing=needsProfile && (!id || !S.profileSystems?.[id]);
    if(missing)missingProfile=true;
    const reason=missing?'مفيش قطاع محفوظ للنوع ده — اختاره من الإعدادات.':unitProblem(u);
    if(reason)problems.push({unitId:u.id,reason});else usable.push(u);
  }
  const empty = {
    material, lines: [], itemsTotal: 0, extras: [], extrasTotal: 0, total: 0,
    areaM2: 0, cost: null, profit: null, warnings: [], problems, error: null, suggested: false,
    priceLocked: false, missingPrices: [], noProfileNeeded
  };
  if(missingProfile)return {...empty,total:null,priceLocked:true,error:'مفيش قطاع محفوظ للنوع ده — اختاره من الإعدادات.'};
  if (!usable.length) return empty;

  let q;
  // وحدة واحدة بتفشل في القص (قطاع مفيهوش تخصيم للنوع/الدرف) مش بتصفّر الأمر كله:
  // بتتشال من الحساب، بتتسجل في «الناقص» مع سببها، والباقي بيتسعر عادي.
  // قبل كده كانت بترمي استثناء، والأمر كله كان بيرجع إجمالي ومساحة صفر.
  const skipped = [];
  let workUnits = usable.slice();
  try {
    for (let guard = 0; ; guard++) {
    const withFinish = workUnits.map((u) => {
      const inp = unitInput(u);
      const fp = finishPrice(S, u.profileSystem, u.color);
      if (fp) inp.finishPricePerM2 = fp;
      return inp;
    });
    try {
    q = quote(withFinish, S, {
      customer: draft.customer || {},
      order: {
        pricePerM2: draft.pricePerM2 === '' ? null : draft.pricePerM2,
        priceByType: draft.priceByType || {},
        // اعتماد صاحب الورشة للسعر المقترح: من غيره السعر يفضل «مقترح» ومش بيطبع كسعر بيع
        priceApproved: !!draft.priceApproved,
        // أجور الصنايعية المربوطة بالأمر — من غيرها التكلفة بتطلع ناقصة والربح عالي
        wages: Array.isArray(draft.wages) ? draft.wages : [],
        extras: (draft.extras || []).map((e) => ({
          // لو الاسم مطابق لبند في الإعدادات، البند بياخد حالته (بالمبلغ أو بتكلفة + هامش) من هناك
          key: ((settings.extras || []).find((d) => d.name === e.name) || {}).key || e.key,
          name: e.name, amount: e.amount, qty: e.qty,
          chargedTo: e.chargedTo, note: e.note
        }))
      }
    });
    } catch (e) {
      const ded = e && e.missingDeduction;
      const idx = ded ? workUnits.findIndex((u) => (u.profileSystem || '') === (ded.systemKey || '')) : -1;
      if (!ded || idx < 0 || guard > 20) throw e;
      const bad = workUnits[idx];
      skipped.push({ unitId: bad.id, reason: e.message, widthCm: bad.widthCm, heightCm: bad.heightCm, system: bad.system });
      workUnits = workUnits.filter((_, i) => i !== idx);
      if (!workUnits.length) throw e;
      continue;
    }
    break;
    }
  } catch (e) {
    // سبب ناقص منظم (زي التكسيم مش متسجل) بيروح للشاشة عشان تقول إيه الناقص وتوديه مكانه
    return { ...empty, error: e.message, missingDeduction: e.missingDeduction || null };
  }
  const priced = workUnits;

  const lines = q.price.lines.map((l, i) => {
    const u = priced[i];
    return {
      unitId: u.id, system: u.system, name: l.name, source: l.source,
      size: unitSize(u),
      color: u.color || '',
      // نسخة اللون المختارة من الكتالوج وقت الأمر: الكود والماركة بيتطبعوا زي ما اتفق عليهم
      colourRef: u.colourRef ? { ...u.colourRef } : null,
      profileSystem: u.profileSystem || '',
      count: Number(u.count) || 1,
      areaM2: l.areaM2, pricePerM2: l.pricePerM2, total: l.total,
      missingPrice: !!l.missingPrice
    };
  });
  const extras = (q.extras.lines || [])
    .filter((e) => e.chargedTo === 'customer' && e.sale > 0)
    .map((e) => ({ name: e.name, qty: e.qty, unit: e.unit, amount: e.sale, note: e.note }));
  const extrasTotal = extras.reduce((a, e) => a + e.amount, 0);
  const itemsTotal = lines.reduce((a, l) => a + (l.total || 0), 0);
  // أي وحدة اتشالت = الأمر مش مقفول السعر، وبتظهر في الناقص بسببها
  const priceLocked = !!q.price.locked || skipped.length > 0;
  const missingPrices = (q.price.missing || []).concat(skipped);

  // الخصم: مبلغ أو نسبة، بيتخصم من (البنود + الإضافات). صفر = مفيش خصم، والأرقام زي ما هي.
  const baseTotal = Math.round((itemsTotal + extrasTotal) * 100) / 100;
  const dType = draft.discountType === 'pct' ? 'pct' : 'amount';
  const dRaw = moneyNum(draft.discountValue == null ? '' : draft.discountValue);
  const dValue = Number.isFinite(dRaw) && dRaw > 0 ? dRaw : 0;
  const discountAmount = dValue > 0
    ? (dType === 'pct' ? Math.round(baseTotal * Math.min(100, dValue) / 100 * 100) / 100 : Math.round(dValue * 100) / 100)
    : 0;
  const discountTooBig = discountAmount > baseTotal;
  if (discountTooBig) problems.push({ reason: 'الخصم أكبر من إجمالي الأمر — قلّل الخصم أو شيله.' });
  const netTotal = Math.round((baseTotal - discountAmount) * 100) / 100;

  return {
    material, settings: S, items: q.items, noProfileNeeded,
    lines, itemsTotal: Math.round(itemsTotal * 100) / 100,
    extras, extrasTotal: Math.round(extrasTotal * 100) / 100,
    // مفيش سعر نهائي طالما فيه بند سعره مش متسجل
    total: priceLocked || discountTooBig ? null : netTotal,
    baseTotal,
    discount: { type: dType, value: dValue, amount: discountAmount },
    discountAmount,
    discountTooBig,
    areaM2: q.billableM2,
    // التكلفة بتخص الوحدات اللي دخلت الحساب بس — فلو فيه وحدة اتشالت، التكلفة ناقصة والربح مش معروف
    cost: skipped.length
      ? { ...q.cost, known: false, missing: [...(q.cost.missing || []), ...skipped.map((u) => ({ unitId: u.unitId, reason: 'وحدة مش داخلة الحساب: ' + u.reason }))] }
      : q.cost,
    // الربح = الصافي بعد الخصم − التكلفة. قبل كده كان q.profit (بيع قبل الخصم − تكلفة)،
    // فأمر عليه خصم ١٠٪ كان بيتسجل ربحه ٣٬٦٢٣ بدل ٢٬٠٥٣ (٧٦٪ زيادة) — والرقم بيتحفظ ويتصدّر.
    profit: q.profit
      ? {
        ...q.profit,
        amount: (q.profit.known && !priceLocked && !discountTooBig && q.cost)
          ? Math.round((netTotal - (Number(q.cost.total) || 0)) * 100) / 100
          : q.profit.amount
      }
      : null,
    warnings: q.warnings || [],
    problems, error: null, suggested: q.price.suggested,
    priceLocked, missingPrices, cut: q.cut || null,
    // السعر ده تقديري (محسوب من التكلفة + الهامش) لأن سعر المتر مش متسجل — الوسم بيمشي مع الأمر والفاتورة
    priceEstimate: (q.price && q.price.estimated) || null,
    flatM2: (q.items.find((it) => it.flatM2 != null) || {}).flatM2,
    slopeM2: (q.items.find((it) => it.slopeM2 != null) || {}).slopeM2
  };
}

/** الشكل اللي بيتحفظ على الجهاز: الحساب محفوظ مع الأمر، فلو الأسعار اتغيرت الأمر القديم ما بيتحركش. */
/** نسخة كاملة من بيانات عادية (وحدات، بنود، نسخة لون). */
const deepCopy = (v) => (typeof structuredClone === 'function' ? structuredClone(v) : JSON.parse(JSON.stringify(v)));

/**
 * سجل أمر قديم (اتكتب قبل ما الحقول دي توجد) بيتظبط عند الفتح:
 * كل مصفوفة بتبقى مصفوفة، وكل كائن بيمشي على حاله. من غير كده أي شاشة بتنادي
 * `.map` على `lines` أو `units` مش موجودة كانت بتقع على أي أمر قديم.
 */
export function normalizeOrderRecord(o = {}) {
  const out = { ...o };
  for (const k of ['units', 'lines', 'extras', 'extraLines', 'stageHistory', 'wages', 'photos', 'payments']) {
    if (!Array.isArray(out[k])) out[k] = [];
  }
  if (!out.customer || typeof out.customer !== 'object') out.customer = {};
  if (!out.priceByType || typeof out.priceByType !== 'object') out.priceByType = {};
  if (out.discount && typeof out.discount !== 'object') out.discount = { type: 'amount', value: 0, amount: 0 };
  return out;
}

/** نفس الحكاية للفاتورة: سطور ومصاريف وعملة، من غير ما الشاشة تقع. */
export function normalizeInvoiceRecord(inv = {}) {
  const out = { ...inv };
  for (const k of ['lines', 'extras', 'extraLines']) {
    if (!Array.isArray(out[k])) out[k] = [];
  }
  if (!out.customer || typeof out.customer !== 'object') out.customer = {};
  return out;
}

/**
 * الحفظ من شاشة التعديل ما يكتبش الأمر كله من الأول: بيكتب الحقول اللي الشاشة بتملكها بس.
 * أي حقل موجود على الأمر المحفوظ ومش من حقول orderRecord (زي invoiceId وinvoiceAdjustments)
 * بيتفضل زي ما هو. قبل كده أمر مفوتَر كان بيتحفظ فيفقد ربط فاتورته ⇒ يبان غير مفوتَر
 * ⇒ يقدر ياخد فاتورة تانية (فوترة مزدوجة)، وكارت «حدّث الفاتورة بالفرق» يختفي.
 */
export function preserveUnseenFields(known, rec) {
  if (!known || !rec) return rec;
  for (const k of Object.keys(known)) {
    if (!(k in rec)) rec[k] = known[k];
  }
  return rec;
}

export function orderRecord(draft, computed, settings = null) {
  return {
    id: draft.id || uid('o'),
    // عملة المستند بتتحفظ معاه وقت إنشائه — العرض بعدين بيعرض بعملته هو
    currency: draft.currency || MONEY_CUR.code,
    date: draft.date || todayISO(),
    customerId: draft.customerId,
    customer: { ...draft.customer },
    material: draft.material || 'aluminium',
    // نسخة كاملة (مش سطحية): اللون والقطع والأرقام بتاعت الأمر نفسه، فتعديل البند أو الكتالوج بعدين
    // مش بيغيّر أمر متفق عليه ولا ورقة مطبوعة.
    units: draft.units.map((u) => {
      const copy = deepCopy(u);
      // لقطة طريقة القياس: الأمر بيحتفظ بالطريقة اللي اتحسب بيها
      if (!copy.calc) {
        const def = settings && settings.systems ? settings.systems[copy.system] : null;
        copy.calc = (def && def.calc) || 'pieces';
      }
      return copy;
    }),
    extras: (draft.extras || []).map((e) => deepCopy(e)),
    pricePerM2: draft.pricePerM2 === '' ? null : draft.pricePerM2,
    priceByType: { ...(draft.priceByType || {}) },
    deposit: draft.deposit === '' ? null : (Number.isFinite(moneyNum(draft.deposit)) ? moneyNum(draft.deposit) : null),
    // الخصم بيتحفظ مع الأمر: تعديل سعر أو نسبة بعدين ما بيغيّرش أمر متفق عليه
    discount: computed.discount || { type: 'amount', value: 0, amount: 0 },
    // v716: الفاتورة والأمر بيقروا discountAmount — من غيره الخصم كان بيضيع عند الحفظ
    discountAmount: Number(computed.discountAmount) || 0,
    discountAmount: Number(computed.discountAmount) || 0,
    note: draft.note || '',
    deliveryDate: draft.deliveryDate || '',
    deliveryTime: draft.deliveryTime || '',
    status: stageOf(draft),
    stage: stageOf(draft),
    stageHistory: Array.isArray(draft.stageHistory) ? draft.stageHistory.map((h) => ({ ...h })) : [],
    areaM2: computed.areaM2, itemsTotal: computed.itemsTotal,
    extrasTotal: computed.extrasTotal, total: computed.total,
    priceLocked: !!computed.priceLocked, missingPrices: computed.missingPrices || [],
    priceEstimate: computed.priceEstimate || null,
    priceApproved: !!draft.priceApproved,
    lines: computed.lines, extraLines: computed.extras,
    // التكلفة والربح: الرقم بيتحفظ، ومعاه علامة «معروف». لو الأسعار ناقصة، الربح مش معروف — مش صفر.
    costTotal: computed.cost ? computed.cost.total : null,
    costKnown: computed.cost ? computed.cost.known !== false : false,
    costMissing: computed.cost && Array.isArray(computed.cost.missing) ? computed.cost.missing.slice() : [],
    profit: computed.profit ? computed.profit.amount : null,
    profitKnown: !!(computed.profit && computed.profit.known),
    savedAt: new Date().toISOString()
  };
}

/**
 * الضمان: المدة لكل نوع شغل من الإعدادات (فاضية = مش متسجل، مش صفر).
 * بيبدأ من تاريخ التسليم (تاريخ «خلص») ويتحفظ على الأمر.
 */
export function orderWarranty(order = {}, settings = {}) {
  const systems = (order.material && settings.materials && settings.materials[order.material] && settings.materials[order.material].systems) || settings.systems || {};
  const types = [...new Set((order.lines || []).map((l) => l.system).filter(Boolean))];
  const perType = types.map((t) => {
    const d = systems[t] || {};
    return {
      system: t, name: d.name || t,
      months: d.warrantyMonths != null && d.warrantyMonths !== '' ? Number(d.warrantyMonths) : null,
      covered: d.warrantyCovered || '',
      excluded: d.warrantyExcluded || ''
    };
  });
  const months = perType.reduce((a, p) => (p.months != null ? Math.max(a, p.months) : a), 0);
  const deliveredAt = order.deliveredAt || null;
  let endsAt = null;
  if (deliveredAt && months > 0) {
    // حساب التواريخ في مكان واحد: addMonthsISO بتقصّر على آخر يوم في الشهر.
    // قبل كده Date.UTC(y, m-1+months, dd) كانت بتدوّر الشهر: ٢٠٢٦-٠١-٣١ + شهر =
    // ٢٠٢٦-٠٣-٠٣ بدل ٢٠٢٦-٠٢-٢٨ — ضمان بيطول ٣ أيام على الورق.
    endsAt = addMonthsISO(deliveredAt, months);
  }
  return { perType, months: months || null, deliveredAt, endsAt, registered: months > 0 };
}

/** الضمان خلص ولا لسه، وكام يوم باقي. */
export function warrantyState(order = {}, settings = {}, today = todayISO()) {
  const w = orderWarranty(order, settings);
  if (!w.endsAt) return { ...w, state: w.registered ? 'not-delivered' : 'unregistered', daysLeft: null };
  const days = Math.round((new Date(`${w.endsAt}T00:00:00`) - new Date(`${today}T00:00:00`)) / 86400000);
  return { ...w, daysLeft: days, state: days < 0 ? 'expired' : (days <= 30 ? 'soon' : 'active') };
}

/**
 * مراحل أمر الشغل: مقاس ← تصنيع ← تركيب ← تم.
 * المفاتيح القديمة (new / making / installing / done) لسه شغالة زي ما هي، فالأوامر المحفوظة
 * قبل المراحل بتظهر في مكانها الصح من غير ترحيل.
 */
export const ORDER_STAGES = [
  { key: 'new', name: 'مقاس', nameEn: 'Measure' },
  { key: 'making', name: 'تصنيع', nameEn: 'Making' },
  { key: 'installing', name: 'تركيب', nameEn: 'Install' },
  { key: 'done', name: 'تم', nameEn: 'Done' }
];

/** اسم المرحلة بلغة البرنامج — شريط الفلاتر كان بيخلط «All · Late · مقاس» */
export const stageLabel = (key) => {
  const st = ORDER_STAGES.find((s) => s.key === key) || {};
  return (LANG === 'en' ? st.nameEn : st.name) || st.name || String(key || '');
};
const STAGE_ALIASES = { measure: 'new', fabricate: 'making', install: 'installing', finished: 'done' };

/** مرحلة الأمر زي ما هي محفوظة (بترجع مفتاح من ORDER_STAGES دايمًا). */
export function stageOf(order = {}) {
  const raw = String((order && (order.stage || order.status)) || 'new').trim();
  if (ORDER_STAGES.some((s) => s.key === raw)) return raw;
  return STAGE_ALIASES[raw] || 'new';
}

export const stageNameOf = (key) => stageLabel(stageOf({ status: key }));

export const stageIndex = (key) => ORDER_STAGES.findIndex((s) => s.key === stageOf({ status: key }));

/** المرحلة اللي بعدها، أو null لو الأمر خلص. */
export function nextStageOf(key) {
  const i = stageIndex(key);
  return i >= 0 && i < ORDER_STAGES.length - 1 ? ORDER_STAGES[i + 1].key : null;
}

/**
 * نقل الأمر لمرحلة: بيرجع نسخة جديدة فيها المرحلة وتاريخها.
 * السجل مش بيتكرر لو نفس المرحلة اتنقلت تاني، والتاريخ بيتسجل وقت النقل.
 */
export function moveOrderStage(order = {}, to, when = new Date().toISOString()) {
  const raw = String(to || '').trim();
  const stage = ORDER_STAGES.some((s) => s.key === raw) ? raw : (STAGE_ALIASES[raw] || '');
  if (!stage) throw new Error('مرحلة غير معروفة');
  const history = Array.isArray(order.stageHistory) ? order.stageHistory.map((h) => ({ ...h })) : [];
  const last = history[history.length - 1];
  if (!last || last.stage !== stage) history.push({ stage, at: String(when) });
  const next = { ...order, stage, status: stage, stageHistory: history };
  if (stage === 'done' && !next.deliveredAt) next.deliveredAt = String(when).slice(0, 10);
  // رجوع لمرحلة قبل «تم»: التسليم ما حصلش، فتاريخ التسليم (والضمان اللي بيتبني عليه) بيتشال.
  // قبل كده الأمر كان بيرجع «تصنيع» والضمان لسه شغال — باقي ٣٥٧ يوم على شغل في الورشة.
  else if (stage !== 'done' && next.deliveredAt) {
    const back = { at: String(when), deliveredAt: next.deliveredAt, reason: 'returned-from-done' };
    next.deliveredAtHistory = [...(next.deliveredAtHistory || []), back];
    delete next.deliveredAt;
    if (next.warrantyStart) delete next.warrantyStart;
  }
  return next;
}

/** طلب صيانة: أجرة يد + بنود قطع بالكمية والسعر. مش حساب قطاعات ومتر. */
export const MAINT_STATUS = [
  { key: 'open', name: 'مفتوح' }, { key: 'doing', name: 'جاري' }, { key: 'done', name: 'خلص' }
];

export function maintenanceTotals(m = {}) {
  const parts = (m.parts || []).map((p) => ({
    name: String(p.name || '').trim(),
    qty: Number(p.qty) || 0,
    price: Number(p.price) || 0,
    amount: Math.round((Number(p.qty) || 0) * (Number(p.price) || 0) * 100) / 100,
    // الربط بصنف المخزون لازم يفضل على البند: تحويل الطلب لفاتورة بيصرف القطعة منه.
    // قبل كده الملخص كان بيرمي itemId، فالمخزون ما بيتلمسش أصلاً.
    itemId: p.itemId ? String(p.itemId) : null
  })).filter((p) => p.name && p.amount >= 0);
  const partsTotal = Math.round(parts.reduce((a, p) => a + p.amount, 0) * 100) / 100;
  const labor = Math.round((Number(m.labor) || 0) * 100) / 100;
  return { parts, partsTotal, labor, total: Math.round((partsTotal + labor) * 100) / 100 };
}

export const maintenanceStatusName = (k) => (MAINT_STATUS.find((s) => s.key === k) || MAINT_STATUS[0]).name;

/** قايمة الأوامر: الأحدث الأول، وملخص لكل واحد. */
export function ordersSummary(orders = []) {
  return [...orders]
    // نفس اليوم ونفس ثانية الحفظ: الترتيب برقم الأمر (الأحدث فوق) — قبل كده كان بيتقلب
    // بين فتحة وفتحة (#13 قبل #14) لأن الترتيب كان بيسيب التعادل زي ما هو.
    .sort((a, b) => String(b.date).localeCompare(String(a.date))
      || String(b.savedAt || '').localeCompare(String(a.savedAt || ''))
      || (Number(b.number) || 0) - (Number(a.number) || 0)
      || String(b.id).localeCompare(String(a.id)))
    .map((o) => ({
      id: o.id, date: o.date, customerName: (o.customer || {}).name || '—',
      units: (o.units || []).length, areaM2: o.areaM2, total: o.total,
      deliveryDate: o.deliveryDate || '', deliveryTime: o.deliveryTime || '',
      status: o.status || 'new'
    }));
}

/**
 * ميعاد التسليم: متأخر / قرب (أقل من يومين) / تمام / مفيش ميعاد.
 * بيستخدمه كارت الأمر وقايمة الأوامر وفلتر «متأخر» — حساب واحد في مكان واحد.
 */
export function deliveryState(o, now = new Date()) {
  const d = (o && o.deliveryDate) || '';
  if (!d) return { key: 'none', label: 'مفيش ميعاد تسليم', days: null };
  const t = (o && o.deliveryTime) || '23:59';
  const due = new Date(`${d}T${String(t).length === 5 ? t : '23:59'}:00`);
  if (Number.isNaN(due.getTime())) return { key: 'none', label: 'مفيش ميعاد تسليم', days: null };
  // بالأيام التقويمية مش بالساعات المتقطعة: ميعاد النهاردة ٢٣:٥٩ كان بيطلع «بعد يوم واحد»،
  // وميعاد أمس كان بيطلع «متأخر ٠ أيام». الفرق بين اليومين بنحسبه على التاريخ نفسه.
  const dayOf = (x) => Date.UTC(x.getFullYear(), x.getMonth(), x.getDate());
  const days = Math.round((dayOf(due) - dayOf(now)) / 86400000);
  if (due.getTime() < now.getTime() && days === 0) return { key: 'late', label: 'متأخر النهاردة', days: 0 };
  if (days < 0) return { key: 'late', label: 'متأخر ' + arDays(Math.abs(days)) + ' يوم', days };
  if (days === 0) return { key: 'soon', label: 'التسليم النهاردة', days };
  if (days <= 2) return { key: 'soon', label: 'التسليم بعد ' + arDays(days) + (days === 1 ? ' يوم' : ' يوم'), days };
  return { key: 'ok', label: 'التسليم ' + arDate(d), days };
}
