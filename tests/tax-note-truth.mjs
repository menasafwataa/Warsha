// سطر الضريبة على الورق بيتبع الحساب الحقيقي، مش نسبة الإعدادات
import assert from 'node:assert/strict';
import { quoteSheet } from '../quote-sheet.js';

let pass = 0;
const t = (n, f) => { f(); pass++; console.log('  ✓ ' + n); };

const settings = { tax: { rate: 14, number: '123-456' }, profileSystems: {}, accessories: {} };
const order = { id: 'o1', total: 1000, itemsTotal: 1000, lines: [{ name: 'شباك', size: '100×100', areaM2: 1, pricePerM2: 1000, total: 1000, count: 1 }] };

const sheetFor = (customer, S = settings) => quoteSheet(order, { customer, settings: S });

t('عميل مسجل + ورشة مسجلة: السطر بيقول إن فيه ضريبة', () => {
  const sh = sheetFor({ name: 'بيت الرحمة', taxRegistered: true });
  assert.ok(/ضريبة القيمة المضافة/.test(sh.taxNote) && !/مفيش ضريبة/.test(sh.taxNote), sh.taxNote);
});

t('عميل مش مسجل: مفيش وعد بضريبة', () => {
  const sh = sheetFor({ name: 'أحمد كمال' });
  assert.ok(!/تُضاف على الفاتورة/.test(sh.taxNote), sh.taxNote);
  assert.ok(/مفيش ضريبة/.test(sh.taxNote), sh.taxNote);
});

t('ورشة مش مسجلة: مفيش أي سطر عن الضريبة على ورقة العميل', () => {
  // مشكلة الورشة الضريبية داخلية (مكانها الإعدادات) — ورقة العميل بتتكلم عن العميل بس
  const sh = sheetFor({ name: 'بيت الرحمة', taxRegistered: true }, { tax: { rate: 14, number: '' } });
  assert.equal(sh.taxNote, '', `طلع: ${sh.taxNote}`);
});

t('نسخة العميل المختصرة على الأمر مش بتحكم — السجل الكامل هو المرجع', () => {
  const truncated = { name: 'بيت الرحمة', phone: '0100', address: 'القاهرة' };
  const full = { id: 'c1', name: 'بيت الرحمة', phone: '0100', taxRegistered: true, taxId: '999' };
  const ord = { ...order, customerId: 'c1', customer: truncated };
  const sh = quoteSheet(ord, { settings, customerOf: (id) => (id === 'c1' ? full : null) });
  assert.ok(/تُضاف على الفاتورة/.test(sh.taxNote), `طلع: ${sh.taxNote}`);
  assert.ok(!/العميل مش مسجل/.test(sh.taxNote));
});

t('ونفس الأمر لعميل مش مسجل: مفيش ضريبة', () => {
  const truncated = { name: 'أحمد كمال', phone: '0111' };
  const full = { id: 'c2', name: 'أحمد كمال', phone: '0111', taxRegistered: false };
  const ord = { ...order, customerId: 'c2', customer: truncated };
  const sh = quoteSheet(ord, { settings, customerOf: (id) => (id === 'c2' ? full : null) });
  assert.ok(/العميل غير مسجل في القيمة المضافة|العميل مش مسجل/.test(sh.taxNote), `طلع: ${sh.taxNote}`);
});

console.log(`\n✓ ${pass} اختبار ناجح (سطر الضريبة)`);
