// بعد ما الحفظ ينجح، البرنامج ما يسألش «فيه كلام لسه ما اتحفظش» — الكلام اتحفظ.
import { readFileSync } from 'node:fs';
import assert from 'node:assert';

const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
let n = 0;
const ok = (m) => { n += 1; console.log('✓ ' + m); };
const bodyOf = (fn) => {
  const i = app.indexOf('function ' + fn + '(');
  assert.ok(i > 0, 'مفيش ' + fn);
  return app.slice(i, app.indexOf('\n}\n', i));
};

// ١) الحفظ اللي بيمشي لشاشة تانية بيعمل permitLeaving قبل ما يغيّر الشاشة
for (const fn of ['viewWorkerNew', 'viewSupplierNew', 'viewPurchaseNew']) {
  const b = bodyOf(fn);
  const leave = b.indexOf('permitLeaving()');
  const go = b.indexOf('location.hash =');
  assert.ok(go > 0, fn + ': مفيش انتقال بعد الحفظ');
  assert.ok(leave > 0, fn + ': الحفظ بيمشي من غير permitLeaving — البرنامج هيسأل «فيه كلام ما اتحفظش» بعد الحفظ');
  assert.ok(leave < go, fn + ': permitLeaving بعد الانتقال — مش هيمنع السؤال');
  ok(fn + ': اتحفظ → مفيش سؤال «كلام ما اتحفظش»');
}

// ٢) اللي بيسيب الشاشة من غير حفظ لسه بيتسأل (الحماية مكانها)
const guard = app.slice(app.indexOf('function askBeforeNavigation'), app.indexOf('function route('));
assert.ok(/fيه كلام لسه ما اتحفظش|departureCopy\.title/.test(guard), 'حماية الكتابة الضايعة اتشالت');
assert.ok(/unsavedLeave/.test(guard) && /unsavedStay/.test(guard), 'الحماية بقت من غير اختيار');
ok('الحماية من الكتابة الضايعة لسه شغالة للي بيسيب من غير حفظ');

// ٣) السؤال نفسه في التطبيق مش في المتصفح
assert.ok(/document\.createElement\('dialog'\)/.test(guard), 'سؤال الحماية مش شيت في التطبيق');
ok('سؤال الحماية شيت في التطبيق (مش dialog بتاع المتصفح)');

console.log(`\n${n} اختبار ناجح (الحفظ مش بيسأل)`);
