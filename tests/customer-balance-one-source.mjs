// رصيد العميل من مصدر واحد: صفحة العميل = القايمة = كشف الحساب (customerStatement.closing)
import { customerStatement } from '../statement.js';
const eq = (l, g, e) => { if (JSON.stringify(g) !== JSON.stringify(e)) { console.log('FAIL', l, JSON.stringify(g), JSON.stringify(e)); process.exit(1); } };
const customer = { id: 'c1', name: 'عميل', openingBalance: 500 };
const invoices = [
  { id: 'i1', number: 1, customerId: 'c1', date: '2026-12-01', total: 1140, paid: 0, currency: 'EGP', lines: [{ name: 'بند' }] },
  { id: 'i2', number: 2, customerId: 'c1', date: '2026-12-02', total: 500, paid: 0, currency: 'EGP', lines: [{ name: 'بند' }] }
];
const payments = [
  { id: 'p1', invoiceId: 'i1', customerId: 'c1', amount: 400, date: '2026-12-03', currency: 'EGP', method: 'cash' },
  { id: 'p2', customerId: 'c1', amount: 150, date: '2026-12-04', currency: 'EGP', method: 'cash', note: 'دفعة على الحساب' }
];
const returns = [
  { id: 'r1', kind: 'sale', invoiceId: 'i2', customerId: 'c1', amount: 200, date: '2026-12-05', currency: 'EGP', refund: 'account' },
  { id: 'r2', kind: 'sale', invoiceId: 'i1', customerId: 'c1', amount: 100, date: '2026-12-06', currency: 'EGP', refund: 'cash' }
];
const st = customerStatement({ customer, invoices, payments, returns, orders: [] });
eq('closing', st.closing, 1390);
eq('last row = closing', st.rows[st.rows.length - 1].balance, st.closing);
eq('invoice rows', st.rows.filter((r) => r.kind === 'invoice').length, 2);
eq('payment rows', st.rows.filter((r) => r.kind === 'payment' || r.kind === 'collection').length, 2);
eq('return rows', st.rows.filter((r) => r.kind === 'return').length, 2);
eq('refund row', st.rows.filter((r) => r.kind === 'refund').length, 1);
console.log('ok');

// كارت حساب العميل: كل سطر بيتجمع = الباقي المعروض (سطور الشاشة نفسها)
{
  const st = customerStatement({ customer, invoices, payments, returns, orders: [] });
  const lines = st.totals.invoices - st.totals.returns + st.totals.refundsCash
    - (st.totals.paid + st.totals.collections) + st.opening;
  eq('سطور الكارت = الباقي', Math.round(lines * 100) / 100, st.closing);
}
console.log('ok-card');

// كارت العميل بيرسم من b (البلوك) — استخدام st جوه الماب كان بيكسر الصفحة
{
  const { readFileSync } = await import('node:fs');
  const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  const start = app.indexOf('curBlocks.map((b) => {');
  const card = app.slice(start, app.indexOf("}).join('')", start));
  if (start < 0 || /\bst\.(totals|opening)\b/.test(card)) {
    console.log('FAIL card uses st out of scope'); process.exit(1);
  }
  if (!card.includes('b.totals.paid + b.totals.collections')) { console.log('FAIL paid line'); process.exit(1); }
  console.log('ok-card-scope');
}
