// تصفير الدفتر: أسماء المخازن بالعربي، والعدّاد بيتكتب في التخزين
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
let pass = 0;
const ok = (n, f) => { f(); pass++; console.log('  ✓ ' + n); };

ok('أسماء المخازن في شاشة التصفير بتيجي من نفس قايمة النسخة الاحتياطية', () => {
  assert.ok(/BACKUP_STORE_NAMES\[r\.store\] \|\| r\.store/.test(app), 'أسماء المخازن لسه إنجليزي');
  assert.ok(!/`<div class="sum"><span>\$\{esc\(r\.store\)\}<\/span>/.test(app), 'لسه بيطبع المفتاح الإنجليزي');
});

ok('عدّاد الفواتير بيتصفّر في التخزين كمان مش الذاكرة بس', () => {
  const at = app.indexOf("state.counters = { invoice: 0 };");
  assert.ok(at > 0, 'مفيش تصفير للعدّاد');
  const block = app.slice(at - 400, at + 600);
  assert.ok(/state\.counters = \{ invoice: 0 \};/.test(block), 'الذاكرة مش بتتصفّر');
  assert.ok(/db\.put\('settings', \{ key: 'counters', value: state\.counters \}\)/.test(block), 'التخزين مش بيتكتب — أول فاتورة هتطلع ٢');
});

console.log(`\n✓ ${pass} اختبار ناجح (تصفير الدفتر)`);
