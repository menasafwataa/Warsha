// المساعد الأوف لاين: بحث في الشرح المحفوظ، من غير نت ومن غير اختراع إجابات.
import { normalizeAr, tokens, ask, SUGGESTIONS } from '../assistant.js';
import { HELP_GUIDES } from '../help.js';

let pass = 0;
const fails = [];
const ok = (c, n, x = '') => { if (c) pass++; else fails.push(n + (x ? ' — ' + x : '')); };

// ١) توحيد الحروف: التشكيل والهمزات والياء والتاء المربوطة مش بتفرق
{
  ok(normalizeAr('إزّاي أعمل فاتورة؟') === 'ازاي اعمل فاتوره', 'توحيد التشكيل والهمزة', normalizeAr('إزّاي أعمل فاتورة؟'));
  ok(normalizeAr('مُسْتَوْدَع') === 'مستودع', 'شيل التشكيل');
  ok(normalizeAr('على') === 'علي', 'الياء الأخيرة');
  ok(normalizeAr('٥ قطع') .includes('قطع'), 'الأرقام العربية بتتشال ومش بتكسر البحث');
  ok(normalizeAr('') === '' && normalizeAr(null) === '', 'فاضي');
}

// ٢) كلمات الحشو بتتشال
{
  const w = tokens('إزاي أعمل أمر شغل جديد؟');
  ok(!w.includes('ازاي') && !w.includes('اعمل'), 'كلمات الحشو', w.join(','));
  ok(w.includes('امر') && w.includes('شغل'), 'كلمات السؤال باقية', w.join(','));
  ok(tokens('ال').length === 0, 'كلمة من حرف واحد مش بتتحسب');
}

// ٣) البحث بيرجّع القسم الصح
{
  const r = ask('إزاي أعمل أمر شغل جديد؟', HELP_GUIDES);
  ok(r.length > 0 && r[0].key === 'orders', 'سؤال أوامر الشغل', r.map((x) => x.key).join(','));
  ok(r[0].steps.length > 0, 'بيرجّع خطوات مطابقة');
  const b = ask('نسخة احتياطية', HELP_GUIDES);
  ok(b.length > 0, 'النسخة الاحتياطية', JSON.stringify(b.map((x) => x.key)));
  const t2 = ask('الخزنة والفلوس', HELP_GUIDES);
  ok(t2.length > 0, 'الخزنة', JSON.stringify(t2.map((x) => x.key)));
}

// ٤) مفيش اختراع: سؤال مش موجود في الشرح بيرجّع فاضي
{
  ok(ask('طريقة عمل الكشري', HELP_GUIDES).length === 0, 'سؤال بره البرنامج مابيرجعش نتيجة');
  ok(ask('', HELP_GUIDES).length === 0, 'سؤال فاضي');
  ok(ask('؟؟؟', HELP_GUIDES).length === 0, 'علامات ترقيم بس');
  ok(ask('فاتورة', []).length === 0, 'مفيش أدلة = مفيش نتيجة');
}

// ٥) الترتيب: اسم القسم بيغلب خطوة عابرة
{
  const guides = [
    { key: 'a', name: 'المخزون', steps: ['سجّل التوريد'] },
    { key: 'b', name: 'أوامر الشغل', steps: ['المخزون بيتحجز للأوامر'] }
  ];
  const r = ask('المخزون', guides);
  ok(r[0].key === 'a', 'اسم القسم الأول', r.map((x) => x.key).join(','));
  ok(r.length === 2, 'بيرجّع الاتنين لأن الكلمة في الاتنين');
  const lim = ask('المخزون', guides, { limit: 1 });
  ok(lim.length === 1, 'الحد الأقصى للنتايج');
}

// ٦) الأسئلة الجاهزة
{
  ok(SUGGESTIONS.length >= 3, 'في أسئلة جاهزة');
  for (const q of SUGGESTIONS) ok(ask(q, HELP_GUIDES).length > 0, 'السؤال الجاهز بيرجّع نتيجة: ' + q);
}

if (fails.length) {
  console.error(`\n✗ ${fails.length} اختبار فشل من ${pass + fails.length}`);
  for (const f of fails) console.error('  - ' + f);
  process.exit(1);
}
console.log(`✓ ${pass} اختبار ناجح (المساعد)`);
