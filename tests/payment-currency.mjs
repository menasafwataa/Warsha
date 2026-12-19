// الدفعة بتاخد عملة الفاتورة اللي بتتحصل عليها. قبل كده كانت بتاخد عملة الإعدادات
// (الجنيه)، فدفعة ٥٠ على فاتورة ٢٠٠ دولار كانت: الفاتورة مدفوع ٥٠، الخزنة +٥٠ جنيه،
// وكشف العميل بالدولار مدفوع صفر. نفس الدفعة بثلاث أرقام مختلفة.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { accountForMethodCurrency } from '../treasury.js';

const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
let pass = 0;
const ok = (n, f) => { f(); pass += 1; console.log('  ✓ ' + n); };

const at = app.indexOf('async function saveCollection');
const block = app.slice(at, at + 2600);

ok('عملة الدفعة من الفاتورة، مش من عملة الإعدادات', () => {
  assert.ok(/const docCurrency = String\(currency \|\| \(invoice && invoice\.currency\) \|\| baseCurrency\)/.test(block), 'العملة مش من الفاتورة');
  assert.ok(/rec\.currency = docCurrency;/.test(block), 'المستند مش ماخد العملة');
});

ok('عملة مختلفة عن الفاتورة من غير سعر صرف = رفض صريح', () => {
  assert.ok(/if \(invoice && invoice\.currency && String\(currency \|\| ''\) && String\(currency\) !== String\(invoice\.currency\) && !\(Number\(fxRate\) > 0\)\)/.test(block), 'مفيش بوابة سعر الصرف');
  assert.ok(/return \{ ok: false, error: t\('cur\.noRate'\) \}/.test(block), 'مفيش رسالة رفض');
});

ok('الخزنة بتاخد حساب نفس العملة', () => {
  assert.ok(/accountId: accountForMethodCurrency\(state\.settings, method, docCurrency\)/.test(block), 'الحساب مش بعملة المستند');
});

const S = {
  currency: 'EGP',
  treasury: {
    accounts: [
      { id: 'cash-egp', name: 'خزنة الجنيه', kind: 'cash', opening: 0, currency: 'EGP' },
      { id: 'cash-usd', name: 'خزنة الدولار', kind: 'cash', opening: 0, currency: 'USD' },
      { id: 'bank-egp', name: 'بنك الجنيه', kind: 'bank', opening: 0, currency: 'EGP' }
    ],
    defaultAccountId: 'cash-egp'
  }
};

ok('دفعة نقدية بالدولار تروح خزنة الدولار', () => {
  assert.equal(accountForMethodCurrency(S, 'cash', 'USD'), 'cash-usd');
  assert.equal(accountForMethodCurrency(S, 'نقدي', 'USD'), 'cash-usd');
});

ok('دفعة بالجنيه تفضل على خزنة الجنيه', () => {
  assert.equal(accountForMethodCurrency(S, 'cash', 'EGP'), 'cash-egp');
  assert.equal(accountForMethodCurrency(S, 'instapay', 'EGP'), 'bank-egp');
});

ok('عملة مالهاش حساب = يرجع لحساب الطريقة بدل ما يضيع', () => {
  assert.equal(accountForMethodCurrency(S, 'cash', 'SAR'), 'cash-egp');
});

console.log(`\n✓ ${pass} اختبار ناجح (عملة الدفعة)`);
