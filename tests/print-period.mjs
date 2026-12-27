// الفترة على الورق: الورقة لازم تقول هي عن أنهي فترة
import assert from 'node:assert/strict';
import { docPeriod } from '../period.js';
import { arDate } from '../model.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('  ✓', name); };

t('من وإلى = فترة كاملة بالتاريخ المقروء', () => {
  const got = docPeriod('2026-12-01', '2026-12-26');
  assert.equal(got, `من ${arDate('2026-12-01')} لـ ${arDate('2026-12-26')}`);
  assert.ok(!got.includes('2026-12'), 'مفيش تاريخ خام على الورق');
});

t('نفس اليوم = تاريخ واحد مش «من … لـ …»', () => {
  assert.equal(docPeriod('2026-12-26', '2026-12-26'), arDate('2026-12-26'));
});

t('من غير «إلى» أو من غير «من»', () => {
  assert.equal(docPeriod('2026-12-01', ''), `من ${arDate('2026-12-01')}`);
  assert.equal(docPeriod('', '2026-12-26'), `لـ ${arDate('2026-12-26')}`);
});

t('تاريخ مش صالح أو فاضي = مفيش سطر فترة (مش تاريخ مخترع)', () => {
  assert.equal(docPeriod('', ''), '');
  assert.equal(docPeriod(null, undefined), '');
  assert.equal(docPeriod('26/12/2026', ''), '');
});

console.log(`print-period: ${pass} ناجح`);
