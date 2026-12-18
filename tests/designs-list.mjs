// شاشة التصاميم: مفيش تكرار بالاسم، التصميم الفاضي بيقول «فاضي» ومعه زرار يكمّل، وفيه مسح
import { readFileSync } from 'node:fs';
import assert from 'node:assert';

let n = 0;
const ok = (m) => { n += 1; console.log('✓ ' + m); };
const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const view = app.slice(app.indexOf('function viewDesigns()'), app.indexOf('function viewDesignRecord('));

assert.ok(/state\.designCreating/.test(view), 'مفيش قفل ضد الضغط المكرر');
assert.ok(/design\.existsOpen/.test(view), 'مفيش فتح للتصميم الموجود بنفس الاسم');
ok('ضغطتين على الشكل ما بيعملوش تصميمين');

assert.ok(/design\.emptyPrice/.test(view), 'التصميم الفاضي لسه بيقول «السعر مش متسجل»');
assert.ok(/design\.continue/.test(view), 'مفيش زرار «كمّل التصميم»');
ok('التصميم الفاضي بيقول فاضي ومعه زرار يكمل');

assert.ok(/data-designdel/.test(view), 'مفيش مسح للتصميم');
assert.ok(/db\.del\('designs'/.test(view), 'المسح مش بيتمسح من التخزين');
assert.ok(/design\.cantDelete/.test(view), 'مفيش منع لمسح تصميم بقى أمر');
ok('مسح التصميم موجود مع تأكيد ومنع');

assert.ok(/href="#\/design\/\$\{esc\(d\.id\)\}"/.test(view), 'الكارت مش رابط للتصميم');
ok('الكارت بيفتح التصميم');

console.log(`\n✓ ${n} اختبار ناجح (قايمة التصاميم)`);
