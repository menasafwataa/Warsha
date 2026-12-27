// ورشة جديدة ما تتبعتش للإعدادات في نص أول أمر: القطاع بيتختار جوه الخطوة ١،
// والاختيار بيتحفظ كاختيار الورشة، و«التالي» بيأكد الظاهر بدل ما يطير للإعدادات.
import { readFileSync } from 'node:fs';
import assert from 'node:assert';

let n = 0;
const ok = (m) => { n += 1; console.log('✓ ' + m); };
const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');

// ١) القايمة موجودة جوه كارت الخطوات، ومصدرها قطاعات الورشة لنوع الوحدة
assert.ok(/id="stepChainPick"/.test(app), 'مفيش اختيار قطاع جوه الخطوة');
assert.ok(/deductionTypeLabels\[u\.system\]/.test(app), 'الاختيار مش مربوط بنوع الوحدة');
assert.ok(/settingsForMaterial\(state\.settings \|\| \{\}, draft\.material/.test(app), 'الاختيار مش بيقرا قطاعات الورشة');
ok('قايمة القطاع جوه الخطوة ١، ومن نفس إعدادات الورشة');

// ٢) فيه اختيار افتراضي معقول (اختيار الورشة المحفوظ، وإلا أول قطاع بيشتغل للنوع)
assert.ok(/const cur = u\.profileSystem \|\| saved \|\| cands\[0\]\[0\];/.test(app), 'مفيش اختيار افتراضي');
ok('الافتراضي: قطاع الوحدة، وإلا اختيار الورشة، وإلا أول قطاع للنوع');

// ٣) الاختيار بيتحفظ للورشة (نفس اللي شاشة الإعدادات بتعمله) وبيسجّل التأكيد
assert.ok(/next\.defaultProfileSystemByType = \{ \.\.\.\(next\.defaultProfileSystemByType \|\| \{\}\), \[type\]: key \}/.test(app), 'الاختيار مش بيتحفظ للورشة');
assert.ok(/next\.profileChoicesConfirmed = true;/.test(app), 'التأكيد مش بيتسجل');
assert.ok(/await db\.saveSettings\(next\)/.test(app), 'الاختيار مش بيتحفظ على الجهاز');
ok('الاختيار بيتحفظ ويأكد السلاسل');

// ٤) «التالي» بيأكد الظاهر بدل ما ينقل للإعدادات
assert.ok(/chainPick \? t\('steps\.next'\) : t\('steps\.goSetup'\)/.test(app), 'الزرار لسه بيقول «روح أكّد سلاسل الورشة»');
assert.ok(/if \(chainSel && chainPick\) \{ chainSel\.dispatchEvent\(new Event\('change'/.test(app), 'التالي لسه بيطير للإعدادات');
ok('«التالي» بيأكد الاختيار الظاهر، ومفيش خروج من الشاشة');

// ٥) لو مفيش قطاع بيشتغل للنوع خالص، يفضل الطريق القديم (الإعدادات) — مش يفضل ميت
assert.ok(/location\.hash = '#\/settings\/profile-setup'; return;/.test(app), 'مفيش طريق احتياطي للإعدادات');
ok('طريق الإعدادات باقي كاحتياطي');

console.log(`${n} اختبار ناجح (اختيار القطاع جوه الخطوة)`);
