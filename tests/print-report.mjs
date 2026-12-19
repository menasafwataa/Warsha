// طباعة التقارير: ترويسة موحدة، والأزرار والفلاتر بتختفي من الورق.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const css = readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
let pass = 0;
const ok = (n, f) => { f(); pass++; console.log('  ✓ ' + n); };

ok('فيه دالة طباعة واحدة', () => {
  assert.ok(/function printReport\(root, opts = \{\}\)/.test(app), 'مفيش printReport');
  assert.ok(/data-print-head/.test(app), 'مفيش ترويسة');
  assert.ok(/brandHeader\(state\.settings/.test(app), 'الترويسة مش من بيانات الورشة');
  assert.ok(/arDate\(todayISO\(\)\)/.test(app), 'مفيش تاريخ طباعة');
});

ok('كل شاشات التقارير بتستخدمها بدل window.print', () => {
  const direct = (app.match(/onclick\s*=\s*\(\)\s*=>\s*window\.print\(\)/g) || []).length;
  assert.equal(direct, 0, `لسه فيه ${direct} زرار بيطبع الصفحة زي ما هي`);
  const wired = (app.match(/printReport\(view\(\)\)/g) || []).length;
  assert.ok(wired >= 14, `مربوط ${wired} شاشة بس`);
});

ok('الأزرار والفلاتر بتاخد no-print وقت الطباعة', () => {
  assert.ok(/querySelectorAll\('button, input, select, textarea, \.btn, \.chips, \.tabs, \.tab, nav'\)/.test(app), 'مفيش إخفاء');
  assert.ok(/@media print[\s\S]{0,200}\.no-print/.test(css), 'CSS مش بيخفي no-print');
});

ok('الشاشة بترجع زي ما كانت بعد الطباعة', () => {
  assert.ok(/afterprint/.test(app), 'مفيش تنظيف بعد الطباعة');
  assert.ok(/el\.classList\.remove\('no-print'\)/.test(app), 'الكلاسات مش بتتشال');
});

console.log(`\n✓ ${pass} اختبار ناجح (طباعة التقارير)`);
