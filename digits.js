// الأرقام في الخانات: عربي وهي مش متحددة، لاتيني وقت الكتابة بس.
//
// القاعدة: أي رقم بيتعرض للمستخدم يبقى بأرقام عربية. الخانة مستثناة وقت التحرير
// بس، لأن الكيبورد والتصحيح والـ autofill بيشتغلوا لاتيني: وانت بتكتب بتشوف 650،
// وأول ما تسيب الخانة بترجع ٦٥٠.
//
// القيمة اللي الكود بيقراها من الخانة (`input.value`) بتفضل لاتيني دايمًا،
// فالحساب والتخزين مايتأثرش بالعرض. الحاجات اللي بتتطلب أو بتتنسخ (تليفون،
// كود صنف، باركود) بتفضل لاتيني في كل الحالات.

const AR = '٠١٢٣٤٥٦٧٨٩';
const FA = '۰۱۲۳۴۵۶۷۸۹';

/** أي رقم عربي أو فارسي يتحول لاتيني */
export function toLatinDigits(s) {
  return String(s == null ? '' : s)
    .replace(/[٠-٩]/g, (d) => String(AR.indexOf(d)))
    .replace(/[۰-۹]/g, (d) => String(FA.indexOf(d)));
}

/** الأرقام اللاتينية تتحول عربي */
export function toArabicDigits(s) {
  return String(s == null ? '' : s).replace(/[0-9]/g, (d) => AR[Number(d)]);
}

/**
 * هل النص ده رقم/مبلغ/نسبة/مقاس؟ (أرقام وفواصل بس)
 * الكود المخلوط زي A-12 والتليفون والباركود بيرجع false، فبيفضل لاتيني.
 */
export function isNumericText(s) {
  const v = String(s == null ? '' : s).trim();
  if (!v) return false;
  if (!/[0-9٠-٩۰-۹]/.test(v)) return false;
  return /^[-+0-9٠-٩۰-۹.,:/\s٪%]+$/.test(v);
}

// أنواع الخانات اللي بتفضل لاتيني مهما كان: التليفون بيتطلب، والتاريخ/الوقت
// المتصفح بيرسمهم، والباسورد والإيميل مايتعرضوش.
const LATIN_TYPES = new Set([
  'tel', 'date', 'time', 'datetime-local', 'month', 'week',
  'email', 'url', 'password', 'color', 'range', 'checkbox', 'radio', 'file', 'hidden', 'search'
]);

/** الخانة دي بتفضل لاتيني؟ */
export function keepsLatin(el) {
  if (!el) return true;
  if (el.dataset && el.dataset.keepLatin != null) return true;
  if (el.closest && el.closest('[data-latin]')) return true;
  const type = String(el.type || 'text').toLowerCase();
  if (LATIN_TYPES.has(type)) return true;
  const im = el.getAttribute ? String(el.getAttribute('inputmode') || '').toLowerCase() : '';
  return im === 'tel' || im === 'search';
}

/**
 * القيمة اللي المفروض تتعرض في الخانة.
 * focused: الخانة متحررة دلوقتي (المستخدم بيكتب) => لاتيني.
 */
export function displayValue(raw, opts = {}) {
  const latin = toLatinDigits(raw);
  if (!latin) return latin;
  if (opts.focused || opts.keepLatin) return latin;
  return isNumericText(latin) ? toArabicDigits(latin) : latin;
}

/**
 * يركّب القاعدة على كل الخانات مرة واحدة.
 * بيرجع { paint, paintAll } عشان الاختبارات تنادي عليهم بالإيد.
 */
export function installArabicInputs(opts = {}) {
  const doc = opts.doc || (typeof document !== 'undefined' ? document : null);
  const InputProto = opts.InputProto || (typeof HTMLInputElement !== 'undefined' ? HTMLInputElement.prototype : null);
  const win = opts.win || (typeof window !== 'undefined' ? window : null);
  if (!doc || !InputProto) return null;
  const desc = Object.getOwnPropertyDescriptor(InputProto, 'value');
  if (!desc || typeof desc.get !== 'function' || typeof desc.set !== 'function') return null;
  if (desc.get.arabicInputs) return null; // مركّبة خلاص
  const rawGet = desc.get;
  const rawSet = desc.set;

  const paint = (el) => {
    if (!el || String(el.tagName || '').toUpperCase() !== 'INPUT') return;
    if (keepsLatin(el)) return;
    // الخانة الرقمية (type=number) المتصفح بيرفض فيها غير الأرقام اللاتينية،
    // فبتحول لخانة نص بكيبورد رقمي. مفيش في التطبيق أي كود بيستخدم
    // valueAsNumber أو stepUp، فمفيش حاجة بتتأثر.
    if (String(el.type || '').toLowerCase() === 'number') {
      el.type = 'text';
      if (!el.getAttribute('inputmode')) el.setAttribute('inputmode', 'decimal');
    }
    const current = rawGet.call(el);
    const want = displayValue(current, { focused: el === doc.activeElement });
    if (want !== current) rawSet.call(el, want);
  };

  const paintAll = (root) => {
    const scope = root || doc;
    const list = scope.querySelectorAll ? scope.querySelectorAll('input') : [];
    for (const el of list) paint(el);
  };

  const getter = function value() { return toLatinDigits(rawGet.call(this)); };
  getter.arabicInputs = true;
  Object.defineProperty(InputProto, 'value', {
    configurable: true,
    enumerable: desc.enumerable,
    get: getter,
    set: function value(v) {
      // القيمة بتتخزن لاتيني دايمًا، والعرض بس هو اللي بيتحول عربي
      rawSet.call(this, toLatinDigits(v));
      if (this !== doc.activeElement) paint(this);
    }
  });

  if (doc.addEventListener) {
    doc.addEventListener('focusin', (e) => {
      const el = e.target;
      if (!el || String(el.tagName || '').toUpperCase() !== 'INPUT' || keepsLatin(el)) return;
      const latin = toLatinDigits(rawGet.call(el));
      if (latin !== rawGet.call(el)) rawSet.call(el, latin);
    }, true);
    doc.addEventListener('focusout', (e) => paint(e.target), true);
  }

  if (opts.observe !== false && win && win.MutationObserver && doc.body) {
    let queued = false;
    const run = () => { queued = false; paintAll(); };
    const obs = new win.MutationObserver(() => {
      if (queued) return;
      queued = true;
      if (win.requestAnimationFrame) win.requestAnimationFrame(run);
      else win.setTimeout(run, 0);
    });
    obs.observe(doc.body, { childList: true, subtree: true });
  }

  paintAll();
  return { paint, paintAll };
}
