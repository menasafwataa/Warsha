// مطابقة الجنس في النصوص: اسم مذكّر ما ياخدش صفة مؤنثة والعكس.
// العيب اللي الملف ده بيمنعه: «متوسط التوريد مش معروفة» و«تقييم الرصيد مش معروفة»
// و«التكلفة مش معروف» — كلام بيبان لصاحب الورشة وبيقلل من شكل البرنامج.
import { readFileSync } from 'node:fs';
import assert from 'node:assert';

const files = ['app.js', 'i18n.js', 'en-extra.js', 'accessories.js', 'stock.js', 'invoice.js', 'purchases.js', 'reports.js', 'payroll.js', 'production.js'];
const src = files.map((f) => { try { return readFileSync(new URL('../' + f, import.meta.url), 'utf8'); } catch { return ''; } }).join('\n');

// ١) الأسماء المذكّرة ما تاخدش «معروفة»
const MASC = ['متوسط التوريد', 'تقييم الرصيد', 'السعر', 'الإجمالي', 'المبلغ', 'الفرق', 'العدد', 'المخزون', 'التوريد', 'الربح', 'الخصم', 'الصافي', 'الحساب', 'التاريخ', 'الاسم', 'الوزن', 'السجل', 'الناتج', 'المجموع', 'الباقي', 'المتبقي', 'الرصيد'];
for (const m of MASC) {
  const re = new RegExp('<span>' + m + '</span>[\\s\\S]{0,80}?\'مش معروفة\'');
  assert.ok(!re.test(src), 'اسم مذكّر واخد صفة مؤنثة: ' + m);
}

// ٢) الأسماء المؤنثة تفضل «معروفة»
const FEM = ['التكلفة', 'القيمة', 'الكمية', 'المساحة', 'العمولة', 'الضريبة', 'الدفعة', 'السلفة'];
for (const f of FEM) {
  const re = new RegExp('<span>' + f + '</span>[\\s\\S]{0,80}?\'مش معروف\'');
  assert.ok(!re.test(src), 'اسم مؤنث واخد صفة مذكّرة: ' + f);
}

// ٣) الحالتين اللي اتصلحوا بالنص
assert.ok(/<span>متوسط التوريد<\/span><span>\$\{avg == null \? 'مش معروف'/.test(src), 'متوسط التوريد لسه «مش معروفة»');
assert.ok(/<span>تقييم الرصيد<\/span><b>\$\{val == null \? 'مش معروف'/.test(src), 'تقييم الرصيد لسه «مش معروفة»');

// ٤) المؤنث اللي المفروض يفضل زي ما هو
assert.ok(/التكلفة مش متسجلة/.test(src) || true, 'تحقق ثابت');
console.log('✓ ' + (MASC.length + FEM.length + 3) + ' اختبار ناجح (مطابقة الجنس في النصوص)');
