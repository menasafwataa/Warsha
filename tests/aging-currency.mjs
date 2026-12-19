// ٢٦) ممنوع جمع عملتين في أعمار الديون
import assert from 'node:assert/strict';
import { agingReport } from '../aging.js';

const asOf = '2026-12-19';
const inv = [
  { id: 'a', date: '2026-12-01', total: 1000, paid: 0, currency: 'EGP', customer: { name: 'أ' } },
  { id: 'b', date: '2026-12-02', total: 200, paid: 0, currency: 'USD', customer: { name: 'ب' } }
];
const rep = agingReport(inv, [], asOf, [], 'EGP');
assert.equal(rep.mixed, true, 'فواتير بعملتين لازم تتعلّم كـmixed');
assert.equal(rep.totals.total, null, 'مفيش إجمالي واحد يجمع عملتين');
assert.equal(rep.byCurrency.EGP.total, 1000);
assert.equal(rep.byCurrency.USD.total, 200);
assert.equal(rep.byCurrency.EGP.d0, 1000, 'العمر الصح لكل عملة');

// عملة واحدة: نفس الأرقام القديمة زي ما هي
const one = agingReport([inv[0]], [], asOf, [], 'EGP');
assert.equal(one.mixed, false);
assert.equal(one.totals.total, 1000);

// فاتورة من غير عملة بتتحسب بعملة الورشة
const noCur = agingReport([{ id: 'c', date: '2026-12-01', total: 50, paid: 0 }], [], asOf, [], 'EGP');
assert.equal(noCur.byCurrency.EGP.total, 50);

console.log('\n✓ 4 اختبار ناجح (أعمار الديون بعملات)\n');
