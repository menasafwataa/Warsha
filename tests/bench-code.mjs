// الملصق اللي البرنامج بيطبعه لازم يكون هو نفسه اللي البنش بيقبله.
// العيب: الملصق بيطبع 1-01 (رقم الأمر)، والبنش كان بيدوّر بمعرّف القاعدة (demo-o1).
import assert from 'node:assert/strict';
import { unitCode, unitLabel } from '../labels.js';
import { unitCodeOf, parseScan } from '../bench.js';

let pass = 0;
const ok = (n, f) => { f(); pass++; console.log('  ✓ ' + n); };

const order = { id: 'demo-o1', number: 1, date: '2026-12-23' };

ok('الملصق والبنش بيطلّعوا نفس الكود', () => {
  const printed = unitCode(order, 0);
  assert.equal(printed, '1-01');
  assert.equal(unitCodeOf(order, 0), printed);
});

ok('كود الملصق بيتقبل في البنش', () => {
  const printed = unitLabel(order, { name: 'وحدة ١', wCm: 200, hCm: 120 }, 0, {}).code;
  const r = parseScan(printed, [order]);
  assert.equal(r.ok, true, 'الكود المطبوع اترفض: ' + printed);
  assert.equal(r.orderId, 'demo-o1');
});

ok('الوحدة التانية كمان', () => {
  const printed = unitCode(order, 1);
  const r = parseScan(printed, [order]);
  assert.equal(r.ok, true);
  assert.equal(r.unit, 2);
});

ok('كود أمر مش موجود يترفض', () => {
  assert.equal(parseScan('9-01', [order]).ok, false);
});

console.log(`\n✓ ${pass} اختبار ناجح (كود البنش)`);
