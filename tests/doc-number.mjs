// رقم المستند المتسلسل: مش بيتكرر بين تابين، ولو الرقم مأخوذ بياخد اللي بعده.
import assert from 'node:assert/strict';
import { uniqueDocNumber, nextInvoiceNumber } from '../invoice.js';

let pass = 0;
const ok = (n, f) => { f(); pass++; console.log('  ✓ ' + n); };

ok('تابين شافوا نفس العدّاد: التاني بياخد رقم جديد', () => {
  const stored = [{ number: 1 }, { number: 2 }];
  // التابين الاتنين شايفين العدّاد = 1 (قديم)
  assert.equal(nextInvoiceNumber([{ number: 1 }], 1), 2, 'الأساس القديم بيرجع ٢');
  assert.equal(uniqueDocNumber(stored, 1), 3, 'لازم ياخد ٣ مش ٢');
});

ok('العدّاد فاضل: بياخد الأعلى + ١', () => {
  assert.equal(uniqueDocNumber([], 0), 1);
  assert.equal(uniqueDocNumber([{ number: 4 }], 0), 5);
  assert.equal(uniqueDocNumber([{ number: 4 }], 9), 10);
});

ok('فواتير قديمة من غير رقم مايتحسبوش صفر', () => {
  assert.equal(uniqueDocNumber([{ number: 1 }, { id: 'x' }, { number: null }], 1), 2);
});

ok('أرقام نصية بتتحسب', () => {
  assert.equal(uniqueDocNumber([{ number: '7' }], 0), 8);
});

console.log(`\n✓ ${pass} اختبار ناجح (أرقام المستندات)`);
