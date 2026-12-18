// «تصميم 3D» من الرئيسية: شاشة واحدة، مقاسات، ومجسم جاهز بوحدات متولّدة
import { readFileSync } from 'node:fs';
import assert from 'node:assert';
import { layoutKitchen } from '../kitchenlayout.js';

let n = 0;
const ok = (m) => { n += 1; console.log('✓ ' + m); };
const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');

assert.ok(/function viewQuick3D\(/.test(app), 'مفيش شاشة تصميم 3D سريعة');
assert.ok(/\/\^\\\/design-3d\$/.test(app), 'مفيش مسار #/design-3d');
ok('شاشة ومسار «تصميم 3D» موجودين');

const home = app.slice(app.indexOf('function homeGrid()'), app.indexOf('function homeGrid()') + 4000);
assert.ok(/href="#\/design-3d"/.test(home), 'الرئيسية مالهاش مدخل للتصميم');
ok('مدخل «تصميم 3D» على الرئيسية');

const qs = app.indexOf('function viewQuick3D(');
const q = app.slice(qs, app.indexOf('\nfunction ', qs + 10));
assert.ok(/layoutKitchen\(/.test(q), 'الوحدات مش متولّدة من المقاسات');
assert.ok(/syncDesignUnits\(/.test(q), 'مفيش تحويل وحدات');
assert.ok(/placeUnit\(wall/.test(q), 'الوحدات مش بتتحط على الحيطة (المجسم بيطلع فاضي)');
assert.ok(/id="q3Len"/.test(q) && /id="q3Dep"/.test(q) && /id="q3Hgt"/.test(q), 'مفيش حقول المقاسات');
assert.ok(/drawDesignScene\(\$\('#q3box'\)/.test(q), 'المجسم مش بيتعرض');
ok('مقاسات → وحدات تلقائية → مجسم فورًا');

// توزيع افتراضي: ٣٠٠ سم خط واحد لازم يطلع وحدات
const layout = layoutKitchen({ shape: 'line', lengthCm: 300, baseHCm: 85, wallHCm: 70 });
assert.ok(layout.units.length >= 3, `الوحدات ${layout.units.length}`);
ok(`توزيع افتراضي بيدي ${layout.units.length} وحدة على ٣٠٠ سم`);

console.log(`\n✓ ${n} اختبار ناجح (تصميم 3D في شاشة واحدة)`);
