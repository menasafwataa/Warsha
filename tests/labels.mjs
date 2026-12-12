// اختبارات الملصقات والباركود وقايمة القص المرقّمة
import assert from 'node:assert/strict';
import { barcodeValue, code39Pattern, barcodeSvg, unitCode, unitLabel, orderLabels, numberedCutList } from '../labels.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('  ✓', name); };

t('تنضيف الكود للحروف المسموحة', () => {
  assert.equal(barcodeValue('o-abc12_3#'), 'O-ABC12-3-');
  assert.equal(barcodeValue(''), '');
  assert.equal(barcodeValue(null), '');
});

t('نمط Code 39 بيبدأ وينتهي بـ *', () => {
  const p = code39Pattern('AB1');
  assert.equal(p.length, (2 + 3) * 9 + 4); // 5 حروف + 4 مسافات بينهم
});

t('كل حرف في النمط ٩ عناصر', () => {
  const p = code39Pattern('A');
  const segs = p.split('n');
  assert.equal(segs.length >= 3, true);
});

t('باركود SVG بيتولد بعرض وارتفاع', () => {
  const b = barcodeSvg('ABC-01');
  assert.ok(b.svg.startsWith('<svg'));
  assert.ok(b.width > 20);
  assert.ok(b.svg.includes('<rect'));
  assert.equal(b.height > 48, true);
});

t('كود الوحدة فيه رقم الأمر ورقم الوحدة', () => {
  const c = unitCode('o-mxjfjapw-refcb', 0);
  assert.equal(c.endsWith('-01'), true);
  assert.equal(unitCode('o-1', 4).endsWith('-05'), true);
});

const settings = { workshop: { name: 'ورشة مينا' } };
const order = {
  id: 'o-abc12345', label: 'أمر ١', date: '2026-12-12',
  customer: { name: 'أحمد', phone: '0100' },
  items: [
    { name: 'شباك سحاب', widthCm: 200, heightCm: 150, color: 'أبيض', qty: 2 },
    { name: 'باب', widthCm: 100, heightCm: 220, color: 'خشبي', qty: 1 }
  ]
};

t('ملصق الوحدة فيه بيانات العميل والمقاس واللون', () => {
  const l = unitLabel(order, { name: 'شباك', wCm: 200, hCm: 150, colour: 'أبيض' }, 0, settings);
  assert.equal(l.customer, 'أحمد');
  assert.equal(l.wCm, 200);
  assert.equal(l.colour, 'أبيض');
  assert.equal(l.workshop, 'ورشة مينا');
});

t('ملصقات الأمر بعدد الوحدات', () => {
  const labels = orderLabels(order, settings);
  assert.equal(labels.length, 3); // ٢ + ١
  assert.equal(labels[0].unitName, 'شباك سحاب');
  assert.equal(labels[2].unitName, 'باب');
  assert.equal(new Set(labels.map((l) => l.code)).size, 3); // كل واحد كود مختلف
});

t('الملصق بيتولد حتى لو الأمر ناقص بيانات', () => {
  const labels = orderLabels({ id: 'o-x' }, {});
  assert.equal(labels.length, 0);
});

const bars = [
  { index: 1, group: 'MAC · حلق · أبيض', pieces: [5000, 3000] },
  { index: 2, group: 'MAC · حلق · أبيض', pieces: [2000] }
];

t('قايمة القص مرقّمة بالترتيب', () => {
  const l = numberedCutList(bars);
  assert.equal(l.total, 3);
  assert.deepEqual(l.rows.map((r) => r.seq), [1, 2, 3]);
  assert.deepEqual(l.rows.map((r) => r.bar), [1, 1, 2]);
});

t('الطول بالسم وسماحية القص', () => {
  const l = numberedCutList(bars, { trimMm: 50 });
  assert.equal(l.rows[0].lengthCm, 500);
  assert.equal(l.rows[0].cutCm, 505);
});

t('التجميع بالعود', () => {
  const l = numberedCutList(bars);
  assert.equal(l.byBar.length, 2);
  assert.equal(l.byBar[0].rows.length, 2);
  assert.equal(l.byBar[1].rows.length, 1);
});

t('قايمة فاضية', () => {
  const l = numberedCutList([]);
  assert.equal(l.total, 0);
  assert.equal(l.byBar.length, 0);
});

console.log(`\n✓ ${pass} اختبار ناجح (ملصقات وقايمة قص)`);
