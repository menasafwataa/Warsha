// فاتورة من غير بنود ما تكسرش الشاشة (Cannot read properties of undefined (reading 'map')).
import fs from 'node:fs';
import assert from 'node:assert/strict';

const app = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');
let pass = 0;
const ok = (n, f) => { f(); pass += 1; console.log('  ✓ ' + n); };

ok('بنود الفاتورة محمية', () => {
  assert.equal(/[^)]inv\.lines\.map\(/.test(app), false, 'لسه فيه inv.lines.map من غير حماية');
  assert.ok(/\(inv\.lines \|\| \[\]\)\.map\(/.test(app), 'مفيش حماية للبنود');
});

ok('الإضافات محمية كمان', () => {
  assert.ok(/\(inv\.extras \|\| \[\]\)\.map\(/.test(app), 'الإضافات مش محمية');
});


ok('فاتورة من غير كائن عميل ما تكسرش الشاشة', () => {
  assert.equal(/inv\.customer\.name/.test(app), false, 'لسه فيه inv.customer.name من غير حماية');
  assert.ok(/\(inv\.customer \|\| \{\}\)\.name/.test(app), 'مفيش حماية لكائن العميل');
});

ok('قايمة الفواتير بعملة كل مستند', () => {
  assert.ok(/egpIn\(i, i\.total\)/.test(app), 'القايمة لسه بعملة الورشة');
});

console.log(`\n✓ ${pass} اختبار ناجح (فاتورة من غير بنود)`);
