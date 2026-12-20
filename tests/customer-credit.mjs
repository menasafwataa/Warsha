// حد الائتمان: كان بيتشال في السكوت لما طريقة الاتفاق «كاش» — الخانة ظاهرة
// وقابلة للكتابة وبعد الحفظ creditLimit = null ورسالة «اتحفظت».
// واسم عميل مكرر: تحذير بس، مش منع.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { validateCustomer } from '../model.js';

let pass = 0;
const ok = (n, f) => { f(); pass += 1; console.log('  ✓ ' + n); };
const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');

ok('حد الائتمان بيتحفظ في وضع الكاش', () => {
  const r = validateCustomer({ name: 'أحمد', terms: 'cash', creditLimit: '500' });
  assert.equal(r.ok, true);
  assert.equal(r.value.creditLimit, 500);
});

ok('وبيتحفظ في الآجل برضه', () => {
  assert.equal(validateCustomer({ name: 'أحمد', terms: 'credit', creditLimit: '1500' }).value.creditLimit, 1500);
});

ok('حد مش رقم بيترفض برسالة (في الوضعين)', () => {
  assert.equal(validateCustomer({ name: 'أحمد', terms: 'cash', creditLimit: 'abc' }).ok, false);
  assert.equal(validateCustomer({ name: 'أحمد', terms: 'credit', creditLimit: 'abc' }).ok, false);
});

ok('من غير حد = null مش صفر', () => {
  assert.equal(validateCustomer({ name: 'أحمد', terms: 'cash', creditLimit: '' }).value.creditLimit, null);
});

ok('الشاشة بتقول إن الحد مش بيتحسب في الكاش', () => {
  assert.ok(/creditCashNote/.test(app), 'مفيش ملاحظة على الخانة');
  assert.ok(/cust\.creditCashNote/.test(app), 'الملاحظة مش من القاموس');
});

ok('اسم مكرر: تحذير قبل الحفظ مش منع', () => {
  assert.ok(/cust\.dupNameAsk/.test(app), 'مفيش تحذير');
  assert.ok(/if \(!await confirmSheet\(t\('cust\.dupNameAsk'/.test(app), 'التحذير مش قبل الحفظ');
});

console.log(`\n✓ ${pass} اختبار ناجح (حد الائتمان والاسم المكرر)`);
