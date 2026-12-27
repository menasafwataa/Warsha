// وسم حالة الفاتورة كان بيتقرا من خريطة STATUS_LABEL العربي في بعض الشاشات،
// فسطر العميل يطلع «26 December 2026 · مدفوعة جزئياً» في الوضع الإنجليزي.
// القاعدة: كل الشاشات بتقرا من دالة واحدة بتترجم.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dictionary } from '../i18n.js';

const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
let pass = 0;
const ok = (n, f) => { f(); pass += 1; console.log('  ✓ ' + n); };
const en = dictionary('en');
const ar = dictionary('ar');

ok('فيه دالة واحدة لوسم الحالة', () => {
  assert.ok(/function invStatusLabel\(/.test(app), 'مفيش invStatusLabel');
});

ok('مفيش شاشة بتقرا STATUS_LABEL العربي على طول', () => {
  const hits = [...app.matchAll(/STATUS_LABEL\[/g)].length;
  assert.equal(hits, 1, `عدد القراءات المباشرة: ${hits} (لازم واحد جوه الدالة)`);
});

ok('سطر فاتورة العميل بياخد الاسم والحالة من القاموس', () => {
  assert.ok(/esc\(t\('inv\.no', \{ n: arDigits\(i\.number\) \}\)\)/.test(app), 'اسم الفاتورة مش من القاموس');
  assert.ok(/esc\(invStatusLabel\(invoiceStatus\(i\)\)\)/.test(app), 'حالة الفاتورة مش من الدالة');
});

ok('كل حالات الفاتورة ليها ترجمة إنجليزي', () => {
  for (const k of ['paid', 'partial', 'unpaid', 'empty', 'returned', 'overpaid']) {
    assert.ok(ar['status.' + k], 'ناقص عربي: ' + k);
    assert.ok(en['status.' + k], 'ناقص إنجليزي: ' + k);
    assert.ok(!/[\u0600-\u06FF]/.test(en['status.' + k]), 'إنجليزي فيه عربي: ' + k);
  }
});

console.log(`\n${pass} tests passed`);
