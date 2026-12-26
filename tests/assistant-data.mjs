// المساعد بيجاوب من بيانات الورشة: نفس الرقم اللي في الشاشة، ومكتوب جنبه مصدره.
import { dataAnswer } from '../assistant.js';
import { stockBalances } from '../stock.js';
import { treasuryLedger } from '../treasury.js';
import { DEFAULT_SETTINGS } from '../settings.js';
import { readFileSync } from 'node:fs';

let pass = 0;
const fails = [];
const ok = (c, n, x = '') => { if (c) pass++; else fails.push(n + (x ? ' — ' + x : '')); };

const settings = JSON.parse(JSON.stringify(DEFAULT_SETTINGS));

// مستندات تجريبية: توريد ١٠ أعواد وصرف ٣ → المفروض ٧
const deliveries = [{ id: 'd1', date: '2026-12-01', profileSystem: 'jumbo100', role: 'frame', color: 'أبيض', bars: 10, barLengthMm: 6000, totalKg: 60, pricePerKg: 200 }];
const issues = [{ id: 'i1', date: '2026-12-02', lines: [{ profileSystem: 'jumbo100', role: 'frame', color: 'أبيض', bars: 3 }] }];
const bal = stockBalances({ deliveries, issues, offcuts: [], returns: [], adjustments: [] });
const barsLeft = bal.reduce((a, r) => a + (Number(r.barsLeft) || 0), 0);
ok(barsLeft === 7, 'محرك المخزون بيرجّع ٧', String(barsLeft));

// الخزنة من نفس محرّك الخزنة
const led = treasuryLedger(settings, { payments: [], supplierMoves: [], expenses: [], returns: [], transfers: [], reconciliations: [] });
const facts = {
  stockBars: { value: barsLeft, source: 'شاشة المخزون والمشتريات' },
  cash: { value: led.cash, source: 'شاشة الخزنة والبنك' },
  openOrders: { value: 2, source: 'شاشة أوامر الشغل' }
};

// ١) الرقم اللي بيقوله المساعد هو نفسه اللي في الشاشة
{
  const r = dataAnswer('باقي عندي كام عود؟', facts);
  ok(r && r.value === barsLeft, 'نفس رقم شاشة المخزون', r ? String(r.value) : 'null');
  ok(r && r.label.includes('مخزون'), 'بيسمّي الرقم');
  ok(r && r.source.includes('المخزون'), 'بيقول الرقم جاي منين', r ? r.source : '');
  const c = dataAnswer('الخزنة فيها كام؟', facts);
  ok(c && c.value === led.cash, 'نفس رقم الخزنة', c ? String(c.value) : 'null');
}

// ٢) مفيش تخمين: رقم مش متاح → «مش لاقي»
{
  const r = dataAnswer('كام عليا للموردين؟', facts);
  ok(r && r.value === null, 'رقم مش متاح مابيتخمنش', JSON.stringify(r));
  ok(r && r.text.includes('مش لاقي'), 'بيقول مش لاقي', r ? r.text : '');
  const none = dataAnswer('باقي عندي كام عود؟', {});
  ok(none && none.value === null, 'مفيش أرقام خالص = مش لاقي');
}

// ٣) أسئلة الشرح مابتدخلش على الأرقام
{
  for (const q of ['ازاي اعمل امر شغل', 'فين اسجل سعر المتر', 'اشرح لي الخزنة']) {
    ok(dataAnswer(q, facts) === null, 'سؤال شرح مش سؤال رقم: ' + q);
  }
  ok(dataAnswer('كام امر شغل مفتوح', facts).value === 2, 'سؤال رقم حقيقي بيعدي');
  ok(dataAnswer('', facts) === null, 'سؤال فاضي');
}

// ٤) أرقام المساعد بتتاخد من نفس دوال الشاشات (مش حساب تاني)
{
  const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  const i = app.indexOf('function workshopFacts(');
  const j = app.indexOf('\nfunction ', i + 10);
  const body = app.slice(i, j);
  // بعد توحيد المصادر: المساعد بياخد من نفس الدوال المشتركة اللي الشاشات بتاخد منها
  for (const fn of ['stockBalances(', 'treasuryLedger(', 'customerNet(']) {
    ok(body.includes(fn), 'أرقام المساعد بتتاخد من ' + fn.replace('(', ''));
  }
  ok(!/pricePerKg\s*\*/.test(body), 'مفيش حساب فلوس بالإيد جوه أرقام المساعد');
}

// سؤال عن عدد العملاء مش سؤال عن فلوس: قبل كده «كام عميل عندي؟» كان بيرد بالمستحق
{
  const facts = { customers: { value: 12, source: 'شاشة العملاء' }, receivables: { value: 11300, source: 'شاشة العملاء وأعمار الديون' } };
  const a = dataAnswer('كام عميل عندي؟', facts);
  ok(a && a.label === 'عدد العملاء', 'سؤال عدد العملاء بيرد بعدد العملاء', a ? a.label : 'null');
  ok(a && a.value === 12, 'القيمة = عدد العملاء مش مبلغ', a ? String(a.value) : 'null');
  const b = dataAnswer('المستحق عند العملاء كام؟', facts);
  ok(b && b.label === 'المستحق عند العملاء', 'سؤال المستحق لسه بيرد بالمستحق', b ? b.label : 'null');
}

if (fails.length) {
  console.error(`\n✗ ${fails.length} اختبار فشل من ${pass + fails.length}`);
  for (const f of fails) console.error('  - ' + f);
  process.exit(1);
}
console.log(`✓ ${pass} اختبار ناجح (المساعد من بيانات الورشة)`);
