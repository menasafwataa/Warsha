// ورقة عرض السعر للعميل: سطر الضريبة بيوصف العميل بس، ومفيش جملة داخلية عن الورشة.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { quoteSheet } from '../quote-sheet.js';
import { DEFAULT_SETTINGS } from '../settings.js';

const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const qs = readFileSync(new URL('../quote-sheet.js', import.meta.url), 'utf8');
let pass = 0;
const ok = (n, f) => { f(); pass++; console.log('  ✓ ' + n); };
const S = (over = {}) => { const s = JSON.parse(JSON.stringify(DEFAULT_SETTINGS)); Object.assign(s, over); return s; };
const order = { id: 'o1', total: 1000, lines: [{ name: 'شبابيك', size: '100×100', areaM2: 1, pricePerM2: 1000, total: 1000, count: 1 }] };

ok('ورقة عرض السعر ما فيهاش جملة «الورشة مش مسجلة»', () => {
  assert.ok(!/الورشة مش مسجلة في القيمة المضافة — مفيش ضريبة/.test(qs), 'الجملة الداخلية لسه في العرض');
  assert.ok(!/tax\.noWorkshop/.test(app.slice(app.indexOf("kind: 'quote'"), app.indexOf("kind: 'quote'") + 6000)), 'سطر الطباعة لسه بيطبعها');
});

ok('عميل مش مسجل: السطر يوصف العميل', () => {
  const s = S();
  s.tax = { rate: 14, number: '300-123-456' };
  const sheet = quoteSheet(order, { customer: { name: 'وليد', taxRegistered: false }, settings: s });
  assert.ok(/العميل غير مسجل|العميل مش مسجل/.test(sheet.taxNote), `النص: ${sheet.taxNote}`);
  assert.ok(!/الورشة/.test(sheet.taxNote), `فيه كلام عن الورشة: ${sheet.taxNote}`);
});

ok('ورشة من غير رقم ضريبي: مفيش أي سطر عن الضريبة للعميل', () => {
  const s = S();
  s.tax = { rate: 14, number: '' };
  const sheet = quoteSheet(order, { customer: { name: 'وليد', taxRegistered: true, taxId: '123' }, settings: s });
  assert.equal(sheet.taxNote, '', `النص: ${sheet.taxNote}`);
});

ok('عميل مسجل وورشة مسجلة: سطر «غير شامل ضريبة»', () => {
  const s = S();
  s.tax = { rate: 14, number: '300-123-456' };
  const sheet = quoteSheet(order, { customer: { name: 'وليد', taxRegistered: true, taxId: '123' }, settings: s });
  assert.ok(/غير شامل ضريبة/.test(sheet.taxNote), sheet.taxNote);
});

console.log(`\n✓ ${pass} اختبار ناجح (سطر الضريبة في عرض السعر)`);
