// استيراد CSV: تليفون مش رقم يترفض برسالة فيها رقم السطر، والأرصدة تبان قبل الاستيراد.
import assert from 'node:assert/strict';
import { parseCSV, previewImport, importCustomers, phoneLooksReal } from '../importing.js';

let pass = 0;
const ok = (n, f) => { f(); pass += 1; console.log('  ✓ ' + n); };

const csv = (rows) => rows.map((r) => r.join(',')).join('\n');

ok('تليفون مش رقم بيترفض برسالة فيها رقم السطر', () => {
  const text = csv([['الاسم', 'التليفون'], ['أحمد', '01000000000'], ['بدر', 'abc']]);
  const res = importCustomers(previewImport(text), []);
  assert.equal(res.added.length, 1, 'الصف الغلط دخل');
  assert.equal(res.added[0].name, 'أحمد');
  assert.ok(res.errors.some((e) => /سطر 3/.test(e) && /مش رقم/.test(e)), 'الرسالة مش واضحة: ' + res.errors.join(' | '));
});

ok('أرقام ومسافات و+ بتتقبل', () => {
  assert.equal(phoneLooksReal('01000000000'), true);
  assert.equal(phoneLooksReal('+20 100 000 0000'), true);
  assert.equal(phoneLooksReal('0100-000-0000'), true);
  assert.equal(phoneLooksReal('abc'), false);
  assert.equal(phoneLooksReal('01000000000abc'), false);
  assert.equal(phoneLooksReal('12'), false);
});

ok('عميل من غير تليفون بيفضل مقبول', () => {
  const res = importCustomers(previewImport(csv([['الاسم', 'التليفون'], ['سامي', '']])), []);
  assert.equal(res.added.length, 1);
});

ok('المعاينة بتقول الأرصدة قبل الاستيراد', () => {
  const text = csv([['الاسم', 'التليفون', 'الرصيد'], ['أحمد', '01000000000', '1500'], ['بدر', '01111111111', '0']]);
  const p = previewImport(text);
  assert.equal(p.hasBalanceColumn, true);
  assert.equal(p.balanceRows, 1);
  assert.equal(p.balanceTotal, 1500);
});

ok('من غير عمود رصيد المعاينة بتقول كده', () => {
  const p = previewImport(csv([['الاسم'], ['أحمد']]));
  assert.equal(p.hasBalanceColumn, false);
});

console.log(`\n✓ ${pass} اختبار ناجح (استيراد CSV)`);
