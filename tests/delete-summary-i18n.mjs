// ملخّص الحذف («هيتشال: 1 أمر شغل · 1 فاتورة · 1 دفعة») كان بيتبني عربي جوه dataadmin.js
// ونصوص التأكيد كانت مكتوبة في الشاشة، فبتفضل عربي في الوضع الإنجليزي.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dictionary } from '../i18n.js';
import { cascadeSummary } from '../dataadmin.js';

const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
let pass = 0;
const ok = (n, f) => { f(); pass += 1; console.log('  ✓ ' + n); };
const ar = dictionary('ar');
const en = dictionary('en');

ok('من غير دالة ترجمة: العربي زي الأول بالحرف', () => {
  assert.equal(cascadeSummary({ counts: { orders: 1, invoices: 1, payments: 1 } }), '1 أمر شغل · 1 فاتورة · 1 دفعة');
  assert.equal(cascadeSummary({ counts: {} }), 'مفيش مستندات مرتبطة');
});

ok('مع دالة ترجمة: الأسماء بتيجي منها', () => {
  const lab = (k, n) => (k === 'none' ? 'Nothing linked' : `${n} ${k}`);
  assert.equal(cascadeSummary({ counts: { orders: 2, quotes: 1 } }, lab), '2 orders · 1 quotes');
  assert.equal(cascadeSummary({ counts: {} }, lab), 'Nothing linked');
});

ok('الشاشة بتمرّر الدالة وبتاخد النصوص من القاموس', () => {
  assert.ok(/cascadeSummary\(cascade, delCountLabel\)/.test(app), 'الشاشة مش بتمرّر الترجمة');
  assert.ok(/t\('del\.pageLine'/.test(app) && /t\('del\.ask'/.test(app) && /t\('del\.bulkAsk'/.test(app), 'نص تأكيد لسه في الشاشة');
  assert.ok(!/هيتشال/.test(app), 'لسه فيه «هيتشال» مكتوب في app.js');
});

ok('المفرد والجمع في اللغتين', () => {
  assert.equal(en['del.n.orders.one'], 'work order');
  assert.equal(en['del.n.orders.many'], 'work orders');
  assert.equal(ar['del.n.orders.one'], 'أمر شغل');
  assert.equal(ar['del.n.orders.many'], 'أوامر شغل');
  for (const k of ['orders', 'invoices', 'payments', 'returns', 'quotes', 'issues', 'offcuts']) {
    assert.ok(en[`del.n.${k}.one`] && en[`del.n.${k}.many`], 'ناقص: ' + k);
    assert.ok(!/[\u0600-\u06FF]/.test(en[`del.n.${k}.one`] + en[`del.n.${k}.many`]), 'عربي في إنجليزي: ' + k);
  }
});

ok('كلمة التأكيد المعروضة هي اللي بتتقبل — بالعربي والإنجليزي', () => {
  assert.ok(/const deleteWordNow = \(\) => t\('del.word'\)/.test(app), 'كلمة الحذف مش من القاموس');
  assert.ok(/const resetWordNow = \(\) => t\('reset.word'\)/.test(app), 'كلمة التصفير مش من القاموس');
  assert.ok(/confirmWord\(typed, delWord\)/.test(app), 'التحقق مش بيستخدم نفس الكلمة');
  assert.ok(/confirmWord\(typed, resetWordNow\(\)\)/.test(app), 'التصفير مش بيستخدم نفس الكلمة');
  assert.equal(en['del.word'], 'delete');
  assert.equal(en['reset.word'], 'erase');
  assert.equal(ar['del.word'], 'احذف');
  assert.equal(ar['reset.word'], 'امسح');
  assert.ok(!/CUSTOMER_DELETE_WORD/.test(app), 'لسه بيستخدم الكلمة العربية الثابتة');
});

console.log(`\n${pass} tests passed`);
