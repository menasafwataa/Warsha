// ٢٦) الخزنة ممنوع تجمع عملتين، وممنوع تعيد تسمية عملة المستند
import assert from 'node:assert/strict';
import { treasuryLedger } from '../treasury.js';

const S = { currency: 'EGP', accounts: [{ id: 'a1', name: 'خزنة', kind: 'cash', opening: 0 }] };

// مستندات كلها جنيه: رقم واحد عادي زي الأول
const one = treasuryLedger(S, { payments: [{ id: 'p1', amount: 3000, currency: 'EGP', accountId: 'a1', method: 'cash' }] });
assert.equal(one.mixed, false);
assert.equal(one.accounts[0].balance, 3000);
assert.equal(one.total, 3000);

// مستندان بعملتين: صفين منفصلين ومفيش إجمالي
const two = treasuryLedger(S, {
  payments: [{ id: 'p1', amount: 3000, currency: 'EGP', accountId: 'a1', method: 'cash' }],
  expenses: [{ id: 'e1', amount: 5000, currency: 'USD', accountId: 'a1' }]
});
assert.equal(two.mixed, true, 'حساب فيه عملتين لازم يتعلّم');
assert.equal(two.total, null, 'مفيش إجمالي واحد');
assert.equal(two.cash, null);
const egp = two.accounts[0].split.find((c) => c.code === 'EGP');
const usd = two.accounts[0].split.find((c) => c.code === 'USD');
assert.equal(egp.balance, 3000);
assert.equal(usd.balance, -5000);

// تغيير عملة الورشة ما يغيّرش عملة المستندات القديمة
const S2 = { ...S, currency: 'USD' };
const after = treasuryLedger(S2, {
  payments: [{ id: 'p1', amount: 3000, currency: 'EGP', accountId: 'a1', method: 'cash' }],
  expenses: [{ id: 'e1', amount: 5000, currency: 'EGP', accountId: 'a1' }]
});
assert.equal(after.mixed, false, 'الحركتين بعملة واحدة → رصيد واحد');
assert.equal(after.accounts[0].currency, 'EGP', 'والعملة المعروضة هي عملة الحركات (جنيه) مش عملة الورشة');
assert.equal(after.accounts[0].balance, -2000);

console.log('\n✓ 9 اختبار ناجح (الخزنة بالعملات)\n');
