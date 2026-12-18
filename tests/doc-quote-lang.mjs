// ورقة العميل: في الإنجليزي مفيش لافتة عربي ولا «ج» — والعربي زي ما هو
import assert from 'node:assert/strict';
import { egp } from '../model.js';
import { printDocument } from '../branding.js';
import { t, hasKey } from '../i18n.js';

let pass = 0;
const ok = (n, f) => { f(); pass++; console.log('  ✓ ' + n); };
const ARABIC = /[\u0600-\u06FF]/;

ok('العملة بتبدّل مع لغة المستند', () => {
  assert.match(egp(1234.5, 'en'), /EGP/);
  assert.ok(!ARABIC.test(egp(1234.5, 'en')), egp(1234.5, 'en'));
  assert.match(egp(1234.5), /ج/);
  assert.equal(egp(1234.5, 'en'), '1,234.5 EGP');
});

ok('مفاتيح ورقة العميل موجودة بالإنجليزي', () => {
  for (const k of ['doc.pricePerM2', 'common.total', 'common.notRecorded', 'doc.item', 'doc.size', 'doc.quote']) {
    assert.ok(hasKey(k, 'en'), k);
    assert.ok(!ARABIC.test(t(k, null, 'en')), k);
  }
  for (const k of ['tax.noCustomer', 'tax.noWorkshop']) {
    assert.ok(hasKey(k, 'en'), k);
    assert.ok(!ARABIC.test(t(k, null, 'en')), k);
  }
});

ok('مستند عرض السعر بالإنجليزي: مفيش حرف عربي في اللافتات', () => {
  const doc = printDocument({
    kind: 'quote', lang: 'en',
    title: t('doc.quote', null, 'en'),
    meta: [{ label: t('common.customer', null, 'en'), value: 'Test' }],
    head: [t('doc.item', null, 'en'), t('doc.size', null, 'en'), t('common.total', null, 'en')],
    rows: [{ cells: ['Kitchen unit', '120×140', 1, egp(1000, 'en'), egp(1200, 'en')] }],
    totals: [{ label: t('doc.pricePerM2', null, 'en'), value: egp(1000, 'en') }, { label: t('common.total', null, 'en'), value: egp(1200, 'en') }],
    note: t('tax.noCustomer', null, 'en')
  });
  const html = typeof doc === 'string' ? doc : JSON.stringify(doc);
  assert.ok(!ARABIC.test(html.replace(/<[^>]*>/g, ' ')), 'فيه عربي في المستند: ' + (html.match(/[\u0600-\u06FF][^<\s]*/g) || []).slice(0, 5).join(', '));
});

ok('نفس المستند بالعربي بيفضل عربي', () => {
  const doc = printDocument({
    kind: 'quote', lang: 'ar',
    title: t('doc.quote', null, 'ar'),
    head: [t('doc.item', null, 'ar')],
    rows: [{ cells: ['وحدة مطبخ', '120×140', 1, egp(1000), egp(1200)] }],
    totals: [{ label: t('common.total', null, 'ar'), value: egp(1200) }]
  });
  const html = typeof doc === 'string' ? doc : JSON.stringify(doc);
  assert.ok(ARABIC.test(html));
  assert.match(html, /ج/);
});

console.log(`\n✓ ${pass} اختبار ناجح (ورقة العميل بلغتين)`);
