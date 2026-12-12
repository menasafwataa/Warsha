// المساعد: بحث في شرح البرنامج بيشتغل أوف لاين.
//
// مفيش أي خدمة بره ولا إنترنت: المساعد بيدوّر في نفس نصوص الشرح المحفوظة في البرنامج
// (help.js) وبيرجّع أقرب الأقسام والخطوات اللي بتجاوب على السؤال. لو مالقاش حاجة،
// بيقول «مالقيتش» بدل ما يخترع إجابة.

// كلمات بتتكرر في كل سؤال ومش بتفرق حاجة في البحث
const STOP = new Set([
  'ازاي', 'إزاي', 'ايه', 'إيه', 'هو', 'هي', 'من', 'في', 'على', 'عن', 'مع', 'ولا', 'او', 'أو',
  'و', 'ال', 'بس', 'لو', 'اني', 'إني', 'انا', 'أنا', 'اعمل', 'أعمل', 'بعمل', 'بيتعمل', 'ازاى',
  'إزاى', 'كام', 'فين', 'ليه', 'هل', 'يكون', 'يبقى', 'بيكون', 'عشان', 'علشان', 'ده', 'دي', 'دى'
]);

/** توحيد الحروف: نشيل التشكيل ونوحّد الألف والياء والتاء المربوطة والهمزات. */
export function normalizeAr(text) {
  return String(text || '')
    .replace(/[\u064B-\u0652\u0670\u0640]/g, '')   // تشكيل وتطويل
    .replace(/[إأآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/[^\u0621-\u064Aa-zA-Z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

/** كلمات البحث بعد التوحيد وشيل كلمات الحشو. */
export function tokens(text) {
  return normalizeAr(text)
    .split(' ')
    .map((w) => w.replace(/^(ال)/, ''))
    .filter((w) => w.length > 1 && !STOP.has(w));
}

const scoreText = (words, hay) => words.reduce((n, w) => (hay.includes(w) ? n + 1 : n), 0);

/**
 * يبحث في أدلة الشرح ويرجّع أقرب الأقسام.
 * guides: [{ key, name, steps: [..] }]
 * بيرجّع [{ key, name, score, steps: [الخطوات المطابقة] }]
 */
export function ask(question, guides = [], opts = {}) {
  const limit = opts.limit || 3;
  const words = tokens(question);
  if (!words.length) return [];
  const out = [];
  for (const g of guides || []) {
    const nameHay = normalizeAr(g.name);
    const stepHays = (g.steps || []).map((s) => ({ text: s, hay: normalizeAr(s) }));
    let score = scoreText(words, nameHay) * 3;
    const hits = [];
    for (const st of stepHays) {
      const n = scoreText(words, st.hay);
      if (n) { score += n; hits.push({ text: st.text, n }); }
    }
    if (score > 0) {
      hits.sort((a, b) => b.n - a.n);
      out.push({ key: g.key, name: g.name, score, steps: hits.slice(0, opts.steps || 2).map((h) => h.text) });
    }
  }
  out.sort((a, b) => b.score - a.score);
  return out.slice(0, limit);
}

/** أسئلة جاهزة تظهر تحت خانة البحث. */
export const SUGGESTIONS = [
  'إزاي أعمل أمر شغل جديد؟',
  'أسعار القطاعات بتتسجل فين؟',
  'إزاي آخد نسخة احتياطية؟',
  'الخزنة بتحسب الفلوس منين؟'
];

// ===== إجابات من بيانات الورشة =====
//
// المساعد مابيحسبش أي رقم بنفسه: الأرقام بتيجي جاهزة من نفس دوال الشاشات
// (المخزون، الخزنة، حسابات العملاء والموردين)، وكل إجابة بتطلع جنبها الشاشة اللي
// الرقم جاي منها. لو الرقم مش متاح، بيقول «مش لاقي» بدل ما يخمّن.

export const DATA_INTENTS = [
  { key: 'stockBars', words: ['مخزون', 'اعواد', 'رصيد', 'متاح', 'باقي'], label: 'رصيد المخزون', unit: 'bars', money: false },
  { key: 'cash', words: ['خزنه', 'كاش', 'سيوله'], label: 'رصيد الخزنة', unit: '', money: true },
  { key: 'receivables', words: ['مستحق', 'عندي', 'العملاء', 'مديونيه', 'ليه'], label: 'المستحق عند العملاء', unit: '', money: true },
  { key: 'payables', words: ['للموردين', 'موردين', 'عليا'], label: 'المستحق للموردين', unit: '', money: true },
  { key: 'openOrders', words: ['اوامر', 'مفتوحه', 'شغل'], label: 'أوامر شغل مفتوحة', unit: 'order', money: false }
];

/**
 * يجيب إجابة من أرقام الورشة لو السؤال عن رقم.
 * facts: { stockBars: {value, source}, cash: {value, source}, ... }
 * بيرجّع { label, value, source, text } أو null لو السؤال مش عن رقم أو الرقم مش متاح.
 */
const HOWTO = /(ازاي|ازاى|طريقه|بتتعمل|بتحسب|اعمل|افتح|اشرح|شرح|فين)/;

export function dataAnswer(question, facts = {}, opts = {}) {
  const words = tokens(question);
  if (!words.length) return null;
  // سؤال «إزاي/فين» ده سؤال شرح مش سؤال رقم — يروح للمساعدة
  if (HOWTO.test(normalizeAr(question))) return null;
  const fmt = opts.format || ((n) => String(n));
  let best = null;
  for (const intent of DATA_INTENTS) {
    const hit = intent.words.filter((w) => words.includes(normalizeAr(w).replace(/^ال/, ''))).length;
    if (!hit) continue;
    if (!best || hit > best.hit) best = { intent, hit };
  }
  if (!best) return null;
  const fact = facts[best.intent.key];
  const label = best.intent.label;
  const money = best.intent.money !== false;
  const unit = best.intent.unit || '';
  if (!fact || fact.value == null) {
    return { label, value: null, money, unit, source: (fact && fact.source) || '', text: 'مش لاقي الرقم ده في المستندات.' };
  }
  return {
    label,
    value: fact.value,
    money,
    unit,
    source: fact.source || '',
    text: `${label}: ${fmt(fact.value)}`
  };
}
