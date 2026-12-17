// وحدة الكانفس الجديدة بتاخد القطاع واللون الافتراضيين — تطلع مسعّرة من أول لحظة، والافتراضي ظاهر ومتغيّر.
import { readFileSync } from 'node:fs';
import assert from 'node:assert';

const design = readFileSync(new URL('../design.js', import.meta.url), 'utf8');
const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
let n = 0;
const ok = (m) => { n += 1; console.log('✓ ' + m); };

const addUnit = design.slice(design.indexOf('function addUnit'), design.indexOf('function addUnit') + 3600);

// ١) الوحدة الجديدة بتاخد أول قطاع مسجّل
assert.ok(/const systems = Object\.entries\(S\.profileSystems \|\| \{\}\)/.test(addUnit), 'مفيش قراءة للقطاعات');
assert.ok(/const hasRules = \(p\) => !!\(p && p\.rules && p\.rules\[u\.system\] && p\.rules\[u\.system\]\[leavesKey\]\)/.test(addUnit), 'الافتراضي مش بيراعي وجود التخصيم');
assert.ok(/const qualified = systems\.find\(\(\[, p\]\) => suitsType\(p\) && hasRules\(p\)\)/.test(addUnit), 'مفيش اختيار للقطاع المؤهل');
assert.ok(/qualified \? qualified\[0\] : \(inOrder/.test(addUnit), 'مفيش رجوع لقطاع وحدات الأمر لما مفيش مؤهل');
assert.ok(/u\.profileSystem = firstSystem/.test(addUnit), 'القطاع مش بيتحط على الوحدة');
ok('الوحدة الجديدة بتاخد أول قطاع مؤهل (بيدعم النوع + عنده تخصيم)');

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

// ٥) كارت الوحدة الجديد: عرض · ارتفاع · أدراج · واجهة · مسح — ومن غير اختيار قطاع
assert.ok(/id="selW"/.test(app) && /id="selH"/.test(app), 'مفيش عرض وارتفاع في كارت الوحدة');
assert.ok(/id="selDrawers"/.test(app) && /id="selFront"/.test(app), 'مفيش أدراج وواجهة في كارت الوحدة');
assert.ok(/id="selRemove"/.test(app), 'مفيش زرار مسح الوحدة');
assert.ok(/onSelect: \(\) => syncSel\(\)/.test(app), 'كارت الوحدة مش موصول باللمس');
assert.ok(/typeBar: false/.test(app) && /const wantTypeBar = opts\.typeBar !== false/.test(design), 'شريط الأنواع لسه بيتعمل في شاشة التصميم');
assert.ok(!/id="selSystem"/.test(app), 'اختيار القطاع لسه في شاشة التصميم');
ok('كارت الوحدة بسيط: مقاس وواجهة ومسح — من غير قطاع');

console.log(`\n${n} اختبار ناجح (افتراضي وحدة الكانفس)`);
