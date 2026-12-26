// المساعد: بحث في شرح البرنامج بيشتغل أوف لاين.
//
// مفيش أي خدمة بره ولا إنترنت: المساعد بيدوّر في نفس نصوص الشرح المحفوظة في البرنامج
// (help.js) وبيرجّع أقرب الأقسام والخطوات اللي بتجاوب على السؤال. لو مالقاش حاجة،
// بيقول «مالقيتش» بدل ما يخترع إجابة.

// كلمات بتتكرر في كل سؤال ومش بتفرق حاجة في البحث
const STOP = new Set([
  'ازاي', 'إزاي', 'ايه', 'إيه', 'هو', 'هي', 'من', 'في', 'على', 'عن', 'مع', 'ولا', 'او', 'أو',
  'و', 'ال', 'بس', 'لو', 'اني', 'إني', 'انا', 'أنا', 'اعمل', 'أعمل', 'بعمل', 'بيتعمل', 'ازاى',
  'إزاى', 'كام', 'فين', 'ليه', 'هل', 'يكون', 'يبقى', 'بيكون', 'عشان', 'علشان', 'ده', 'دي', 'دى', 'عمل', 'طريقه'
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
  // «عندي» كانت في المستحق، فسؤال «كام عميل عندي؟» كان بيرد بمبلغ مستحق العملاء
  // — رقم غلط على سؤال تاني. عدد العملاء نية لوحدها، و«عندي» لوحدها مش نية فلوس.
  { key: 'customers', words: ['عملاء', 'عميل', 'عميله', 'زباين'], label: 'عدد العملاء', unit: 'customer', money: false, weak: true },
  { key: 'receivables', words: ['مستحق', 'مديونيه', 'ليه'], label: 'المستحق عند العملاء', unit: '', money: true },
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
  // التعادل بيتحسم بأطول كلمة متطابقة (الأخص)، مش بترتيب القايمة —
  // «كام رصيد الخزنة» كانت بترد برصيد المخزون لأن stockBars أول نية في القايمة
  // نية «ضعيفة» (زي عدد العملاء) بتخسر قدام أي نية تانية اتطابقت: «المستحق عند العملاء»
  // لازم يفضل مستحق، و«كام عميل عندي» يبقى عدد.
  const pick = (allowWeak) => {
    let best = null;
    for (const intent of DATA_INTENTS) {
      if (!allowWeak && intent.weak) continue;
      const matched = intent.words.filter((w) => words.includes(normalizeAr(w).replace(/^ال/, '')));
      if (!matched.length) continue;
      const weight = matched.reduce((a, w) => a + normalizeAr(w).replace(/^ال/, '').length, 0);
      const cand = { intent, hit: matched.length, weight };
      if (!best || cand.hit > best.hit || (cand.hit === best.hit && cand.weight > best.weight)) best = cand;
    }
    return best;
  };
  const best = pick(false) || pick(true);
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

/** Small, local request vocabulary. Never infer a write from a question about an invoice. */
export function requestIntent(text = '') {
  const q = normalizeAr(String(text).replace(/[٠-٩۰-۹]/g, n => String(n.charCodeAt(0) & 15)));
  if (/^(?:لا |متعمل|ماتعمل|مش |الغ)/.test(q)) return {kind:'help',query:q};
  if (/^ساعدني (?:في|مع) (?:التصميم|تصميم)(?: |$)/.test(q)) return {kind:'design', query:q};
  if (/^(ازاي|طريقه|فين|ليه)( |$)/.test(q)) return {kind:'help', query:q};
  const invoice = q.match(/^(?:(?:ممكن|لو سمحت) )?(?:اعمل(?:لي)?|اعملي|طلع(?:لي)?|انشي|انشا|سجل|حول) (?:لي )?(?:فاتوره|الامر ده لفاتوره)(?: (.*))?$/);
  if (invoice) return {kind:'invoice', query:(invoice[1] || '').replace(/^(?:للعميل |لعميل |للعميله |لل? |ل(?=\S))/, '')};
  if (/(?:^| )(?:ربح|الربح|مكسب|المكسب)(?: |$)/.test(q)) return {kind:'profit', query:q};
  if (/(?:^| )(?:مورد|المورد|عليا|للمورد|للموردين)(?: |$)/.test(q)) return {kind:'supplier', query:q};
  if (/(?:^| )(?:عليه فلوس|عليهم فلوس|اللي عليه|اللي عليهم|مديون|مديونيات|مين مديون|العملاء المديونين|العملاء|عميل)(?: |$)/.test(q)) return {kind:'debt', query:q};
  if (/(?:^| )(?:قطاع|القطاع|المخزون|مخزون|رصيد|متبقي|فاضل|اعواد|متاح|باقي)(?: |$)/.test(q)) {
    return {kind:'stock',query:q.split(' ').filter(w=>!new Set(['ممكن','اعرف','لو','سمحت','فاضل','كام','من','ايه','قد','رصيد','القطاع','قطاع','مخزون','المخزون','متبقي','المتبقي','متاح','المتاح','باقي','في','العود','عود','اعواد','الاعواد','بتاع','ده','دي','البند','بند','الصنف','صنف','المقاس']).has(w)).join(' ')};
  }
  return {kind:'help', query:q};
}

// Match actual records by normalized words. No fuzzy guess; caller presents ties.
export function requestMatches(query, rows, getLabel = row => row.name, {exact = false} = {}) {
  const clean = s => normalizeAr(String(s || '').replace(/[٠-٩۰-۹]/g,n=>String(n.charCodeAt(0)&15))).split(' ').map(w=>w.replace(/^ال(?=.{2})/,'')).filter(Boolean);
  const wanted = clean(query);
  if (!wanted.length) return [];
  const q = wanted.join(' ');
  const candidates = rows.map(row => ({row, words:clean(getLabel(row))}));
  const full = candidates.filter(r=>r.words.join(' ')===q);
  if (full.length || exact) return full.map(r=>r.row);
  return candidates.filter(r=>wanted.every(w=>r.words.includes(w))).map(r=>r.row);
}
