// صاحب الورشة مش بيشوف «صافي ضريبة» سالب: مفيش مخرجات = مفيش مستحق،
// والمدخلات الأكبر من المخرجات بتتعرض صفر مع تنبيه إن الفرق مش مسترد.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { taxReport } from '../reports.js';

const src = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');
let pass = 0;
const ok = (n, f) => { f(); pass += 1; console.log('  ✓ ' + n); };

const noOutput = taxReport({ from: '2026-12-01', to: '2026-12-31' }, {
  invoices: [{ date: '2026-12-05', total: 1000, taxAmount: 0, currency: 'EGP' }],
  purchases: [{ date: '2026-12-06', amount: 5000, currency: 'EGP' }]
}, { currency: 'EGP', tax: { rate: 14 } });

ok('مفيش مخرجات: المستحق صفر ومش سالب', () => {
  assert.equal(noOutput.output, 0);
  assert.equal(noOutput.hasOutput, false);
  assert.equal(noOutput.payable, 0, 'لسه بيطلع سالب');
  assert.ok(noOutput.overpaid > 0, 'الفرق مش متسجل');
});

const withOutput = taxReport({ from: '2026-12-01', to: '2026-12-31' }, {
  invoices: [{ date: '2026-12-05', total: 1140, taxAmount: 140, currency: 'EGP' }],
  purchases: [{ date: '2026-12-06', amount: 5000, currency: 'EGP' }]
}, { currency: 'EGP', tax: { rate: 14 } });

ok('مخرجات أقل من المدخلات: المستحق صفر + تنبيه', () => {
  assert.equal(withOutput.hasOutput, true);
  assert.equal(withOutput.payable, 0);
  assert.ok(withOutput.overpaid > 0);
});

const normal = taxReport({ from: '2026-12-01', to: '2026-12-31' }, {
  invoices: [{ date: '2026-12-05', total: 1140, taxAmount: 140, currency: 'EGP' }],
  purchases: [{ date: '2026-12-06', amount: 100, currency: 'EGP' }]
}, { currency: 'EGP', tax: { rate: 14 } });

ok('الحالة العادية زي ما هي', () => {
  assert.ok(normal.payable > 0);
  assert.equal(normal.overpaid, 0);
});

ok('الشاشة بتقول «مفيش مستحق» بدل رقم سالب', () => {
  assert.ok(/if \(!b\.hasOutput\) \{/.test(src), 'مفيش فرع «مفيش مخرجات»');
  assert.ok(/t\('tax\.rep\.noneDue'\)/.test(src), 'مفيش نص «مفيش مستحق»');
  assert.ok(/t\('tax\.rep\.overpaid'/.test(src), 'مفيش تنبيه المدخلات الأكبر');
});

console.log(`\n✓ ${pass} اختبار ناجح (الضريبة ما بتطلعش سالبة)`);
