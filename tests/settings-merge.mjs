// تابين مفتوحين على الإعدادات: حفظ واحد مايمسحش كتابة التاني
import assert from 'node:assert/strict';
import { mergeSettings } from '../settings.js';

let pass = 0;
const ok = (n, f) => { f(); pass++; console.log('  ✓ ' + n); };

ok('حقلين مختلفين في نفس الكائن: الاتنين بيتحفظوا', () => {
  const base = { workshop: { name: 'ورشة الاختبار', phone: '0100' }, tax: { rate: 14 } };
  const mine = { workshop: { name: 'ورشة الاختبار', phone: '0111' }, tax: { rate: 14 } };   // تاب A غيّر التليفون
  const theirs = { workshop: { name: 'ورشة النور', phone: '0100' }, tax: { rate: 14 } };     // تاب B غيّر الاسم
  const out = mergeSettings(base, mine, theirs);
  assert.equal(out.workshop.phone, '0111', 'تغيير التليفون اتحفظ');
  assert.equal(out.workshop.name, 'ورشة النور', 'اسم التاب التاني مااتمسحش');
});

ok('حقل مااتغيّرش في الذاكرة بيرجع من التخزين', () => {
  const base = { pricing: { salePerM2: 3000 } };
  const mine = { pricing: { salePerM2: 3000 } };
  const theirs = { pricing: { salePerM2: 3400 } };
  assert.equal(mergeSettings(base, mine, theirs).pricing.salePerM2, 3400);
});

ok('حقل اتغيّر هنا بيكسب', () => {
  const base = { pricing: { salePerM2: 3000 } };
  const mine = { pricing: { salePerM2: 3200 } };
  const theirs = { pricing: { salePerM2: 3400 } };
  assert.equal(mergeSettings(base, mine, theirs).pricing.salePerM2, 3200);
});

ok('مفتاح جديد اتضاف هنا بيظهر، والمصفوفات بتتاخد كوحدة', () => {
  const base = { systems: { sliding: { warrantyMonths: 12 } }, benches: [{ id: 'b1' }] };
  const mine = { systems: { sliding: { warrantyMonths: 12, note: 'جديد' } }, benches: [{ id: 'b1' }] };
  const theirs = { systems: { sliding: { warrantyMonths: 18 } }, benches: [{ id: 'b2' }] };
  const out = mergeSettings(base, mine, theirs);
  assert.equal(out.systems.sliding.note, 'جديد');
  assert.equal(out.systems.sliding.warrantyMonths, 18, 'الرقم اللي جاي من التخزين');
  assert.deepEqual(out.benches, [{ id: 'b2' }], 'مصفوفة مااتغيّرتش هنا بتيجي من التخزين');
  const changed = mergeSettings(base, { ...mine, benches: [{ id: 'b1' }, { id: 'b3' }] }, theirs);
  assert.deepEqual(changed.benches, [{ id: 'b1' }, { id: 'b3' }], 'مصفوفة اتغيّرت هنا هي اللي بتتكتب');
});

ok('من غير خط أساس: التخزين هو اللي بيتكتب زي ما هو', () => {
  const mine = { workshop: { name: 'أ' } };
  const theirs = { workshop: { name: 'ب', phone: '0100' } };
  const out = mergeSettings(null, mine, theirs);
  assert.equal(out.workshop.name, 'أ');
});

console.log(`\n✓ ${pass} اختبار ناجح (دمج الإعدادات)`);
