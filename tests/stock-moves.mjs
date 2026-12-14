// سجل الحركة: كل حركة بسطر، والرصيد بعدها، وآخر رصيد = رصيد المخزون بالظبط.
// سيناريو مينا: ١٠٠ توريد → جرد ٩٥ → جرد ١٠٠، وتسويتين منفصلتين [-5, +5].
import { stockBalances, stockMoves } from '../stock.js';

let pass = 0;
const fails = [];
const ok = (c, n, x = '') => { if (c) pass++; else fails.push(n + (x ? ' — ' + x : '')); };
const key = { profileSystem: 'ref', role: 'frame', color: 'أبيض' };

const docs = {
  deliveries: [{ date: '2026-12-14', profileSystem: 'ref', role: 'frame', color: 'أبيض', bars: 100, invoiceNo: 'INV-1' }],
  issues: [],
  returns: [],
  adjustments: [
    { id: 'adj-1', countId: 'cnt-1', date: '2026-12-14', profileSystem: 'ref', role: 'frame', color: 'أبيض', bars: -5, note: 'نقص من جرد', savedAt: '2026-12-14T09:15:00Z' },
    { id: 'adj-2', countId: 'cnt-2', date: '2026-12-14', profileSystem: 'ref', role: 'frame', color: 'أبيض', bars: 5, note: 'زيادة من جرد', savedAt: '2026-12-14T09:40:00Z' }
  ],
  stockTransfers: []
};

const bal = stockBalances(docs).find((r) => r.profileSystem === 'ref' && r.role === 'frame' && r.color === 'أبيض');
ok(bal.barsLeft === 100, 'رصيد المخزون 100', String(bal.barsLeft));

const m = stockMoves(docs, key, { tableBalance: bal.barsLeft });
const bals = m.rows.map((r) => r.balance);
ok(bals.join(',') === '0,100,95,100', 'السلسلة 0 → 100 → 95 → 100', bals.join(','));
ok(m.rows[0].type === 'رصيد افتتاحي', 'أول سطر رصيد افتتاحي');
ok(m.closing === 100, 'آخر رصيد 100', String(m.closing));
ok(m.closing === bal.barsLeft, 'آخر سطر = رصيد جدول الأرصدة');
ok(m.balanced === true, 'الشاشة بتقول مطابق');

// كل سطر بيبدأ من الرصيد اللي قبله
let run = 0, chain = true;
for (const r of m.rows) { run = Math.round((run + r.in - r.out) * 100) / 100; if (run !== r.balance) chain = false; }
ok(chain, 'كل رصيد = اللي قبله + داخل − خارج');

// التسويتين مستندين منفصلين، ومفيش سطر مكرر
const adjs = m.rows.filter((r) => r.type === 'تسوية جرد');
ok(adjs.length === 2, 'تسويتين = سطرين', String(adjs.length));
ok(adjs[0].out === 5 && adjs[1].in === 5, 'واحدة −5 وواحدة +5');
ok(new Set(m.rows.map((r) => r.date + r.type + r.in + r.out + r.balance)).size === m.rows.length, 'مفيش سطر مكرر');

// المرجع بيبان: رقم الفاتورة ومستند الجرد
ok(m.rows[1].ref === 'INV-1', 'مرجع التوريد = رقم الفاتورة', m.rows[1].ref);
ok(adjs[0].ref === 'جرد #1' && adjs[1].ref === 'جرد #2', 'مرجع التسوية رقم مقروء مش id داخلي', adjs[0].ref + ' / ' + adjs[1].ref);
// الصرف بيتسجل بمرجع أمر الشغل مش باسم العميل ولا تاريخ خام
const withIssue = { ...docs, issues: [{ id: 'iss1', orderId: 'o1', orderLabel: 'عميل أ · 2026-12-14', date: '2026-12-14', lines: [{ profileSystem: 'ref', role: 'frame', color: 'أبيض', bars: 30 }] }] };
const mi = stockMoves(withIssue, key, { tableBalance: 70 });
const issueRow = mi.rows.find((r) => r.type === 'صرف');
ok(issueRow && issueRow.ref === 'أمر #1', 'مرجع الصرف = رقم أمر الشغل', issueRow && issueRow.ref);
ok(issueRow && issueRow.out === 30 && issueRow.balance === 70, 'صرف 30: الرصيد 70', issueRow && String(issueRow.balance));
ok(/^\d{2}:\d{2}$/.test(adjs[0].time), 'وقت التسوية ظاهر (بتوقيت الجهاز)', adjs[0].time);

// عدم التطابق ما يتسكتش
const bad = stockMoves(docs, key, { tableBalance: 99 });
ok(bad.balanced === false, 'لو الرصيد مش مطابق الشاشة تقولها');
ok(bad.closing === 100 && bad.tableBalance === 99, 'وبتقول الرقمين');

// صنف تاني ما يظهرش
ok(stockMoves(docs, { profileSystem: 'other', role: 'frame', color: 'أبيض' }).rows.length === 1, 'السجل مقصور على الصنف');

if (fails.length) {
  console.error(`\n✗ ${fails.length} اختبار فشل من ${pass + fails.length}`);
  for (const f of fails) console.error('  - ' + f);
  process.exit(1);
}
console.log(`✓ ${pass} اختبار ناجح (سجل حركة المخزون)`);
