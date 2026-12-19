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
const appV = Number((index.match(/app\.(?:bundle\.)?js\?v=(\d+)/) || [])[1]);
const idxV = Number((index.match(/const V = '(\d+)'/) || [])[1]);
const appVer = Number((app.match(/const APP_VERSION = 'v(\d+)/) || [])[1]);

ok('كل الأرقام موجودة', () => {
  assert.ok(cacheV && appV && idxV && appVer, `${cacheV}/${appV}/${idxV}/${appVer}`);
});

ok('sw.js و index.html و APP_VERSION على نفس النسخة', () => {
  assert.equal(cacheV, appVer, `sw ${cacheV} ≠ APP_VERSION ${appVer}`);
  assert.equal(idxV, appV, `V ${idxV} ≠ app.js?v ${appV}`);
});

ok('مفتاح الكاش بيتحرك مع كل نسخة', () => {
  // app.js?v بيترقّى مع CACHE: الفرق لازم يكون صفر
  assert.equal(appV, cacheV, `app.js?v ${appV} ≠ CACHE ${cacheV}`);
});

console.log(`\n✓ ${pass} اختبار ناجح (تزامن النسخة)`);
