// مربع الاسترجاع يفتح أي ملف، والفحص على المحتوى مش على الاسم.
// ملف النسخة كان بينزل من غير امتداد فالمربع كان بيخفيه (accept).
import fs from 'node:fs';
import assert from 'node:assert/strict';

const app = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');
let pass = 0;
const ok = (n, f) => { f(); pass += 1; console.log('  ✓ ' + n); };

ok('مربع الاسترجاع من غير فلتر امتداد', () => {
  assert.ok(/<input type="file" id="restoreFile" style="display:none">/.test(app), 'لسه فيه accept على restoreFile');
  assert.ok(/<input type="file" id="setupRestore" style="display:none">/.test(app), 'لسه فيه accept على setupRestore');
});

ok('الاسترجاع بيفحص المحتوى', () => {
  assert.ok(/const obj = JSON\.parse\(new TextDecoder\(\)\.decode\(raw\)\);/.test(app), 'مفيش فحص محتوى');
  assert.ok(/if\(isEncryptedBackup\(raw\)\)/.test(app), 'النسخة المشفّرة مش بتتعرف من محتواها');
});

console.log(`\n✓ ${pass} اختبار ناجح (الاسترجاع بياخد أي ملف)`);
