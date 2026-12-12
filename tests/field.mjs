// المعاينة الميدانية: القياس بيتسجل جانب الأمر، ومبيغيّرش الأمر غير بزرار صريح.
import { fieldKey, fieldRecord, setField, fieldProgress, sizeDiffMm, sizeWarning, applyToUnits } from '../field.js';

let pass = 0;
const fails = [];
const ok = (c, n, x = '') => { if (c) pass++; else fails.push(n + (x ? ' — ' + x : '')); };

const order = {
  id: 'o1',
  units: [
    { id: 'u1', widthCm: 200, heightCm: 120, leaves: 2 },
    { id: 'u2', widthCm: 100, heightCm: 220, leaves: 1 }
  ]
};

ok(fieldKey(order.units[0], 0) === 'u1', 'مفتاح الوحدة');
ok(fieldKey({}, 3) === 'u4', 'مفتاح بالرقم لو مفيش معرّف');
ok(Object.keys(fieldRecord(order, 'u1')).length === 0, 'سجل فاضي في الأول');

const a = setField(order, 'u1', { wCm: 201, hCm: 119 });
ok(a.field.u1.wCm === 201, 'العرض اتسجل');
ok(order.field == null, 'الأصل ما اتعدلش');
ok(setField(order, 'u1', { wCm: '' }).field == null, 'السجل بيتشال لو فضي');

const withNote = setField(a, 'u1', { note: 'الفتحة ضيقة من ناحية الشمال' });
ok(withNote.field.u1.note.includes('ضيقة'), 'ملاحظة الميدان');
const checked = setField(withNote, 'u1', { checked: true });
ok(checked.field.u1.checkedAt != null, 'تأكيد القياس');

const prog0 = fieldProgress(order);
ok(prog0.total === 2 && prog0.measured === 0 && prog0.missing.length === 2, 'التقدم في الأول');
const prog1 = fieldProgress(a, { u1: ['p1'] });
ok(prog1.measured === 1 && prog1.photographed === 1, 'التقدم بعد القياس والتصوير');
ok(fieldProgress(checked).checked === 1, 'التأكيد محسوب');

ok(sizeDiffMm({ widthCm: 200, heightCm: 120 }, { wCm: 200.5, hCm: 120 }) === 5, 'فرق ٥ مم');
ok(sizeDiffMm({ widthCm: 200 }, {}) === null, 'مفيش قياس');
ok(sizeWarning({ widthCm: 200, heightCm: 120 }, { wCm: 200.2, hCm: 120 }).level === 'ok', 'فرق صغير مقبول');
ok(sizeWarning({ widthCm: 200, heightCm: 120 }, { wCm: 203, hCm: 120 }).level === 'warn', 'فرق ٣٠ مم تحذير');

const applied = applyToUnits(a);
ok(applied.changes.length === 1, 'تغيير واحد');
ok(applied.order.units[0].widthCm === 201, 'العرض اتطبق');
ok(applied.order.units[1].widthCm === 100, 'الوحدة التانية زي ما هي');
ok(applyToUnits(order).changes.length === 0, 'مفيش قياس = مفيش تغيير');

if (fails.length) {
  console.error(`\n✗ ${fails.length} اختبار فشل من ${pass + fails.length}`);
  for (const f of fails) console.error('  - ' + f);
  process.exit(1);
}
console.log(`✓ ${pass} اختبار ناجح (معاينة ميدانية)`);
