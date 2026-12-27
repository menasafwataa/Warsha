// الكارت كان مدفون في «العمليات الخطيرة». لازم يبان على شاشة الخزنة وعلى الرئيسية
// من أول ما البرنامج يفتح، ويختفي أول ما يتصلح، وما يتنفّذش تلقائي.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
let pass = 0;
const ok = (n, f) => { f(); pass += 1; console.log('  ✓ ' + n); };

const treasury = app.slice(app.indexOf('function viewTreasury()'), app.indexOf('function viewTreasury()') + 20000);
const home = app.slice(app.indexOf('function viewHome()'), app.indexOf('function viewHome()') + 4000);

ok('شاشة الخزنة بتعرض البانر بعدد ومبلغ', () => {
  assert.ok(/planCashMoveRepair\(\{ supplierMoves: state\.supplierMoves \|\| \[\], purchases: state\.purchases \|\| \[\] \}\)/.test(treasury), 'الخزنة مش بتحسب الناقص');
  assert.ok(/cashFix\.count \?/.test(treasury), 'البانر مش مشروط بالعدد');
  assert.ok(/cashfix\.banner/.test(treasury), 'مفيش نص بيقول الرقم');
  assert.ok(/id="cashFixTreasury"/.test(treasury), 'مفيش زرار تصحيح على الخزنة');
});

ok('الرئيسية بتنبّه عليه من أول ما البرنامج يفتح', () => {
  assert.ok(/(cashFixHome\.count \?|if \(cashFixHome\.count\))/.test(home), 'الرئيسية مش بتنبه');
  assert.ok(/#\/treasury/.test(home), 'الرابط مش بيوصل للخزنة');
});

ok('ما بيتنفّذش تلقائي — المستخدم بيدوس', () => {
  assert.ok(!/^\s*(await\s+)?runCashMoveRepair\(/m.test(app), 'فيه نداء تلقائي للتصحيح');
  const runner = app.slice(app.indexOf('async function runCashMoveRepair'), app.indexOf('async function runCashMoveRepair') + 1200);
  assert.ok(/confirmSheet\(/.test(runner), 'التصحيح من غير تأكيد');
});

ok('بعد التصحيح البانر يختفي (إعادة رسم من الخطة الجديدة)', () => {
  assert.ok(/if \(await runCashMoveRepair\(\{ button: cashFixBtn, out \}\)\) viewTreasury\(\);/.test(treasury), 'الخزنة مش بتترسم تاني');
  assert.ok(/if \(await runCashMoveRepair\(\{ button: cashFixDanger, out \}\)\) viewDanger\(\);/.test(app), 'شاشة العمليات مش بتترسم تاني');
});

console.log(`\n✓ ${pass} اختبار ناجح (ظهور تصحيح الخزنة)`);
