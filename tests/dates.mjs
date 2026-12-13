// قاعدة التاريخ: أي حقل تاريخ لازم يظهر عربي («١٢ ديسمبر ٢٠٢٦») مش 12/12/2026.
import { readFileSync } from 'node:fs';
import { arDate } from '../model.js';

let pass = 0;
const fails = [];
const ok = (c, n, x = '') => { if (c) pass++; else fails.push(n + (x ? ' — ' + x : '')); };

const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');

// ١) دالة التاريخ العربي نفسها
{
  ok(arDate('2026-12-12').includes('ديسمبر'), 'التاريخ العربي بيطلع اسم الشهر', arDate('2026-12-12'));
  ok(/[٠-٩]/.test(arDate('2026-01-05')), 'اليوم بأرقام عربية', arDate('2026-01-05'));
}

// ٢) كل حقل تاريخ في البرنامج بيعدي على سطر التاريخ العربي
{
  ok(app.includes('function localizeDateInputs('), 'فيه دالة لتحويل حقول التاريخ');
  const setter = app.slice(app.indexOf('function installViewLocalizer'), app.indexOf('/** يشتغل على أي حاجة'));
  ok(setter.includes('localizeDateInputs(el)'), 'مفتاح الشاشات بينادي تحويل حقول التاريخ');
  const watcher = app.slice(app.indexOf('function watchDigits'), app.indexOf('function watchDigits') + 900);
  ok(watcher.includes('localizeDateInputs(n)'), 'المشاهد اللي بره الشاشة كمان بتتحوّل');
  ok(app.includes("data-datelabel"), 'بيتحط سطر تحت الحقل ومش بيتكرر');
}

// ٣) التحويل بين حسابين: ممنوع نفس الحساب
{
  const i = app.indexOf('function viewTreasury(');
  const j = app.indexOf('\nfunction ', i + 10);
  const body = app.slice(i, j);
  ok(body.includes("t('tr.pickTo')"), '«إلى» فيها اختيار فاضي في الأول');
  ok(body.includes('secondAccountId'), '«إلى» بتبدأ على حساب مختلف');
  ok(body.includes('trBtn.disabled = same'), 'الزرار بيتعطّل لو نفس الحساب');
  ok(body.includes("toast(t('tr.sameAccount'))"), 'وفيه رسالة واضحة لو حاول');
}

if (fails.length) {
  console.error(`\n✗ ${fails.length} اختبار فشل من ${pass + fails.length}`);
  for (const f of fails) console.error('  - ' + f);
  process.exit(1);
}
console.log(`✓ ${pass} اختبار ناجح (التواريخ والتحويل)`);
