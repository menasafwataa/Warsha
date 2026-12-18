// حفظ المعالج: الوحدة الزيادة تدخل الإجمالي والتكلفة والمساحة، مش العدد بس
import assert from 'node:assert/strict';
import { DEFAULT_SETTINGS } from '../settings.js';
import { computeOrder } from '../model.js';
import { wizardOrderRecord } from '../designs.js';

let pass = 0;
const t = (n, f) => { f(); pass++; console.log('  ✓ ' + n); };
const S = JSON.parse(JSON.stringify(DEFAULT_SETTINGS));
const unit = (id, w = 120) => ({ id, system: 'sliding', widthCm: w, heightCm: 120, count: 1, leaves: 2, profileSystem: 'mac_jumbo100', glass: 'سنجل 6', color: 'أبيض' });
const eight = Array.from({ length: 8 }, (_, i) => unit('u' + i));
const base = {
  id: 'o1', material: 'aluminium', units: eight, extras: [], pricePerM2: 1000, priceByType: {},
  total: 15500.22, costTotal: 12377.09, areaM2: 1.44
};

t('من غير تغيير: الأرقام من نفس دالة الأمر', () => {
  const { record } = wizardOrderRecord(base, S);
  const comp = computeOrder(base, S);
  assert.equal(record.total, comp.total);
  assert.equal(record.areaM2, comp.areaM2);
  assert.equal(record.units.length, 8);
});

t('وحدة زيادة: الإجمالي والتكلفة والمساحة كلهم بيزيدوا', () => {
  const nine = { ...base, units: eight.concat([unit('u8')]) };
  const { record } = wizardOrderRecord(nine, S);
  const before = wizardOrderRecord(base, S).record;
  assert.equal(record.units.length, 9);
  assert.ok(record.total > before.total, `الإجمالي: ${before.total} ← ${record.total}`);
  assert.ok(record.costTotal > before.costTotal, `التكلفة: ${before.costTotal} ← ${record.costTotal}`);
  assert.ok(record.areaM2 > before.areaM2, `المساحة: ${before.areaM2} ← ${record.areaM2}`);
});

t('الأرقام القديمة على الأمر ما بتفضلش', () => {
  const nine = { ...base, units: eight.concat([unit('u8')]) };
  const { record } = wizardOrderRecord(nine, S);
  assert.notEqual(record.total, base.total);
  assert.notEqual(record.areaM2, base.areaM2);
});

t('مساحة الأمر = مساحة التصميم لنفس الوحدات', () => {
  const nine = { ...base, units: eight.concat([unit('u8')]) };
  const { record } = wizardOrderRecord(nine, S);
  const comp = computeOrder(nine, S);
  assert.equal(record.areaM2, comp.areaM2);
  assert.equal(record.total, comp.total);
});

console.log(`\n✓ ${pass} اختبار ناجح (حفظ المعالج بيعيد الحساب)`);
