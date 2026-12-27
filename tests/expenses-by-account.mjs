import { rangeReport } from '../reports.js';
import assert from 'node:assert/strict';
// مصروفين: ٣٠٠ من الخزنة و٣٠٠ من البنك + مبيعات ١٠٠٠ صافي → صافي ٤٠٠
const accounts = [
  { id: 'cash1', name: 'الخزنة', kind: 'cash' },
  { id: 'bank1', name: 'البنك', kind: 'bank' }
];
const expenses = [
  { id: 'e1', date: '2026-12-10', amount: 300, accountId: 'cash1', category: 'نقل' },
  { id: 'e2', date: '2026-12-11', amount: 300, accountId: 'bank1', category: 'كهربا' }
];
const invoices = [{ id: 'i1', date: '2026-12-12', total: 1000, paid: 1000, status: 'paid', lines: [], payments: [{ amount: 1000, date: '2026-12-12', accountId: 'cash1' }] }];
const r = rangeReport({ from: '2026-12-01', to: '2026-12-31' }, { invoices, payments: [], expenses, treasuryAccounts: accounts, baseCurrency: 'EGP' });
const e = r.expensesByAccount;
assert.equal(e.total, 600, 'إجمالي المصروف ٦٠٠');
assert.equal(e.cash, 300, 'الخزنة ٣٠٠');
assert.equal(e.bank, 300, 'البنك ٣٠٠');
assert.equal(e.other, 0, 'مفيش حساب تاني');
assert.equal(e.cash + e.bank + e.other, e.total, 'الثلاثة بيتجمعوا على الإجمالي');
console.log('ok', JSON.stringify(e));
