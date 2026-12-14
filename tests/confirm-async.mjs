// كل استخدام لـconfirmSheet لازم يكون مستنّي (await)، والاستدعاء نفسه مايبقاش داخل دالة مش async.
// (الأخيرة دي JS بيرفضها وقت التحميل أصلًا: await جوه دالة مش async = SyntaxError، و node --check بيمسكها.)
import { readFileSync } from 'node:fs';
import assert from 'node:assert';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const appPath = fileURLToPath(new URL('../app.js', import.meta.url));
const src = readFileSync(appPath, 'utf8');
let n = 0;
const ok = (m) => { n += 1; console.log('✓ ' + m); };

const calls = [...src.matchAll(/confirmSheet\(/g)].length;
const awaited = [...src.matchAll(/await confirmSheet\(/g)].length;
assert.equal(calls, awaited + 1, `فيه ${calls - awaited - 1} استدعاء مش مستنّي — الشيت هيتقفل قبل ما نعرف الجواب`);
ok('كل استدعاء لـconfirmSheet مستنّي');

// الملف بيتحمّل كـmodule من غير أخطاء (await بره async بتفشل هنا)
execFileSync(process.execPath, ['--check', appPath], { stdio: 'pipe' });
ok('app.js بيتحمّل من غير أخطاء (await جوه async)');

console.log(`\n${n} اختبار ناجح (تأكيد مستنّي)`);
