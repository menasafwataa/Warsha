// العدّاد: أصغر حاجة ممكنة، ومفيش أي بيانات عن شغل الورشة، وما بيعطّلش الفتح.
import { readFileSync } from 'node:fs';
import assert from 'node:assert';

let n = 0;
const ok = (m) => { n += 1; console.log('✓ ' + m); };
const read = (f) => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const counter = read('counter.js');
const app = read('app.js');
const i18n = read('i18n.js');

// ١) مسار واحد بس للعدّاد، ومفيش مسارات تانية
const urls = [...counter.matchAll(/https?:\/\/[^'"\s`)]+/g)].map((m) => m[0]);
assert.equal(urls.length, 1, 'العدّاد فيه أكتر من رابط: ' + urls.join(', '));
assert.ok(urls[0].startsWith('https://'), 'العدّاد على http مش https');
ok('العدّاد بيروح على مسار واحد بس، وبـ https');

// ٢) اللي بيتبعت: id/v/o/f/l — مفيش اسم ولا تليفون ولا أي حاجة عن الشغل
const body = counter.slice(counter.indexOf('const body = {'), counter.indexOf('const body = {') + 400);
for (const key of ['id:', 'v:', 'o:', 'f:', 'l:']) assert.ok(body.includes(key), 'الحقل ' + key + ' مش في الطلب');
for (const bad of ['name', 'phone', 'workshop', 'customer', 'total', 'amount', 'invoice'])
  assert.ok(!body.includes(bad + ':'), 'الطلب فيه بيانات شغل: ' + bad);
ok('الطلب فيه معرّف الجهاز والنسخة والتواريخ والعدد بس — مفيش أي بيانات ورشة');

// ٣) أوفلاين: بيسكت قبل أي محاولة
assert.ok(/navigator\.onLine === false\) return \{ ok: false, reason: 'offline' \}/.test(counter), 'العدّاد بيحاول يبعت وهو أوفلاين');
ok('مفيش نت = مفيش محاولة إرسال');

// ٤) الفتح ما بيستناش الإرسال: العدّاد بيتنده جوه afterPaint، ومفيش await عليه
const ap = app.indexOf('afterPaint(()=>{');
assert.ok(ap > 0 && app.slice(ap, ap + 600).includes('counterBootPing'), 'العدّاد بيتنده بره afterPaint');
assert.ok(!/await\s+counterBootPing/.test(app), 'الفتح مستني الإرسال');
assert.ok(/setTimeout\(fire, delayMs\)/.test(counter), 'الإرسال مش متأخر عن الفتحة');
ok('الفتح ما بيستناش الإرسال خالص');

// ٥) الفشل مش بيطلع رسالة للمستخدم
assert.ok(!/toast\([^)]*counter/i.test(app), 'العدّاد بيطلع توست');
ok('فشل العدّاد بيسكت (مفيش رسالة للمستخدم)');

// ٦) شاشة الأجهزة والخصوصية موجودين، والأجهزة لصاحب الورشة بس
assert.ok(/\[\/\^\\\/settings\\\/devices\$\/, \(\) => viewDevices\(\)\]/.test(app), 'شاشة الأجهزة مش متسجلة');
assert.ok(/\[\/\^\\\/privacy\$\/, \(\) => viewPrivacy\(\)\]/.test(app), 'شاشة الخصوصية مش متسجلة');
const access = read('access.js');
const accLine = access.slice(access.indexOf('acc: ['), access.indexOf('tech: ['));
assert.ok(!accLine.includes('/settings/devices'), 'شاشة الأجهزة مفتوحة للمحاسب');
ok('الأجهزة لصاحب الورشة بس، والخصوصية للكل');

// ٧) النصوص موجودة بالعربي والإنجليزي
for (const k of ['dev.title', 'dev.whatBody', 'privacy.counter.b', 'setup.wsNeedPhone']) {
  const hits = [...i18n.matchAll(new RegExp(`'${k.replace('.', '\\.')}':`, 'g'))].length;
  assert.equal(hits, 2, 'المفتاح ' + k + ' مش في اللغتين');
}
ok('كل نصوص الشاشات في اللغتين');

// ٨) أول فتح: الاسم والتليفون إلزاميين والزرار مقفول
assert.ok(/function workshopIdentityOk/.test(app) && /function workshopPhoneOk/.test(app), 'التحقق من هوية الورشة مش موجود');
// الاسم والتليفون واللوكيشن كلهم إلزاميين في شاشة الاستقبال
assert.ok(/save\.disabled = !\(okName && okPhone && okLoc\)/.test(app), 'الزرار مش مقفول قبل ما الاسم والتليفون واللوكيشن يبقوا صح');
assert.ok(/if \(!workshopIdentityOk\(state\.settings\) && canAccess\(session\.role, '\/setup\/workshop'\)\) return '#\/setup\/workshop'/.test(app), 'أول فتح مش بيروح على شاشة الورشة');
ok('أول فتح بيطلب الاسم والتليفون، والزرار ما يتفعّلش غير لما يبقوا صح');

console.log(`\n${n} اختبار ناجح (العدّاد وهوية الورشة)`);
