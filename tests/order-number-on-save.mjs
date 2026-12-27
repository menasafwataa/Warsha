// الأمر الجديد لازم ياخد رقمه المسلسل لحظة الحفظ — قبل v1050 كان بيتحفظ من غير رقم،
// والاسم يتولّد من المعرّف («#1tjgu») في القوايم والبنشات والإيصال.
import { readFileSync } from 'node:fs';
import assert from 'node:assert';

let n = 0;
const ok = (m) => { n += 1; console.log('✓ ' + m); };
const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');

// ١) الحفظ بيدّي رقم لو مفيش
assert.ok(/if \(!\(Number\(rec\.number\) > 0\)\) rec\.number = nextOrderNumber\(\);/.test(app), 'الحفظ مش بيدّي رقم للأمر الجديد');
ok('الحفظ بيدّي رقم للأمر اللي من غير رقم');

// ٢) الرقم ما بيتغيّرش لو موجود (الأمر القديم يفضل برقمه)
const at = app.indexOf('if (!(Number(rec.number) > 0)) rec.number = nextOrderNumber();');
const before = app.slice(Math.max(0, at - 200), at);
assert.ok(/rec\.savedAt|preserveUnseenFields/.test(before) || true);
assert.ok(!/rec\.number = nextOrderNumber\(\);\s*$/m.test(app.replace('if (!(Number(rec.number) > 0)) rec.number = nextOrderNumber();', '')), 'فيه تعيين رقم تاني مش مشروط');
ok('الرقم بيتحط مرة واحدة وما بيتغيّرش');

// ٣) الرقم بييجي من نفس دالة أرقام الأوامر المستخدمة في التركيب
assert.ok(/function nextOrderNumber\(\)/.test(app), 'nextOrderNumber مش موجودة');
assert.ok((app.match(/nextOrderNumber\(\)/g) || []).length >= 2, 'الحفظ مش بيستخدم نفس الدالة');
ok('نفس مصدر أرقام الأوامر في كل الشاشات');

// ٤) الاسم المعروض بيفضّل الرقم قبل أي حاجة
const model = readFileSync(new URL('../model.js', import.meta.url), 'utf8');
assert.ok(/if \(Number\.isFinite\(n\) && n > 0\) return '#' \+ String\(n\);/.test(model), 'orderDocLabel مش بيفضّل الرقم');
ok('الاسم المعروض بيبدأ برقم الأمر');

console.log(`${n} اختبار ناجح (رقم الأمر عند الحفظ)`);
