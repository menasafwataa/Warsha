// نسخة احتياطية من جهاز مفعّل ما تفتحش المدفوع على جهاز تاني.
// العيب اللي اتصلح: verified: true جاي جوه الملف، والتحقق من البصمة كان بيحصل عند فتح الصفحة بس.
import fs from 'node:fs';
import assert from 'node:assert/strict';

const src = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');
let pass = 0;
const ok = (n, f) => { f(); pass += 1; console.log('  ✓ ' + n); };

ok('فيه دالة إعادة تحقق واحدة بتقارن البصمة', () => {
  assert.ok(/async function recheckLicense\(\)/.test(src), 'مفيش recheckLicense');
  assert.ok(/verifyCode\(lic\.code, state\.fingerprint\)/.test(src), 'التحقق مش بيقارن بصمة الجهاز');
});

ok('الاسترجاع العادي بينده إعادة التحقق', () => {
  const i = src.indexOf('return { ok: true, summary: backupSummary(obj)');
  const before = src.slice(Math.max(0, i - 400), i);
  assert.ok(/await recheckLicense\(\)/.test(before), 'restorePayload مش بيعيد التحقق');
});

ok('الاسترجاع بالتأكيد (replaceBackupData) بينده إعادة التحقق', () => {
  const i = src.indexOf("toast(t('backup.restored'))");
  const before = src.slice(Math.max(0, i - 300), i);
  assert.ok(/await recheckLicense\(\)/.test(before), 'مسار الاسترجاع التاني مش بيعيد التحقق');
});

ok('الفتح بيستخدم نفس الدالة (مفيش تحقق مكرر)', () => {
  assert.ok(/try \{ await recheckLicense\(\); \} catch \(err\) \{ void err; \}/.test(src), 'الفتح مش بينده recheckLicense');
});

console.log(pass + ' اختبار عدّى');
