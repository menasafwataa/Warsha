// سجل الحركة: كل حركة بسطر، والرصيد بعدها، وآخر رصيد = رصيد المخزون بالظبط.
// ده اللي يخلي مينا يشوف السلسلة (100 → 95 → 100) بدل ما ياخد الرقم على الثقة.
import { stockBalances, stockMoves } from '../stock.js';

let pass = 0;
const fails = [];
const ok = (c, n, x = '') => { if (c) pass++; else fails.push(n + (x ? ' — ' + x : '')); };

const docs = {
  deliveries: [{ date: '2026-12-10', profileSystem: 'ref', role: 'frame', color: 'أبيض', bars: 100 }],
  issues: [{ date: '2026-12-11', orderLabel: 'عميل أ', lines: [{ profileSystem: 'ref', role: 'frame', color: 'أبيض', bars: 30 }] }],
  returns: [{ kind: 'purchase', date: '2026-12-12', lines: [{ profileSystem: 'ref', role: 'frame', color: 'أبيض', bars: 20 }] }],
  adjustments: [
    { date: '2026-12-13', profileSystem: 'ref', role: 'frame', color: 'أبيض', bars: -5 },
    { date: '2026-12-14', profileSystem: 'ref', role: 'frame', color: 'أبيض', bars: 5 }
  ],
  offcuts: [],
  stockTransfers: []
};
const key = { profileSystem: 'ref', role: 'frame', color: 'أبيض' };
const mv = stockMoves(docs, key);

ok(mv.length === 5, 'خمس حركات', String(mv.length));
ok(mv[0].in === 100 && mv[0].balance === 100, 'توريد 100 → 100');
ok(mv[1].out === 30 && mv[1].balance === 70, 'صرف 30 → 70');
ok(mv[2].out === 20 && mv[2].balance === 50, 'مرتجع مورد 20 → 50');
ok(mv[3].out === 5 && mv[3].balance === 45, 'تسوية −5 → 45');
ok(mv[4].in === 5 && mv[4].balance === 50, 'تسوية +5 → 50');

const bal = stockBalances(docs).find((r) => r.profileSystem === 'ref' && r.role === 'frame' && r.color === 'أبيض');
ok(bal.barsLeft === 50, 'رصيد المخزون 50', String(bal.barsLeft));
ok(mv[mv.length - 1].balance === bal.barsLeft, 'آخر سطر في السجل = رصيد المخزون', `${mv[mv.length - 1].balance} vs ${bal.barsLeft}`);

// كل سطر بيكمّل اللي قبله
let run = 0;
let chain = true;
for (const r of mv) { run = Math.round((run + r.in - r.out) * 100) / 100; if (run !== r.balance) chain = false; }
ok(chain, 'كل رصيد = اللي قبله + الداخل − الخارج');

// صنف تاني ما يظهرش في السجل
ok(stockMoves(docs, { profileSystem: 'other', role: 'frame', color: 'أبيض' }).length === 0, 'السجل مقصور على الصنف');

// مفيش تكرار: نفس المستند ما بيتحسبش مرتين
const twice = stockMoves({ ...docs, issues: [...docs.issues, ...docs.issues] }, key);
ok(twice.length === mv.length + 1, 'كل مستند بيتحسب بعدده الفعلي', String(twice.length));

if (fails.length) {
  console.error(`\n✗ ${fails.length} اختبار فشل من ${pass + fails.length}`);
  for (const f of fails) console.error('  - ' + f);
  process.exit(1);
}
console.log(`✓ ${pass} اختبار ناجح (سجل حركة المخزون)`);
