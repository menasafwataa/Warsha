// اختبارات البراند والمستندات المطبوعة
import assert from 'node:assert/strict';
import { DOC_KINDS, TEMPLATES, checkLogoFile, brandHeader, templateFor, printDocument, workOrderRows, WORK_ORDER_HEAD } from '../branding.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('  ✓', name); };

t('أنواع المستندات والقوالب', () => {
  assert.equal(DOC_KINDS.length, 4);
  assert.equal(TEMPLATES.length, 2);
});

t('فحص ملف اللوجو', () => {
  assert.equal(checkLogoFile({ type: 'image/png', size: 1000 }).ok, true);
  assert.equal(checkLogoFile({ type: 'application/pdf', size: 1000 }).ok, false);
  assert.equal(checkLogoFile({ type: 'image/png', size: 900 * 1024 }).ok, false);
});

t('ترويسة الورشة', () => {
  const h = brandHeader({ workshop: { name: 'ورشة مينا', phone: '0100' }, branding: { logo: 'data:image/png;base64,x', footer: 'شكراً' } });
  assert.equal(h.name, 'ورشة مينا');
  assert.equal(h.phone, '0100');
  assert.equal(h.footer, 'شكراً');
  assert.ok(h.logo);
});

t('قالب افتراضي لكل نوع', () => {
  assert.equal(templateFor({}, 'quote').key, 'classic');
  assert.equal(templateFor({ branding: { templates: { quote: 'compact' } } }, 'quote').key, 'compact');
});

t('مستند فيه ترويسة وبنود وإجماليات', () => {
  const doc = printDocument({
    kind: 'quote',
    settings: { workshop: { name: 'ورشة مينا', phone: '0100' } },
    title: 'عرض سعر',
    meta: [{ label: 'العميل', value: 'أحمد' }, { label: 'التاريخ', value: '2026-12-12' }],
    head: ['البند', 'المقاس', 'السعر'],
    rows: [{ cells: ['شباك', '200×150', '1500'] }],
    totals: [{ label: 'الإجمالي', value: '1500 ج' }],
    note: 'الأسعار سارية ١٥ يوم'
  });
  assert.equal(doc.template, 'classic');
  assert.match(doc.html, /ورشة مينا/);
  assert.match(doc.html, /أحمد/);
  assert.match(doc.html, /1500 ج/);
  assert.match(doc.html, /dir="rtl"/);
});

t('اللوجو بيظهر لو مرفوع', () => {
  const withLogo = printDocument({ settings: { branding: { logo: 'data:image/png;base64,AAA' } } });
  assert.match(withLogo.html, /<img/);
  const without = printDocument({ settings: {} });
  assert.equal(/<img/.test(without.html), false);
});

t('مستند من غير بنود مايكسرش', () => {
  const doc = printDocument({ kind: 'workorder', settings: {} });
  assert.ok(doc.html.length > 100);
  assert.equal(/<table/.test(doc.html), false);
});

t('الهروب من HTML في البيانات', () => {
  const doc = printDocument({ settings: { workshop: { name: '<script>x</script>' } } });
  assert.equal(doc.html.includes('<script>'), false);
  assert.match(doc.html, /&lt;script&gt;/);
});

t('صفوف أمر التشغيل', () => {
  const rows = workOrderRows([{ seq: 1, bar: 2, barGroup: 'MAC · حلق', lengthCm: 500, cutCm: 505, angle: 45 }]);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].cells[3], 500);
  assert.equal(rows[0].cells[5], '45°');
  assert.equal(WORK_ORDER_HEAD.length, 7); // زاد عمود اللون
  assert.equal(rows[0].cells[6], ''); // قطعة من غير لون
});

t('أمر تشغيل من غير زاوية بياخد ٩٠', () => {
  const rows = workOrderRows([{ seq: 2, lengthCm: 300 }], { angle: '٩٠°' });
  assert.equal(rows[0].cells[5], '٩٠°');
});

console.log(`\n✓ ${pass} اختبار ناجح (براند وطباعة)`);
