import assert from 'node:assert/strict';
import { customerStatement } from '../statement.js';
// عميل عليه ١٠٠٠ افتتاحي ومفيش فواتير: الصافي ٠ بس المستحق ١٠٠٠ — الهيدر لازم يقول منين
const st = customerStatement({ customer: { id: 'c1', name: 'عميل', openingBalance: 1000 }, invoices: [], payments: [], returns: [], orders: [] });
assert.equal(st.totals.invoices, 0);
assert.equal(st.totals.net, 0, 'الصافي من غير الافتتاحي');
assert.equal(st.opening, 1000, 'الافتتاحي رقم لوحده');
assert.equal(st.closing, 1000, 'المستحق = الصافي + الافتتاحي');
assert.equal(st.totals.net + st.opening, st.closing, 'اللي فوق بيتجمع على اللي تحت');
console.log('ok');
