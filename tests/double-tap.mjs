// الدبل تاب على أزرار الفلوس: الضغطة التانية وهي شغالة ما تعملش حاجة.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
let pass = 0;
const ok = (n, f) => { f(); pass++; console.log('  ✓ ' + n); };

ok('فيه لافّة للأزرار', () => {
  assert.ok(/function guardOnce\(btn\)/.test(app), 'مفيش guardOnce');
  assert.ok(/if \(btn\.dataset\.busy === '1'\) return;/.test(app), 'مفيش قفل أثناء الحفظ');
  assert.ok(/btn\.disabled = true;/.test(app), 'الزرار مش بيتقفل');
});

ok('قايمة أزرار الفلوس فيها الشيتات المهمة', () => {
  const m = app.match(/const MONEY_BUTTONS = \[([\s\S]*?)\];/);
  assert.ok(m, 'مفيش قايمة');
  for (const sel of ['#paySave', '#mvSave', '#addEx', '#pnSave', '#poSave', '#accIssueBtn', '#toInvoice']) {
    assert.ok(m[1].includes(sel), `${sel} مش محمي`);
  }
});

ok('الحماية بتتنادى بعد كل رسم', () => {
  assert.ok(/guardMoneyButtons\(\);/.test(app), 'مفيش نداء');
});

ok('زرار تسجيل الدفعة محمي وهو شيت', () => {
  assert.ok(/guardOnce\(sheet\.querySelector\('#paySave'\)\);/.test(app), 'زرار الدفعة مش محمي');
});

console.log(`\n✓ ${pass} اختبار ناجح (الدبل تاب)`);
