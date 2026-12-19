// على الورق: مفيش أزرار ولا فلاتر ولا اختيارات — في كل الشاشات، مش شاشة شاشة.
import fs from 'node:fs';
import assert from 'node:assert/strict';

const css = fs.readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
let pass = 0;
const ok = (n, f) => { f(); pass += 1; console.log('  ✓ ' + n); };
const printBlock = css.slice(css.indexOf('@media print'), css.indexOf('@media print') + 2000);

ok('قاعدة الطباعة بتخفي أي حاجة تفاعلية', () => {
  assert.ok(/button, \.btn, a\.btn/.test(printBlock), 'الأزرار لسه بتتطبع');
  assert.ok(/select/.test(printBlock), 'الاختيارات لسه بتتطبع');
  assert.ok(/input\[type="search"\]/.test(printBlock), 'خانة البحث لسه بتتطبع');
  assert.ok(/\.chips/.test(printBlock), 'الشرائح لسه بتتطبع');
});

ok('الترويسة والتابات والتنبيهات مخفية زي الأول', () => {
  assert.ok(/#topbar, #tabs, \.no-print, #toast/.test(printBlock), 'قاعدة الإخفاء القديمة اتغيرت');
});

ok('الأزرار اللي عليها .no-print مش بتتأثر بالعكس', () => {
  assert.equal(/\.no-print[^}]*display:\s*block/.test(printBlock), false, 'فيه قاعدة بتظهر .no-print');
});

console.log(`\n✓ ${pass} اختبار ناجح (الطباعة من غير أزرار)`);
