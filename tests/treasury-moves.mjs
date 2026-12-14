// سجل حركة الخزنة: كل حركة بسطر، والرصيد بعدها، وآخر سطر = رصيد الحساب.
import { treasuryLedger, treasuryMoves } from '../treasury.js';

let pass = 0;
const fails = [];
const ok = (c, n, x = '') => { if (c) pass++; else fails.push(n + (x ? ' — ' + x : '')); };

const S = { treasury: { accounts: [{ id: 'c1', name: 'خزنة الورشة', kind: 'cash', opening: 1000 }, { id: 'b1', name: 'البنك', kind: 'bank', opening: 0 }] } };
const docs = {
  expenses: [{ id: 'e1', date: '2026-12-10', amount: 30000, accountId: 'c1', note: 'توريد نقدي' }],
  payments: [{ id: 'p1', date: '2026-12-11', amount: 12000, accountId: 'c1', customerName: 'عميل أ' }],
  reconciliations: [{ id: 'r1', date: '2026-12-12', accountId: 'c1', counted: 5000, computed: -17000, difference: 22000 }],
  transfers: [{ id: 't1', date: '2026-12-13', fromId: 'c1', toId: 'b1', amount: 5000 }],
  returns: [], supplierMoves: []
};
const led = treasuryLedger(S, docs);
const cash = led.accounts.find((a) => a.id === 'c1');
const mv = treasuryMoves(S, docs, 'c1');
const bals = mv.rows.map((r) => r.balance);
ok(bals[0] === 1000, 'أول سطر = رصيد افتتاحي 1,000', String(bals[0]));
ok(mv.rows.length === 5, 'أربع حركات + افتتاحي', String(mv.rows.length));
ok(mv.closing === cash.balance, 'آخر سطر = رصيد الحساب', `${mv.closing} vs ${cash.balance}`);
ok(mv.closing === 0, 'الرصيد الآخر 0', String(mv.closing));
let run = 1000, chain = true;
for (const r of mv.rows.slice(1)) { run = Math.round((run + r.in - r.out) * 100) / 100; if (run !== r.balance) chain = false; }
ok(chain, 'كل رصيد = اللي قبله + داخل − خارج');
ok(mv.rows.some((r) => r.kind === 'تسوية جرد' && r.in === 22000), 'التسوية ظاهرة كحركة داخل');
ok(mv.rows.some((r) => r.kind === 'تحويل خارج' && r.out === 5000), 'التحويل ظاهر كحركة خارج');
const bank = treasuryMoves(S, docs, 'b1');
ok(bank.rows.length === 2 && bank.closing === 5000, 'البنك: حركة واحدة و5,000', String(bank.closing));

// حركتين في نفس اليوم: الترتيب بالوقت مش بالنوع
const sameDay = {
  expenses: [{ id: 'e9', date: '2026-12-20', amount: 1000, accountId: 'c1', note: 'صرف', savedAt: '2026-12-20T11:00:00Z' }],
  reconciliations: [{ id: 'r9', date: '2026-12-20', accountId: 'c1', counted: 3000, computed: 2000, difference: 1000, savedAt: '2026-12-20T09:00:00Z' }],
  payments: [], returns: [], transfers: [], supplierMoves: []
};
const sd = treasuryMoves({ treasury: { accounts: [{ id: 'c1', name: 'خزنة الورشة', kind: 'cash', opening: 2000 }, { id: 'b1', name: 'البنك', kind: 'bank', opening: 0 }] } }, sameDay, 'c1');
ok(sd.rows[1].kind === 'تسوية جرد', 'الأقدم (09:00) بيجي الأول', sd.rows[1].kind);
ok(sd.rows[2].kind === 'مصروف', 'وبعده (11:00)', sd.rows[2].kind);
ok(sd.rows[1].balance === 3000 && sd.rows[2].balance === 2000, 'والسلسلة صح: 2,000 → 3,000 → 2,000', `${sd.rows[1].balance} / ${sd.rows[2].balance}`);

// تلات حركات في نفس اليوم بترتيب مختلط في المستندات: الترتيب بالوقت والرصيد بيتحسب من الأول
const three = {
  expenses: [{ id: 'e7', date: '2026-12-21', amount: 500, accountId: 'c1', note: 'صرف', savedAt: '2026-12-21T15:00:00Z' }],
  payments: [{ id: 'p7', date: '2026-12-21', amount: 1000, accountId: 'c1', customerName: 'عميل', savedAt: '2026-12-21T10:00:00Z' }],
  reconciliations: [{ id: 'r7', date: '2026-12-21', accountId: 'c1', counted: 0, computed: 0, difference: 500, savedAt: '2026-12-21T12:00:00Z' }],
  returns: [], transfers: [], supplierMoves: []
};
const th = treasuryMoves({ treasury: { accounts: [{ id: 'c1', name: 'خزنة الورشة', kind: 'cash', opening: 0 }, { id: 'b1', name: 'البنك', kind: 'bank', opening: 0 }] } }, three, 'c1');
ok(th.rows.map((r) => r.kind).join('>') === 'رصيد افتتاحي>دفعة من عميل>تسوية جرد>مصروف', 'الترتيب بالوقت', th.rows.map((r) => r.kind).join('>'));
ok(th.rows.map((r) => r.balance).join(',') === '0,1000,1500,1000', 'الرصيد بعد كل حركة محسوب بالترتيب الجديد', th.rows.map((r) => r.balance).join(','));

if (fails.length) {
  console.error(`\n✗ ${fails.length} اختبار فشل من ${pass + fails.length}`);
  for (const f of fails) console.error('  - ' + f);
  process.exit(1);
}
console.log(`✓ ${pass} اختبار ناجح (سجل حركة الخزنة)`);
