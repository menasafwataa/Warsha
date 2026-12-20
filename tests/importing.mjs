// اختبارات الاستيراد والمطابقة
import assert from 'node:assert/strict';
import { parseCSV, mapColumns, previewImport, importCustomers, importItems, reconcileReport, reconcileText } from '../importing.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('  ✓', name); };

t('قراءة CSV بسيط', () => {
  const rows = parseCSV('الاسم,التليفون\nأحمد,01000000000\nسامي,01111111111');
  assert.equal(rows.length, 3);
  assert.equal(rows[1][0], 'أحمد');
});

t('BOM بيتشال', () => {
  const rows = parseCSV('\uFEFFالاسم,التليفون\nأحمد,01000000000');
  assert.equal(rows[0][0], 'الاسم');
});

t('خلية فيها فاصلة بين تنصيص', () => {
  const rows = parseCSV('الاسم,العنوان\n"أحمد, سامي",القاهرة');
  assert.equal(rows[1][0], 'أحمد, سامي');
});

t('تنصيص متضاعف', () => {
  const rows = parseCSV('a\n"قال ""تم"""');
  assert.equal(rows[1][0], 'قال "تم"');
});

t('فاصلة منقوطة', () => {
  const rows = parseCSV('الاسم;التليفون\nأحمد;01000000000');
  assert.equal(rows[1][0], 'أحمد');
});

t('سطور فاضية بتتشال', () => {
  const rows = parseCSV('a,b\n\n1,2\n');
  assert.equal(rows.length, 2);
});

t('مطابقة الأعمدة بالعربي والإنجليزي', () => {
  assert.deepEqual(mapColumns(['الاسم', 'تليفون', 'العنوان', 'رصيد افتتاحي']), { name: 0, phone: 1, address: 2, balance: 3 });
  assert.deepEqual(mapColumns(['name', 'phone']), { name: 0, phone: 1 });
});

t('معاينة بتقول الناقص', () => {
  const p = previewImport('التليفون,العنوان\n01000000000,القاهرة');
  assert.ok(p.missing.length > 0);
  assert.equal(p.count, 1);
});

t('استيراد عملاء جدد', () => {
  const p = previewImport('الاسم,التليفون,الرصيد\nأحمد,01000000000,500\nسامي,01111111111,0');
  const res = importCustomers(p, []);
  assert.equal(res.added.length, 2);
  assert.equal(res.openingTotal, 500);
  assert.equal(res.errors.length, 0);
});

t('عميل موجود مايتكررش', () => {
  const p = previewImport('الاسم,التليفون\nأحمد,01000000000');
  const res = importCustomers(p, [{ id: 'c1', name: 'أحمد', phone: '01000000000' }]);
  assert.equal(res.added.length, 0);
  assert.equal(res.updated.length, 0);
});

t('التحديث لو مطلوب', () => {
  const p = previewImport('الاسم,التليفون,الرصيد\nأحمد,01000000000,300');
  const res = importCustomers(p, [{ id: 'c1', name: 'أحمد', phone: '01000000000', openingBalance: 0 }], { updateExisting: true });
  assert.equal(res.updated.length, 1);
  assert.equal(res.updated[0].openingBalance, 300);
});

t('سطر من غير اسم بيتخطى بسببه', () => {
  const p = previewImport('الاسم,التليفون\n,01000000000\nسامي,01111111111');
  const res = importCustomers(p, []);
  assert.equal(res.added.length, 1);
  assert.equal(res.errors.length, 1);
  assert.match(res.errors[0], /من غير اسم/);
});

t('الرصيد اللي فيه فاصلة آلاف بيتقرا', () => {
  const p = previewImport('الاسم,الرصيد\nأحمد,"1,500"');
  const res = importCustomers(p, []);
  assert.equal(res.added[0].openingBalance, 1500);
});

t('استيراد أصناف بالكود', () => {
  const p = previewImport('الكود,الاسم,التصنيف,الوحدة,السعر\nA1,كليبس,إكسسوار,قطعة,12');
  const res = importItems(p, []);
  assert.equal(res.added.length, 1);
  assert.equal(res.added[0].price, 12);
});

t('صنف موجود بيتحدّث سعره', () => {
  const p = previewImport('الكود,الاسم,السعر\nA1,كليبس,15');
  const res = importItems(p, [{ id: 'x', code: 'A1', name: 'كليبس', price: 12 }]);
  assert.equal(res.updated[0].price, 15);
});

t('تقرير المطابقة', () => {
  const p = previewImport('الاسم,الرصيد\nأحمد,500\nسامي,0');
  const res = importCustomers(p, []);
  const rep = reconcileReport(res, { count: 3, total: 1000 });
  assert.equal(rep.added, 2);
  assert.equal(rep.beforeCount, 3);
  assert.equal(rep.afterCount, 5);
  assert.equal(rep.afterTotal, 1500);
  assert.equal(rep.ok, true);
});

t('المطابقة بتقول لو فيه أخطاء', () => {
  const p = previewImport('الاسم,التليفون\n,01000000000');
  const res = importCustomers(p, []);
  const rep = reconcileReport(res, { count: 0, total: 0 });
  assert.equal(rep.ok, false);
  assert.match(reconcileText(rep), /اتخطى/);
});

console.log(`\n✓ ${pass} اختبار ناجح (استيراد ومطابقة)`);
