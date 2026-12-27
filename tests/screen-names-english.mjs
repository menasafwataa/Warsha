// شاشة أنواع الشغل والخامات كانت بتعرض الأسماء العربية في ورشة إنجليزية
// («شباك سحّاب»، «كلادينج»، «ألوميتال») والورق المطبوع بيقول Sliding window / Cladding.
// الاسم المعروف في البرنامج بيتترجم، والاسم اللي الورشة كتبته بيفضل زي ما هو.
import { readFileSync } from 'node:fs';
import assert from 'node:assert';
import { partsLabel } from '../en-extra.js';

let n = 0;
const ok = (m) => { n += 1; console.log('✓ ' + m); };

// ١) الأسماء المعروفة بتتترجم
const MAP = {
  'شباك سحّاب': 'Sliding window', 'باب': 'Door', 'وحدة مطبخ': 'Kitchen unit',
  'كلادينج': 'Cladding', 'ألوميتال': 'Aluminium', 'أكريليك': 'Acrylic',
  'ميلامين': 'Melamine', 'خشب أبيض': 'White wood', 'سقف معلق': 'Suspended ceiling', 'تندة': 'Awning'
};
for (const [ar, en] of Object.entries(MAP)) assert.equal(partsLabel(ar, 'en'), en, ar + ' → ' + en);
ok(`${Object.keys(MAP).length} اسم معروف بيتترجم`);

// ٢) اسم الورشة اللي كتبته بنفسها بيفضل زي ما هو، والعربي ما بيتغيّرش
assert.equal(partsLabel('شباك السحّاب بتاعنا', 'en'), 'شباك السحّاب بتاعنا', 'اسم الورشة اتغيّر');
assert.equal(partsLabel('شباك سحّاب', 'ar'), 'شباك سحّاب', 'العربي اتغيّر');
ok('اسم الورشة بيفضل زي ما هو والعربي ما بيتغيّرش');

// ٣) الشاشتين بيستخدموا الدالة
const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
assert.ok(/function shownName\(name\)/.test(app), 'مفيش دالة shownName');
assert.ok(/esc\(shownName\(m\.name\)\)/.test(app), 'شاشة الخامات لسه باسم عربي');
assert.ok(/esc\(shownName\(d\.name\)\)/.test(app), 'أنواع الشغل لسه باسم عربي');
assert.ok(/esc\(shownName\(d\.material\)\)/.test(app), 'خامة نوع الشغل لسه عربي');
ok('أنواع الشغل والخامات بيعرضوا الاسم المترجم');

// ٤) خامات الورشة الافتراضية + الاسم اللي جنبه رقم
for (const [ar, en] of Object.entries({ 'قماش تندة': 'Awning fabric', 'بلاطة': 'Slab', 'اكريليك': 'Acrylic', 'جبسون': 'Gypsum' })) {
  assert.equal(partsLabel(ar, 'en'), en, ar + ' → ' + en);
}
assert.ok(/const m = \/\^\(\.\+\?\)/.test(app), 'مفيش معالجة للاسم اللي جنبه رقم');
ok('خامات الورشة الافتراضية بتتترجم، والاسم اللي جنبه رقم بيتعالج');

// ٥) حرف أول كبير في القايمة («screen» و«frame» وسط أسماء بحرف كبير)
assert.ok(/const cap = \(t\) => \(\/\^\[a-z\]\//.test(app), 'مفيش تكبير لحرف الأول');
assert.ok(/return cap\(whole\)/.test(app), 'الاسم المترجم مش بيتكبّر');
ok('حرف أول كبير في أسماء القايمة');

console.log(`${n} اختبار ناجح (أسماء الشاشات في الوضع الإنجليزي)`);
