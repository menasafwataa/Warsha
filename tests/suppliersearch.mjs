// اختبارات بحث وفلترة الموردين
import assert from 'node:assert/strict';
import { filterSuppliers, supplierCategories, DEFAULT_SUPPLIER_CATEGORIES } from '../suppliersearch.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('  ✓', name); };

const sups = [
  { id: 's1', name: 'الأمل للألومنيوم', phone: '01001234567', address: 'المنطقة الصناعية', category: 'قطاعات ألومنيوم', notes: '' },
  { id: 's2', name: 'مصنع النور للزجاج', phone: '01112223334', address: 'شبرا', category: 'زجاج', notes: 'بيوصل بسرعة' },
  { id: 's3', name: 'الشرق للإكسسوار', phone: '01099887766', address: 'العتبة', category: 'إكسسوار', notes: '' },
  { id: 's4', name: 'مورد بدون نشاط', phone: '', address: '', category: '', notes: '' }
];
const balances = { s1: 5000, s2: -1200, s3: 0, s4: 300 };
const movesOf = (s) => ({ balance: balances[s.id] });

t('من غير فلتر بيرجع الكل', () => {
  const r = filterSuppliers(sups, movesOf, {});
  assert.equal(r.total, 4);
  assert.equal(r.all, 4);
});

t('بحث بالاسم', () => {
  const r = filterSuppliers(sups, movesOf, { q: 'زجاج' });
  assert.deepEqual(r.rows.map((x) => x.supplier.id), ['s2']);
});

t('بحث بيتجاهل الهمزات والتاء المربوطة', () => {
  assert.equal(filterSuppliers(sups, movesOf, { q: 'الامل' }).total, 1);
  assert.equal(filterSuppliers(sups, movesOf, { q: 'إكسسوار' }).total, 1);
  assert.equal(filterSuppliers(sups, movesOf, { q: 'اكسسوار' }).total, 1);
});

t('بحث بالتليفون', () => {
  assert.deepEqual(filterSuppliers(sups, movesOf, { q: '0111' }).rows.map((x) => x.supplier.id), ['s2']);
});

t('بحث بالعنوان', () => {
  assert.deepEqual(filterSuppliers(sups, movesOf, { q: 'العتبة' }).rows.map((x) => x.supplier.id), ['s3']);
});

t('بحث بكلمتين لازم الاتنين', () => {
  assert.equal(filterSuppliers(sups, movesOf, { q: 'مصنع زجاج' }).total, 1);
  assert.equal(filterSuppliers(sups, movesOf, { q: 'مصنع إكسسوار' }).total, 0);
});

t('فلتر النشاط', () => {
  assert.deepEqual(filterSuppliers(sups, movesOf, { category: 'زجاج' }).rows.map((x) => x.supplier.id), ['s2']);
});

t('فلتر عليه لنا', () => {
  const r = filterSuppliers(sups, movesOf, { balance: 'due' });
  assert.deepEqual(r.rows.map((x) => x.supplier.id).sort(), ['s1', 's4']);
  assert.equal(r.totalDue, 5300);
});

t('فلتر ليه عندنا', () => {
  const r = filterSuppliers(sups, movesOf, { balance: 'credit' });
  assert.deepEqual(r.rows.map((x) => x.supplier.id), ['s2']);
  assert.equal(r.totalCredit, -1200);
});

t('فلتر الرصيد صفر', () => {
  assert.deepEqual(filterSuppliers(sups, movesOf, { balance: 'zero' }).rows.map((x) => x.supplier.id), ['s3']);
});

t('بحث وفلتر مع بعض', () => {
  assert.equal(filterSuppliers(sups, movesOf, { q: 'ال', balance: 'due' }).total, 1);
  assert.equal(filterSuppliers(sups, movesOf, { q: 'ال', category: 'زجاج' }).total, 1);
});

t('ترتيب بالرصيد', () => {
  const r = filterSuppliers(sups, movesOf, { sort: 'balance' });
  assert.deepEqual(r.rows.map((x) => x.supplier.id), ['s1', 's4', 's3', 's2']);
});

t('ترتيب بالاسم', () => {
  const r = filterSuppliers(sups, movesOf, { sort: 'name' });
  assert.equal(r.rows[0].supplier.id, 's1'); // الأمل
});

t('نتيجة فاضية مش خطأ', () => {
  const r = filterSuppliers(sups, movesOf, { q: 'حاجة مش موجودة' });
  assert.equal(r.total, 0);
  assert.equal(r.totalDue, 0);
});

t('الأنشطة المقترحة + المستخدمة', () => {
  const c = supplierCategories(sups, {});
  assert.ok(c.includes('زجاج'));
  assert.ok(c.includes('خدمات'));
  assert.equal(c.filter((x) => x === 'زجاج').length, 1);
  assert.deepEqual(supplierCategories([], {}), DEFAULT_SUPPLIER_CATEGORIES);
});

t('نشاط مخصص من الورشة بيظهر', () => {
  assert.ok(supplierCategories([{ id: 'x', category: 'أخشاب' }], {}).includes('أخشاب'));
});

console.log(`\n✓ ${pass} اختبار ناجح (بحث الموردين)`);
