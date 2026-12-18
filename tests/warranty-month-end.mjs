// الضمان: شهر من ٣١ يناير = ٢٨ فبراير، مش ٣ مارس
import assert from 'node:assert/strict';
import { orderWarranty } from '../model.js';

let pass = 0;
const t = (n, f) => { f(); pass++; console.log('  ✓ ' + n); };

const S = { systems: { sliding: { name: 'سحّاب', warrantyMonths: 1 } } };
const ends = (deliveredAt, months = 1) => orderWarranty(
  { deliveredAt, lines: [{ system: 'sliding' }], material: 'aluminium' },
  { systems: { sliding: { name: 'سحّاب', warrantyMonths: months } } }
).endsAt;

t('٣١ يناير + شهر = ٢٨ فبراير', () => assert.equal(ends('2026-01-31'), '2026-02-28'));
t('٣١ مارس + شهر = ٣٠ أبريل', () => assert.equal(ends('2026-03-31'), '2026-04-30'));
t('٣١ أغسطس + شهر = ٣٠ سبتمبر', () => assert.equal(ends('2026-08-31'), '2026-09-30'));
t('٣١ ديسمبر + شهر = ٣١ يناير', () => assert.equal(ends('2026-12-31'), '2027-01-31'));
t('سنة كاملة من ٢٩ فبراير ٢٠٢٨ = ٢٨ فبراير ٢٠٢٩', () => assert.equal(ends('2028-02-29', 12), '2029-02-28'));
t('يوم عادي مايتغيرش', () => assert.equal(ends('2026-05-15'), '2026-06-15'));

console.log(`\n✓ ${pass} اختبار ناجح (نهاية الضمان)`);
