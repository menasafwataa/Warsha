// الملصق: النص المطبوع تحت الباركود = محتوى الباركود، والكود مقروء (رقم الأمر + رقم الوحدة).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { unitCode, orderLabels, barcodeSvg, orderNumber } from '../labels.js';

let pass = 0;
const ok = (n, f) => { f(); pass++; console.log('  ✓ ' + n); };

ok('رقم الأمر من المستند لو موجود', () => {
  assert.equal(orderNumber({ id: 'o-abc123', number: 12 }), '12');
  assert.equal(orderNumber({ id: 'o-mxtwoalo-fry9d' }), 'fry9d');
});

ok('كود الوحدة = رقم الأمر + رقم الوحدة', () => {
  assert.equal(unitCode({ id: 'o-x', number: 12 }, 0), '12-01');
  assert.equal(unitCode({ id: 'o-x', number: 12 }, 4), '12-05');
});

ok('النص المطبوع تحت الباركود هو نفسه محتوى الباركود', () => {
  const labels = orderLabels({ id: 'o-x', number: 12, date: '2026-12-19', units: [{ name: 'شباك', widthCm: 100, heightCm: 100, count: 2 }] }, {});
  assert.equal(labels.length, 2);
  assert.equal(labels[0].code, '12-01');
  assert.equal(labels[0].codeLabel, labels[0].code);
  const bc = barcodeSvg(labels[0].code, { label: labels[0].codeLabel });
  assert.ok(bc.svg.includes(`>${labels[0].code}<`), 'النص تحت الباركود مش هو الكود');
});

ok('الشاشة بتطبع codeLabel مش كود مختصر', () => {
  const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  assert.ok(/label: l\.codeLabel \|\| l\.code/.test(app), 'لسه بيطبع كود مختصر');
});

console.log(`\n✓ ${pass} اختبار ناجح (كود الملصق)`);
