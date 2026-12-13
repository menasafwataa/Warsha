// FIFO و LIFO: تكلفة اللي اتصرف وقيمة اللي فاضل، وسعر مش متسجل مايتحسبش بصفر.
import { costLayers, consumptionByGroup, consumeLayers, stockValuation, pricePerBarOf, COST_METHODS, costMethodName } from '../costing.js';

let pass = 0;
const fails = [];
const ok = (c, n, x = '') => { if (c) pass++; else fails.push(n + (x ? ' — ' + x : '')); };

const P = { profileSystem: 'mac_jumbo100', role: 'frame', color: 'أبيض' };
const dlv = (id, date, bars, pricePerBar) => ({ id, kind: 'delivery', date, bars, ...P, pricePerBar, amount: pricePerBar == null ? null : bars * pricePerBar });
const issue = (id, date, bars) => ({ id, kind: 'issue', date, lines: [{ ...P, bars }] });

// ١) توريدين بسعرين مختلفين: ١٠ × ١٠٠ و١٠ × ١٢٠
const docs = { deliveries: [dlv('d1', '2026-12-01', 10, 100), dlv('d2', '2026-12-05', 10, 120)], issues: [issue('i1', '2026-12-06', 5)] };
{
  const fifo = stockValuation(docs, 'fifo');
  const lifo = stockValuation(docs, 'lifo');
  const g = fifo.groups[0];
  ok(g.barsIn === 20 && g.barsOut === 5 && g.barsLeft === 15, 'الرصيد ٢٠ − ٥ = ١٥', `${g.barsIn}/${g.barsOut}/${g.barsLeft}`);
  ok(fifo.groups[0].consumedCost === 500, 'FIFO: الـ٥ اللي خرجوا بسعر ١٠٠ = ٥٠٠', String(fifo.groups[0].consumedCost));
  ok(lifo.groups[0].consumedCost === 600, 'LIFO: بسعر ١٢٠ = ٦٠٠', String(lifo.groups[0].consumedCost));
  ok(fifo.groups[0].remainingValue === 1700, 'FIFO: الفاضل ١٧٠٠', String(fifo.groups[0].remainingValue));
  ok(lifo.groups[0].remainingValue === 1600, 'LIFO: الفاضل ١٦٠٠', String(lifo.groups[0].remainingValue));
  ok(fifo.totals.remainingValue + fifo.totals.consumedCost === 2200, 'الكل = ٢٢٠٠ في الطريقتين', String(fifo.totals.remainingValue + fifo.totals.consumedCost));
  ok(lifo.totals.remainingValue + lifo.totals.consumedCost === 2200, 'والـLIFO نفس الإجمالي');
}

// ٢) صرف الكل: التكلفة = قيمة كل التوريدات
{
  const all = { deliveries: docs.deliveries, issues: [issue('i2', '2026-12-07', 20)] };
  ok(stockValuation(all, 'fifo').groups[0].consumedCost === 2200, 'صرف الكل FIFO', String(stockValuation(all, 'fifo').groups[0].consumedCost));
  ok(stockValuation(all, 'lifo').groups[0].remainingValue === 0, 'مفيش فاضل');
}

// ٣) توريد من غير سعر: مايتحسبش بصفر — بيطلع «سعر مش متسجل»
{
  const unknown = { deliveries: [dlv('d1', '2026-12-01', 10, 100), { id: 'd3', kind: 'delivery', date: '2026-12-02', bars: 5, ...P, pricePerBar: null, amount: null }], issues: [issue('i1', '2026-12-06', 12)] };
  const v = stockValuation(unknown, 'fifo');
  ok(v.groups[0].consumedCost === 1000, 'اتحسب المسجل بس (١٠٠٠)', String(v.groups[0].consumedCost));
  ok(v.groups[0].unknownConsumed === 2, '٢ عود اتصرفوا من غير سعر', String(v.groups[0].unknownConsumed));
  ok(v.groups[0].unknownRemaining === 3, '٣ فاضلين من غير سعر', String(v.groups[0].unknownRemaining));
  ok(v.groups[0].remainingValue === 0, 'الفاضل ٣ من غير سعر = قيمة مش متسجلة');
}

// ٤) مرتجع شراء بياخد من آخر توريد دايمًا (مش بيتأثر بالطريقة)
{
  const withReturn = {
    deliveries: docs.deliveries,
    returns: [{ id: 'pr1', kind: 'purchase', date: '2026-12-08', lines: [{ ...P, bars: 2 }] }]
  };
  const fifo = stockValuation(withReturn, 'fifo');
  const lifo = stockValuation(withReturn, 'lifo');
  ok(fifo.groups[0].consumedCost === 240, 'مرتجع الشراء من آخر توريد (٢×١٢٠)', String(fifo.groups[0].consumedCost));
  ok(lifo.groups[0].consumedCost === 240, 'ونفس الحاجة في LIFO', String(lifo.groups[0].consumedCost));
  ok(fifo.groups[0].barsLeft === 18, 'الفاضل ١٨', String(fifo.groups[0].barsLeft));
}

// ٥) صرف أكتر من التوريد: بنقول النقص بدل ما نخترع رصيد سالب
{
  const over = { deliveries: [dlv('d1', '2026-12-01', 5, 100)], issues: [issue('i1', '2026-12-06', 8)] };
  const v = stockValuation(over, 'fifo');
  ok(v.groups[0].barsLeft === 0, 'الرصيد صفر مش سالب', String(v.groups[0].barsLeft));
  ok(v.groups[0].shortBars === 3, 'النقص ٣ معروض', String(v.groups[0].shortBars));
}

// ٦) سعر العود من المبلغ لما سعر العود نفسه مش مسجل
{
  ok(pricePerBarOf({ bars: 10, pricePerBar: 115 }) === 115, 'السعر المسجل');
  ok(pricePerBarOf({ bars: 10, amount: 1150 }) === 115, 'من المبلغ ÷ العدد', String(pricePerBarOf({ bars: 10, amount: 1150 })));
  ok(pricePerBarOf({ bars: 10, amount: null }) === null, 'من غير سعر = null مش صفر');
}

// ٧) الطبقات مرتّبة بالتاريخ والاستهلاك بيلف على الأقدم
{
  const layers = costLayers({ deliveries: [dlv('d2', '2026-12-05', 10, 120), dlv('d1', '2026-12-01', 10, 100)] })[0].layers;
  ok(layers[0].date === '2026-12-01', 'الطبقات مرتّبة بالتاريخ', layers.map((l) => l.date).join(','));
  ok(consumeLayers(layers, 10, 'fifo').consumedCost === 1000, 'FIFO ١٠ أعواد = ١٠٠٠ (أقدم طبقة)', String(consumeLayers(layers, 10, 'fifo').consumedCost));
  ok(consumeLayers(layers, 15, 'fifo').consumedCost === 1600, 'FIFO ١٥ عود = ١٦٠٠', String(consumeLayers(layers, 15, 'fifo').consumedCost));
  ok(consumeLayers(layers, 10, 'lifo').consumedCost === 1200, 'LIFO ١٠ أعواد = ١٢٠٠', String(consumeLayers(layers, 10, 'lifo').consumedCost));
  ok(consumptionByGroup({ issues: [issue('i1', '2026-12-06', 3)], returns: [{ kind: 'purchase', lines: [{ ...P, bars: 1 }] }] })[0].bars === 4, 'الصرف + مرتجع الشراء = ٤', String(consumptionByGroup({ issues: [issue('i1', '2026-12-06', 3)], returns: [{ kind: 'purchase', lines: [{ ...P, bars: 1 }] }] })[0].bars));
}

// ٨) أسماء الطرق
{
  ok(COST_METHODS.length === 2 && costMethodName('lifo').includes('LIFO'), 'اسمين للطريقتين', costMethodName('lifo'));
  ok(stockValuation(docs, 'whatever').method === 'fifo', 'طريقة غريبة = FIFO');
}

if (fails.length) {
  console.error(`\n✗ ${fails.length} اختبار فشل من ${pass + fails.length}`);
  for (const f of fails) console.error('  - ' + f);
  process.exit(1);
}
console.log(`✓ ${pass} اختبار ناجح (FIFO و LIFO)`);
