import { DEFAULT_SETTINGS } from '../settings.js';
import {
  treasuryLedger, accountsOf, defaultAccountId, accountRecord, transferRecord,
  reconcileRecord, lastReconcile, canTransfer, kindOfAccount
} from '../treasury.js';

let pass = 0;
const fails = [];
const ok = (c, n, x = '') => { if (c) pass++; else fails.push(n + (x ? ' — ' + x : '')); };
const near = (a, b, t = 0.01) => Math.abs(Number(a) - Number(b)) <= t;
const S = () => {
  const s = JSON.parse(JSON.stringify(DEFAULT_SETTINGS));
  s.treasury = { accounts: [
    { id: 'acc-cash', name: 'خزنة الورشة', kind: 'cash', opening: 1000 },
    { id: 'acc-bank', name: 'بنك مصر', kind: 'bank', opening: 5000 }
  ] };
  return s;
};

{
  const S2 = S();
  ok(accountsOf(S2).length === 2, 'الحسابات من الإعدادات');
  ok(defaultAccountId(S2) === 'acc-cash', 'الافتراضي أول خزنة');
  ok(accountsOf({}).length === 2, 'من غير إعدادات: الحسابين الافتراضيين');
  ok(kindOfAccount('bank') === 'بنك', 'تسمية النوع');
}

{
  // الرصيد من المستندات: افتتاحي + داخل − خارج
  const S2 = S();
  const ledger = treasuryLedger(S2, {
    payments: [{ amount: 2000, accountId: 'acc-cash' }, { amount: 500, accountId: 'acc-bank' }],
    supplierMoves: [{ kind: 'purchase', amount: 9000, accountId: 'acc-cash' }, { kind: 'payment', amount: 3000, accountId: 'acc-cash' }],
    expenses: [{ amount: 400, accountId: 'acc-cash' }],
    returns: [{ kind: 'purchase', terms: 'cash', amount: 250, accountId: 'acc-cash' }, { kind: 'purchase', terms: 'credit', amount: 700, accountId: 'acc-cash' }]
  });
  const cash = ledger.accounts.find((a) => a.id === 'acc-cash');
  ok(near(cash.balance, 1000 + 2000 + 250 - 3000 - 400), 'الخزنة = ١٠٠٠ + ٢٠٠٠ + ٢٥٠ − ٣٠٠٠ − ٤٠٠ = −١٥٠', String(cash.balance));
  const bank = ledger.accounts.find((a) => a.id === 'acc-bank');
  ok(near(bank.balance, 5500), 'البنك = ٥٠٠٠ + ٥٠٠', String(bank.balance));
  ok(near(ledger.total, -150 + 5500), 'الإجمالي = مجموع الحسابات', String(ledger.total));
  ok(near(ledger.cash, -150) && near(ledger.bank, 5500), 'تفصيل خزنة/بنك');
}

{
  // الدفعة من غير حساب بتتحسب على الخزنة الافتراضية
  const S2 = S();
  const ledger = treasuryLedger(S2, { payments: [{ amount: 300 }] });
  const cash = ledger.accounts.find((a) => a.id === 'acc-cash');
  ok(near(cash.balance, 1300), 'دفعة قديمة من غير حساب → الخزنة', String(cash.balance));
}

{
  const S2 = S();
  const base = treasuryLedger(S2, { payments: [{ amount: 1000, accountId: 'acc-cash' }] });
  const t = transferRecord({ fromId: 'acc-cash', toId: 'acc-bank', amount: 700, date: '2026-12-10', note: 'إيداع' });
  const after = treasuryLedger(S2, { payments: [{ amount: 1000, accountId: 'acc-cash' }], transfers: [t] });
  const cash = after.accounts.find((a) => a.id === 'acc-cash');
  const bank = after.accounts.find((a) => a.id === 'acc-bank');
  ok(near(cash.balance, base.accounts[0].balance - 700), 'التحويل بيقلّل المصدر', String(cash.balance));
  ok(near(bank.balance, 5700), 'وبيزوّد الهدف', String(bank.balance));
  ok(near(after.total, base.total), 'التحويل مش بيغيّر الإجمالي');
}

{
  const S2 = S();
  const ledger = treasuryLedger(S2, { payments: [{ amount: 1000, accountId: 'acc-cash' }] });
  ok(canTransfer(ledger, 'acc-cash', 'acc-bank', 500).ok, 'تحويل في حدود الرصيد مسموح');
  const bad = canTransfer(ledger, 'acc-cash', 'acc-bank', 5000);
  ok(!bad.ok && bad.code === 'balance' && bad.account && bad.balance != null, 'تحويل أكبر من الرصيد مرفوض بكود ورصيد (الصياغة في الشاشة)', JSON.stringify(bad));
  ok(!canTransfer(ledger, 'acc-cash', 'acc-cash', 100).ok, 'نفس الحساب مرفوض');
  ok(!canTransfer(ledger, 'acc-cash', 'acc-bank', 0).ok, 'مبلغ صفر مرفوض');
}

{
  const rec = reconcileRecord({ accountId: 'acc-cash', date: '2026-12-11', counted: 1450, computed: 1500, note: 'نقص ٥٠' });
  ok(near(rec.difference, -50), 'فرق الجرد = المعدود − المحسوب = −٥٠', String(rec.difference));
  const last = lastReconcile([rec, { ...rec, id: 'x', date: '2026-12-01', difference: 10 }], 'acc-cash');
  ok(last.date === '2026-12-11', 'آخر جرد هو الأحدث');
  const acc = accountRecord({ name: 'خزنة الفرع', kind: 'cash', opening: 250 });
  ok(acc.name === 'خزنة الفرع' && acc.opening === 250, 'حساب جديد بالاسم والرصيد الافتتاحي');
}

if (fails.length) {
  console.error(`\n✗ ${fails.length} اختبار فشل من ${pass + fails.length}`);
  for (const f of fails) console.error('  - ' + f);
  process.exit(1);
}
console.log(`✓ ${pass} اختبار ناجح (خزنة وبنك)`);
