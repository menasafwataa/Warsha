// مفتاح كسر الكاش لازم يترقّى مع النسخة: sw CACHE و app.js?v و APP_VERSION كلهم نفس الرقم.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
const index = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
let pass = 0;
const ok = (n, f) => { f(); pass++; console.log('  ✓ ' + n); };

const cacheV = Number((sw.match(/const CACHE = 'sanaie-v(\d+)'/) || [])[1]);
// الحزمة هي اللي بتتحمّل دلوقتي؛ ولو رجعنا للموديولات لازم يبقوا نفس الرقم
// الحزمة بتاخد رقمها من نفس المتغير V — مفيش رقم نسخة تاني في الـHTML
const staleKey = /app\.bundle\.js\?v=\d+/.test(index);
const idxV = Number((index.match(/const V = '(\d+)'/) || [])[1]);
const appVer = Number((app.match(/const APP_VERSION = 'v(\d+)/) || [])[1]);

ok('كل الأرقام موجودة', () => {
  assert.ok(cacheV && idxV && appVer, `${cacheV}/${idxV}/${appVer}`);
});

ok('sw.js و index.html و APP_VERSION على نفس النسخة', () => {
  assert.equal(cacheV, appVer, `sw ${cacheV} ≠ APP_VERSION ${appVer}`);
  assert.equal(idxV, cacheV, `V ${idxV} ≠ CACHE ${cacheV}`);
});

ok('مفيش رقم نسخة تاني مكتوب بالإيد في الصفحة', () => {
  assert.equal(staleKey, false, 'فيه app.bundle.js?v=NNN ثابت في index.html');
  assert.ok(/app\.bundle(\.[0-9a-f]{8})?\.js\?v=' \+ V/.test(index), 'الحزمة مش بتاخد رقمها من V');
});

console.log(`\n✓ ${pass} اختبار ناجح (تزامن النسخة)`);
