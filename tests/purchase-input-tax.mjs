// ضريبة المدخلات: الحقيقي من فواتير الشراء المسجلة، والتقديري للباقي بس — وعدد كل نوع.
import { taxReport } from '../reports.js';
import { purchaseInvoiceRecord, purchaseTotalOf } from '../purchases.js';
import { purchaseReturnRecord } from '../returns.js';
const eq = (l, g, e) => { if (JSON.stringify(g) !== JSON.stringify(e)) { console.log('FAIL', l, JSON.stringify(g), JSON.stringify(e)); process.exit(1); } };
const settings = { tax: { rate: 14 } };
const p1 = purchaseInvoiceRecord({ supplierId: 's1', number: 1, date: '2026-12-02', lines: [{ profileSystem: 'mac_jumbo100', role: 'frame', bars: 10, pricePerBar: 100 }], taxRate: 14, taxAmount: 140 });
const p2 = purchaseInvoiceRecord({ supplierId: 's1', number: 2, date: '2026-12-03', lines: [{ profileSystem: 'mac_jumbo100', role: 'frame', bars: 10, pricePerBar: 100 }] });
const p3 = purchaseInvoiceRecord({ supplierId: 's1', number: 3, date: '2026-12-04', lines: [{ profileSystem: 'mac_jumbo100', role: 'frame', bars: 10, pricePerBar: 100 }] });
eq('tax stored', [p1.taxAmount, p1.taxRate], [140, 14]);
eq('no tax default', [p2.taxAmount, p2.taxRate], [0, 0]);
eq('total includes tax', purchaseTotalOf(p1), 1140);
eq('total without tax', purchaseTotalOf(p2), 1000);
const ret = purchaseReturnRecord({ supplierId: 's1', date: '2026-12-05', lines: [{ profileSystem: 'mac_jumbo100', role: 'frame', bars: 2, pricePerBar: 100 }], taxRate: 14, taxAmount: 28 });
eq('return tax', ret.taxAmount, 28);
const docs = { invoices: [], purchases: [p1, p2, p3], returns: [ret] };
const rep = taxReport({ from: '2026-12-01', to: '2026-12-31' }, docs, settings);
eq('real input', rep.inputReal, 140 - 28);
const est = Math.round((2000 - 2000 / 1.14) * 100) / 100;
eq('estimated input', rep.inputEstimatedValue, est);
eq('total input', rep.input, Math.round((112 + est) * 100) / 100);
eq('counts', [rep.purchasesWithTax, rep.purchasesEstimated], [1, 2]);
const rep2 = taxReport({ from: '2026-12-01', to: '2026-12-31' }, { invoices: [], purchases: [p2, p3], returns: [] }, settings);
eq('all estimated', [rep2.inputReal, rep2.purchasesWithTax], [0, 0]);
eq('legacy estimate same', rep2.input, Math.round((2000 - 2000 / 1.14) * 100) / 100);
console.log('ok');

// ٩) رصيد المورد: الفاتورة بتزيد بقيمتها + ضريبتها، والمرتجع بينقص بقيمته + ضريبتها
{
  const { supplierTotals } = await import('../payments.js');
  const { supplierReturnEffect } = await import('../returns.js');
  const inv = purchaseInvoiceRecord({ supplierId: 's1', number: 9, date: '2026-12-10', lines: [{ profileSystem: 'mac_jumbo100', role: 'frame', bars: 10, pricePerBar: 100 }], taxRate: 14, taxAmount: 140 });
  const moves = [{ id: 'm1', kind: 'purchase', amount: purchaseTotalOf(inv), supplierId: 's1', date: '2026-12-10' }];
  const totals = supplierTotals({ openingBalance: 600 }, moves);
  eq('balance after invoice', totals.balance, 1740);
  const full = purchaseReturnRecord({ supplierId: 's1', date: '2026-12-11', lines: [{ profileSystem: 'mac_jumbo100', role: 'frame', bars: 10, pricePerBar: 100 }], taxRate: 14, taxAmount: 140 });
  const eff = supplierReturnEffect(totals, [full], 's1');
  eq('credit return includes tax', eff.credit, 1140);
  eq('balance after full return', eff.balance, 600);
}
console.log('ok-supplier');

// ١٠) كشف المورد: المرتجع سطر في الكشف، وآخر رصيد في الكشف = رصيد الهيدر
{
  const { supplierStatement } = await import('../payments.js');
  const inv = purchaseInvoiceRecord({ supplierId: 's1', number: 11, date: '2026-12-10', lines: [{ profileSystem: 'mac_jumbo100', role: 'frame', bars: 10, pricePerBar: 100 }], taxRate: 14, taxAmount: 140 });
  const moves = [{ id: 'm11', kind: 'purchase', amount: purchaseTotalOf(inv), supplierId: 's1', date: '2026-12-10' }];
  const full = purchaseReturnRecord({ supplierId: 's1', date: '2026-12-12', lines: [{ profileSystem: 'mac_jumbo100', role: 'frame', bars: 10, pricePerBar: 100 }], taxRate: 14, taxAmount: 140 });
  const st = supplierStatement({ id: 's1', openingBalance: 600 }, moves, { returns: [full], supplierId: 's1' });
  eq('statement has the return row', st.rows.filter((r) => r.kind === 'purchaseReturn').length, 1);
  eq('rows count', st.rows.length, 2);
  eq('last row balance', st.rows[st.rows.length - 1].balance, 600);
  eq('header balance equals last row', st.balance, st.rows[st.rows.length - 1].balance);
  eq('credit returns total', st.creditReturns, 1140);
  const st2 = supplierStatement({ id: 's1', openingBalance: 0 }, [...moves, { id: 'm12', kind: 'payment', amount: 500, supplierId: 's1', date: '2026-12-13' }], { returns: [full], supplierId: 's1' });
  eq('running after payment', st2.rows.map((r) => r.balance), [1140, 0, -500]);
}
console.log('ok-statement');
