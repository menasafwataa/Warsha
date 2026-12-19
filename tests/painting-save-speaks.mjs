// «حفظ الدفعة» في شاشة الدهان كان بيسكت من غير ما يحفظ
import assert from 'node:assert/strict';
import fs from 'node:fs';

const app = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const start = app.indexOf('function viewPainting()');
const end = app.indexOf('function orderForDoc(', start);
const view = app.slice(start, end);

// الزرار مش معطّل: الدوسة لازم توصل لهاندلر
assert.ok(!/id="pnSave"[^>]*disabled/.test(view), 'زرار الحفظ مش معطّل');
// وفيه رسالة واضحة لو مفيش بنود
assert.ok(view.includes("t('paint.noLine')"), 'فيه رسالة لما مفيش بنود (من القاموس)');
// وكل فشل حفظ بيتقال
assert.ok(/catch \(err\)[\s\S]{0,200}t\('paint.saveFailed'/.test(view), 'فشل الحفظ بيطلع رسالة');
// والسطر المكتوب في الفورم بيتحسب من غير ما يدوس «أضف بند»
assert.ok(view.includes('!draft.lines.length && rowBars > 0'), 'السطر الحالي بيتحسب');

console.log('\n✓ 4 اختبار ناجح (حفظ الدفعة بيتكلم)\n');
