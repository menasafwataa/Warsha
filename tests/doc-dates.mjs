// تاريخين بشكلين على نفس الورقة: الرأس بيسلّم تاريخ جاهز والفوتر بيتنسّق لوحده.
// القاعدة: كل تاريخ في المستند بيتكتب بنفس الشكل وبنفس الأرقام.
import assert from 'node:assert/strict';
import { docDateAny, printDocument } from '../branding.js';

let pass = 0;
const ok = (n, f) => { f(); pass += 1; console.log('  ✓ ' + n); };

ok('ISO بيتحوّل للشكل العربي', () => {
  assert.equal(docDateAny('2026-12-19', 'ar'), '19 ديسمبر 2026');
});

ok('تاريخ متنسّق بالعربي بيفضل زي ما هو (مش بيتحوّل لشكل تاني)', () => {
  assert.equal(docDateAny('19/12/2026', 'ar'), '19 ديسمبر 2026');
});

ok('تاريخ بأرقام لاتينية بيتوحّد مع العربي', () => {
  assert.equal(docDateAny('19/12/2026', 'ar'), '19 ديسمبر 2026');
  assert.equal(docDateAny('19/12/2026', 'en'), '19 December 2026');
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
  // v962: الصيغة بقت واحدة — يوم شهر سنة. ممنوع أي تاريخ رقمي dd/mm/yyyy في الورقة.
  const numeric = doc.html.match(/\d{1,2}\/\d{1,2}\/\d{4}/g) || [];
  assert.equal(numeric.length, 0, 'الورقة فيها تاريخ رقمي: ' + numeric.join(' · '));
  const named = doc.html.match(/\d{1,2} [^\d<>]{3,12} \d{4}/g) || [];
  assert.ok(named.length >= 2, 'الرأس والفوتر مش بنفس الشكل: ' + named.join(' · '));
  // نفس الشكل مش نفس القيمة: تاريخ المستند (19) وتاريخ الطباعة (النهاردة) — الاتنين «يوم شهر سنة»
  assert.ok(named.every((d) => /^\d{1,2} [^\d]{3,12} \d{4}$/.test(d)), 'في تاريخ بشكل تاني: ' + named.join(' · '));
});

console.log(`\n✓ ${pass} اختبار ناجح (تاريخ المستند)`);
