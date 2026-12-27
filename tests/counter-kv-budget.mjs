// حد KV المجاني على Cloudflare: 1,000 كتابة في اليوم. العدّاد كان بيبعت مع كل فتحة،
// فكل فتحة = كتابة. القاعدة: أقصى إرسال كل 6 ساعات لكل جهاز، وصفر من التشغيل التجريبي.
import { readFileSync } from 'node:fs';
import assert from 'node:assert';
import { counterShouldSend, counterTestRun } from '../counter.js';

let n = 0;
const ok = (m) => { n += 1; console.log('✓ ' + m); };
const SIX_H = 6 * 60 * 60 * 1000;

// ١) تشغيل تجريبي = مفيش إرسال
assert.equal(counterShouldSend({}, Date.now(), true).send, false);
ok('التشغيل التجريبي ما بيبعتش للعدّاد');

// ٢) جهاز بعت حالًا: مفيش إرسال تاني قبل 6 ساعات
const now = Date.parse('2026-12-27T02:00:00Z');
assert.equal(counterShouldSend({ sentAt: new Date(now - 1000).toISOString() }, now).send, false);
assert.equal(counterShouldSend({ sentAt: new Date(now - SIX_H + 60000).toISOString() }, now).send, false);
ok('مفيش إرسال تاني قبل 6 ساعات');

// ٣) عدّى 6 ساعات: يبعت
assert.equal(counterShouldSend({ sentAt: new Date(now - SIX_H - 1000).toISOString() }, now).send, true);
ok('بعد 6 ساعات بيبعت');

// ٤) أول فتحة على الجهاز: يبعت
assert.equal(counterShouldSend({}, now).send, true);
ok('أول فتحة على الجهاز بتبعت');

// ٥) الفشل المتكرر: هدوء أسبوع زي الأول
assert.equal(counterShouldSend({ fails: 3, lastFailAt: new Date(now - 60 * 60 * 1000).toISOString() }, now).send, false);
ok('3 فشل ورا بعض = هدوء أسبوع');

// ٦) السقف المتوقع: 4 إرسالات في اليوم لكل جهاز
const perDay = Math.ceil(24 * 3600 * 1000 / SIX_H);
assert.equal(perDay, 4);
ok(`السقف ${perDay} كتابة/جهاز/يوم بدل كتابة مع كل فتحة`);

// ٧) الحماية موجودة في الكود الفعلي
const counter = readFileSync(new URL('../counter.js', import.meta.url), 'utf8');
assert.ok(/SEND_GAP_MS = 6 \* 60 \* 60 \* 1000/.test(counter), 'مفيش فاصل 6 ساعات');
assert.ok(/counterShouldSend\(rec, Date\.now\(\), counterTestRun\(\)\)/.test(counter), 'الفتح مش بيستخدم قرار الإرسال');
const intake = readFileSync(new URL('../intake.js', import.meta.url), 'utf8');
assert.ok(/if \(counterTestRun\(\)\) return \{ ok: false, reason: 'test-run' \}/.test(intake), 'الفورم الحقيقي مفتوح للتشغيل التجريبي');
ok('العدّاد والفورم بيحترموا التشغيل التجريبي');

console.log(`${n} اختبار ناجح (ميزانية KV)`);
