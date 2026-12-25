import { customerStatement } from '/workspace/Warsha/statement.js';
// عميل ١٧: افتتاحي ١٬٠٠٠ + فاتورة ٥٠٠ + تحصيل ٣٠٠ ⇒ المستحق ١٬٢٠٠
const st = customerStatement({
  customer: { id: 'c17', name: 'عميل ١٧', openingBalance: 1000 },
  invoices: [{ id: 'i1', number: 1, date: '2026-12-05', total: 500, paid: 0, status: 'unpaid', lines: [] }],
  payments: [{ id: 'p1', date: '2026-12-08', amount: 300, note: 'تحصيل' }],
  returns: [], orders: []
});
console.log(JSON.stringify({
  opening: st.opening, totals: st.totals, closing: st.closing,
  rows: st.rows.map((r) => ({ d: r.date, k: r.kind, debit: r.debit, credit: r.credit, bal: r.balance })),
  check: st.totals.net + st.opening - st.totals.refundsCash
}, null, 1));
