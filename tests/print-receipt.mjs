// طباعة الفاتورة على رول ٨٠ مللي: وضع صريح من التطبيق، مش A4 مصغّر.
import { readFileSync } from 'node:fs';
import assert from 'node:assert';
const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const css = readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
let n = 0; const ok = (m) => { n += 1; console.log('✓ ' + m); };

// ١) زرار الطباعة بيسأل على الورق
assert.ok(/const printInvoiceChoice = |function printInvoiceChoice\(\)/.test(app), 'مفيش اختيار مقاس ورق');
assert.ok(/\$\('#printBtn'\)\.onclick = \(\) => printInvoiceChoice\(\);/.test(app), 'زرار الطباعة لسه بيطبع على طول');
ok('زرار «طباعة / PDF» بيسأل: رول ٨٠ مللي ولا A4');

// ٢) وضع الرول بيفعّل @page ٨٠ مللي + كلاس الجسم
// كروم بيرفض `auto` كجزء تاني — المقاس لازم كامل (80mm 200mm)
assert.ok(/size: 80mm 200mm; margin: 3mm/.test(app), 'مفيش @page بمقاس الرول');
assert.ok(/document\.body\.classList\.add\('print-receipt'\)/.test(app), 'كلاس وضع الرول مش بيتضاف');
assert.ok(/document\.body\.classList\.remove\('print-receipt'\)/.test(app), 'وضع الرول مش بيتنضّف بعد الطباعة');
ok('الوضع بيتفعّل وينضّف لوحده');

// ٣) تنسيق الرول: عمود واحد، خط مقروء، والرسم مخفي
assert.ok(/body\.print-receipt \.paper td \{[\s\S]{0,200}display: flex/.test(css), 'الخلايا مش عمود واحد');
assert.ok(/body\.print-receipt \.paper td::before \{ content: attr\(data-label\)/.test(css), 'مفيش اسم لكل خانة على الرول');
assert.ok(/body\.print-receipt #invScenes[\s\S]{0,80}display: none/.test(css), 'الرسم لسه بيتطبع على الرول');
assert.ok(/body\.print-receipt \.paper \{[^}]*font-size: 9\.5pt/.test(css), 'خط الرول مش محدد');
ok('الرول: عمود واحد بأسماء الخانات، خط ٩٫٥، والرسم مخفي');

// ٤) رول ٥٨ مللي: مقاس @page لوحده وعرض أضيق وخط أصغر، مش ٨٠ مصغّر
assert.ok(/data-paper="receipt58"/.test(app), 'مفيش زرار رول ٥٨');
assert.ok(/size: 58mm 200mm; margin: 2mm/.test(app), 'مفيش @page بمقاس ٥٨');
assert.ok(/classList\.add\('print-receipt-58'\)/.test(app), 'كلاس رول ٥٨ مش بيتضاف');
assert.ok(/classList\.remove\('print-receipt-58'\)/.test(app), 'كلاس رول ٥٨ مش بيتنضّف');
assert.ok(/body\.print-receipt-58 \.paper[^}]*width: 54mm/.test(css), 'عرض ورق ٥٨ مش متظبط');
assert.ok(/body\.print-receipt-58 \.paper \{[^}]*font-size: 8pt/.test(css), 'خط ٥٨ مش أصغر');
assert.ok(/body\.print-receipt-58 \.paper table \{[^}]*table-layout: fixed/.test(css), 'جدول ٥٨ مش ثابت العرض');
assert.ok(/body\.print-receipt-58 \.paper td \{[^}]*overflow-wrap: anywhere/.test(css), 'خلايا ٥٨ مش بتكسر الأرقام');
assert.ok(/body\.print-receipt-58 \.paper td \{[^}]*min-width: 0/.test(css), 'خلايا ٥٨ مش بتصغر');
assert.ok(/body\.print-receipt-58 \.paper td\[data-label="م²"\][\s\S]{0,200}display: none/.test(css), 'أعمدة ٥٨ الزيادة لسه ظاهرة');
ok('رول ٥٨: مقاس وعرض وخط خاصين بيه');

// ٤) A4 لسه زي ما هو (الوضع مش بيمسّه)
assert.ok(/@page \{ margin: 12mm; \}/.test(css), 'تنسيق A4 اتغيّر');
ok('A4 لسه على حاله');

console.log(`\n${n} اختبار ناجح (طباعة الرول)`);
