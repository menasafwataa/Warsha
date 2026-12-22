// تسوية جرد الخزنة لازم تغيّر الرصيد بمستند، مش تتسجل وتقول «اتسجل» والرصيد زي ما هو.
import { treasuryLedger, canTransfer, reconcileRecord } from '../treasury.js';

let pass = 0;
const fails = [];
const ok = (c, n, x = '') => { if (c) pass++; else fails.push(n + (x ? ' — ' + x : '')); };

const S = { treasury: { accounts: [{ id: 'c1', name: 'خزنة الورشة', kind: 'cash', opening: 0 }, { id: 'b1', name: 'البنك', kind: 'bank', opening: 0 }] } };
const del = [{ id: 'x1', kind: 'purchase', terms: 'cash', amount: 30000, accountId: 'c1' }];

let led = treasuryLedger(S, { expenses: del });
ok(led.cash === -30000, 'دفع نقدي 30,000: الخزنة −30,000', String(led.cash));

// جرد: العدّ الفعلي 5,000
const rec = reconcileRecord({ accountId: 'c1', date: '2026-12-14', counted: 5000, computed: led.cash });
ok(rec.difference === 35000, 'الفرق +35,000', String(rec.difference));
led = treasuryLedger(S, { expenses: del, reconciliations: [rec] });
ok(led.cash === 5000, 'بعد الجرد: الخزنة 5,000', String(led.cash));

// جرد بفرق صفر ما يغيّرش حاجة
const zero = reconcileRecord({ accountId: 'c1', date: '2026-12-14', counted: 5000, computed: 5000 });
ok(treasuryLedger(S, { expenses: del, reconciliations: [rec, zero] }).cash === 5000, 'جرد مطابق ما بيغيّرش');

// جرد بنقص: العدّ 4,000 → −1,000
const short = reconcileRecord({ accountId: 'c1', date: '2026-12-15', counted: 4000, computed: 5000 });
ok(treasuryLedger(S, { expenses: del, reconciliations: [rec, short] }).cash === 4000, 'جرد ناقص بينزل الرصيد', String(treasuryLedger(S, { expenses: del, reconciliations: [rec, short] }).cash));

// التحويل: مسموح في حدود الرصيد، ومرفوض فوقه بسبب واضح
ok(canTransfer(led, 'c1', 'b1', 5000).ok === true, 'تحويل 5,000 مسموح');
ok(canTransfer(led, 'c1', 'b1', 6000).ok === false, 'تحويل 6,000 مرفوض');
ok(canTransfer(led, 'c1', 'b1', 6000).code === 'balance', 'والسبب مكتوب (كود balance + اسم الحساب)', JSON.stringify(canTransfer(led, 'c1', 'b1', 6000)));
const moved = treasuryLedger(S, { expenses: del, reconciliations: [rec], transfers: [{ fromId: 'c1', toId: 'b1', amount: 5000 }] });
ok(moved.cash === 0 && moved.bank === 5000, 'بعد التحويل: خزنة 0 وبنك 5,000', `${moved.cash} / ${moved.bank}`);

if (fails.length) {
  console.error(`\n✗ ${fails.length} اختبار فشل من ${pass + fails.length}`);
  for (const f of fails) console.error('  - ' + f);
  process.exit(1);
}
console.log(`✓ ${pass} اختبار ناجح (تسوية الخزنة والتحويل)`);
