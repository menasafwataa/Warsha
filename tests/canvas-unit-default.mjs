// وحدة الكانفس الجديدة بتاخد القطاع واللون الافتراضيين — تطلع مسعّرة من أول لحظة، والافتراضي ظاهر ومتغيّر.
import { readFileSync } from 'node:fs';
import assert from 'node:assert';

const design = readFileSync(new URL('../design.js', import.meta.url), 'utf8');
const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
let n = 0;
const ok = (m) => { n += 1; console.log('✓ ' + m); };

const addUnit = design.slice(design.indexOf('function addUnit'), design.indexOf('function addUnit') + 2200);

// ١) الوحدة الجديدة بتاخد أول قطاع مسجّل
assert.ok(/const systems = Object\.entries\(S\.profileSystems \|\| \{\}\)/.test(addUnit), 'مفيش قراءة للقطاعات');
assert.ok(/const inOrder = \(order\.units \|\| \[\]\)\.map\(\(x\) => x && x\.profileSystem\)\.find\(Boolean\)/.test(addUnit), 'مفيش أولوية لقطاع وحدات الأمر');
assert.ok(/const priced = systems\.find\(\(\[, p\]\) => Number\(p && p\.pricePerM\) > 0 \|\| Number\(p && p\.pricePerKg\) > 0\)/.test(addUnit), 'مفيش بديل: أول قطاع مسعّر');
assert.ok(/u\.profileSystem = firstSystem/.test(addUnit), 'القطاع مش بيتحط على الوحدة');
ok('الوحدة الجديدة بتاخد أول قطاع ليه سعر مسجّل');

// ٢) واللون الافتراضي من نفس القطاع
assert.ok(/u\.color = \(Array\.isArray\(fins\) && fins\[0\] && fins\[0\]\.name\) \|\| 'أبيض'/.test(addUnit), 'اللون الافتراضي مش متظبط');
ok('واللون الافتراضي من القطاع');

// ٣) مفيش قطاع مسجّل: مفيش اختراع قطاع
assert.ok(/if \(firstSystem\)/.test(addUnit), 'لازم شرط: مفيش قطاع = مفيش تعيين');
ok('مفيش قطاع مسجّل = مفيش قطاع وهمي (السعر مش متسجل)');

// ٣ب) قطاع مرجعي بلا سعر ما يبقاش الافتراضي لو فيه غيره مسعّر

// ٤) الأجهزة مالها قطاع
assert.ok(/if \(!isApplianceGap\(u\) && !isGreaseHood\(u\)\)/.test(addUnit), 'الأجهزة بتاخد قطاع');
ok('الأجهزة (مكان محجوز) مالها قطاع');

// ٥) القطاع ظاهر في كارت الوحدة المختارة ومتغيّر
assert.ok(/id="selSystem"/.test(app), 'مفيش اختيار قطاع في كارت الوحدة');
assert.ok(/sysSelEl\.onchange/.test(app), 'تغيير القطاع مش موصول');
assert.ok(/u\.profileSystem = key/.test(app), 'تغيير القطاع مش بيوصل للوحدة');
ok('القطاع ظاهر ومتغيّر من كارت الوحدة');

console.log(`\n${n} اختبار ناجح (افتراضي وحدة الكانفس)`);
