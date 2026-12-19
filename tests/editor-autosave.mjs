// مسودة أمر الشغل بتتحفظ لوحدها — إعادة تحميل الصفحة ماكانتش بترجع الكتابة
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
let pass = 0;
const ok = (n, f) => { f(); pass++; console.log('  ✓ ' + n); };

ok('فيه حفظ تلقائي كل ٥ ثواني مربوط بشاشة الأمر', () => {
  assert.ok(/function startEditorAutoSave\(/.test(app), 'مفيش حفظ تلقائي');
  assert.ok(/editorAutoTimer = setInterval\(tick, 5000\)/.test(app), 'الفترة مش ٥ ثواني');
  assert.ok(/startEditorAutoSave\(root, draft, syncFromDom, orderDraftKey, initial\)/.test(app), 'مش متنادى من شاشة الأمر');
});

ok('الحفظ التلقائي بيكتب في نفس مفتاح المسودة اللي الشاشة بتقرا منه', () => {
  assert.ok(/db\.put\('settings', \{ key: draftKey, value: structuredClone\(draft\) \}\)/.test(app), 'مش بيكتب المسودة');
  assert.ok(/state\.unfinishedOrders\[draftKey\] = structuredClone\(draft\)/.test(app), 'الذاكرة مش متحدّثة');
  assert.ok(/const savedDraft = state\.unfinishedOrders\?\.\[orderDraftKey\]/.test(app), 'الشاشة مش بتقرا المسودة المحفوظة');
});

ok('بيحفظ قبل إعادة التحميل وقفل التاب، وبيقف لما الشاشة تتغيّر', () => {
  assert.ok(/addEventListener\('beforeunload', flush\)/.test(app), 'مفيش حفظ قبل الخروج');
  assert.ok(/addEventListener\('visibilitychange', flush\)/.test(app), 'مفيش حفظ لما التاب يتقفل');
  assert.ok(/if \(!root\.isConnected\) \{ clearInterval\(editorAutoTimer\)/.test(app), 'المؤقت مش بيقف');
});

console.log(`\n✓ ${pass} اختبار ناجح (حفظ تلقائي للمسودة)`);
