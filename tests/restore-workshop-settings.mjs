// الاسترجاع على جهاز جديد لازم يجيب إعدادات الورشة نفسها — مش يخلطها بإعدادات الجهاز الفاضي.
import { readFileSync } from 'node:fs';
import assert from 'node:assert';

const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
let n = 0;
const ok = (m) => { n += 1; console.log('✓ ' + m); };

const start = app.indexOf('async function restorePayload(');
assert.ok(start > 0);
const body = app.slice(start, app.indexOf('\nasync function encryptedBackupSheet', start));

// ١) مفيش خلط بين إعدادات الجهاز الحالي والملف
assert.ok(!/if \(obj\.settings\) \{/.test(body), 'لسه بيدمج إعدادات الملف من غير شرط');
const spreads = body.match(/\{ \.\.\.state\.settings, \.\.\.fileSettings \}/g) || [];
// v736: دمجين بقوا مقصودين — واحد وقت الاسترجاع وواحد بعد loadAll (صفوف الإعدادات الحساسة مش في النسخة)
assert.ok(spreads.length <= 2, 'الدمج متكرر في أكتر من مكان');
assert.ok(body.indexOf('Array.isArray(obj.settings)') < body.indexOf('{ ...state.settings, ...fileSettings }'),
  'الدمج بيحصل قبل التأكد إن الملف فيه إعدادات فعلية');
ok('الاسترجاع مش بيخلط إعدادات الجهاز الحالي مع الملف من غير شرط');

// ٢) بيقرا الورشة من المخزن بعد الاسترجاع وياخد إعداداتها
assert.ok(/const restoredWs = await db\.getAll\('workshops'\)/.test(body), 'مش بيقرا الورشة المسترجعة');
// v734: إعدادات الملف هي الأصل — مستند الورشة ممكن يكون قديم (سعر المتر القديم)
// v738: اللقطة بتحفظ الإعدادات كصفوف (settings/main) مش ككائن — لازم تتقرا من الصف
assert.ok(/Array\.isArray\(obj\.settings\)/.test(body) && /r\.key === 'main'/.test(body), 'مش بيقرا إعدادات الملف من صف main');
assert.ok(/fromRows\(obj\.settings\)/.test(body), 'مش بيستخدم صفوف اللقطة نفسها');
assert.ok(/state\.settings = fileSettings \? \{ \.\.\.\(keep\.settings \|\| \{\}\), \.\.\.fileSettings \}/.test(body), 'إعدادات الملف مش بتغلب إعدادات المستند');
assert.ok(/keep\.settings = state\.settings; await db\.put\('workshops', keep\);/.test(body), 'مستند الورشة مش بيتزامن مع الإعدادات المسترجعة');
assert.ok(/state\.settings = \{ \.\.\.state\.settings, \.\.\.fileSettings \};\n    await db\.saveSettings\(state\.settings\);/.test(body), 'إعدادات الملف مش بتتكتب تاني بعد loadAll');
ok('بياخد إعدادات الورشة من الملف نفسه');

// ٣) المفتاح بيتحفظ: نفس الورشة لو موجودة، وإلا أول ورشة
assert.ok(/restoredWs\.find\(\(x\) => x\.id === state\.current\) \|\| restoredWs\[0\]/.test(body), 'مش بيحافظ على الورشة المفتوحة');
ok('بيحافظ على نفس الورشة لو موجودة في الملف');

// ٤) نسخة قديمة من غير مستند ورشة: إعدادات الملف لو كائن بس (مش مصفوفة)
assert.ok(/obj\.settings && typeof obj\.settings === 'object'/.test(body), 'مش بيتعامل مع النسخ القديمة بحرص');
ok('نسخة قديمة من غير ورشة: بيستخدم إعدادات الملف لو كائن');

console.log(`\n${n} اختبار ناجح (استرجاع إعدادات الورشة)`);
