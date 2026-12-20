// تاريخين بشكلين على نفس الورقة: الرأس بيسلّم تاريخ جاهز والفوتر بيتنسّق لوحده.
// القاعدة: كل تاريخ في المستند بيتكتب بنفس الشكل وبنفس الأرقام.
import assert from 'node:assert/strict';
import { docDateAny, printDocument } from '../branding.js';

let pass = 0;
const ok = (n, f) => { f(); pass += 1; console.log('  ✓ ' + n); };

ok('ISO بيتحوّل للشكل العربي', () => {
  assert.equal(docDateAny('2026-12-19', 'ar'), '١٩/١٢/٢٠٢٦');
});

ok('تاريخ متنسّق بالعربي بيفضل زي ما هو (مش بيتحوّل لشكل تاني)', () => {
  assert.equal(docDateAny('١٩/١٢/٢٠٢٦', 'ar'), '١٩/١٢/٢٠٢٦');
});

ok('تاريخ بأرقام لاتينية بيتوحّد مع العربي', () => {
  assert.equal(docDateAny('19/12/2026', 'ar'), '١٩/١٢/٢٠٢٦');
  assert.equal(docDateAny('١٩/١٢/٢٠٢٦', 'en'), '19/12/2026');
});

ok('النص اللي مش تاريخ بيفضل زي ما هو', () => {
  assert.equal(docDateAny('النهاردة', 'ar'), 'النهاردة');
  assert.equal(docDateAny('', 'ar'), '');
});

ok('الورقة نفسها: الرأس والفوتر بنفس الشكل', () => {
  const doc = printDocument({
    kind: 'workorder',
    settings: { workshop: { name: 'ورشة' } },
    title: 'أمر تشغيل',
    meta: [{ label: 'التاريخ', value: '19/12/2026' }],
    head: ['#', 'القطاع'],
    rows: [{ cells: [1, 'PS'] }],
    lang: 'ar'
  });
  const dates = doc.html.match(/\d{1,2}\/\d{1,2}\/\d{4}|[٠-٩]{1,2}\/[٠-٩]{1,2}\/[٠-٩]{4}/g) || [];
  const shapes = new Set(dates.map((d) => (/[٠-٩]/.test(d) ? 'ar' : 'en')));
  assert.equal(shapes.size, 1, 'الورقة فيها أكتر من شكل تاريخ: ' + dates.join(' · '));
});

console.log(`\n✓ ${pass} اختبار ناجح (تاريخ المستند)`);
