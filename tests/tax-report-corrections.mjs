// قسم الضريبة لازم يشمل فواتير التصحيح (ضريبة سالبة) — نفس المصدر اللي بيحسب المبيعات.
import { taxReport } from '../reports.js';
const eq = (l, g, e) => { if (JSON.stringify(g) !== JSON.stringify(e)) { console.log('FAIL', l, g, e); process.exit(1); } };
const settings = { tax: { rate: 14, number: '1' }, workshop: { taxNumber: '1' } };
const invoices = [
  { id: 'a', number: 3, date: '2026-12-01', total: 1140, taxAmount: 140, taxRate: 14, lines: [{ name: 'بند' }] },
  { id: 'b', number: 10, date: '2026-12-02', total: 1026, taxAmount: 126, taxRate: 14, lines: [{ name: 'بند' }] },
  { id: 'c', number: 13, date: '2026-12-03', total: -114, taxAmount: -14, taxRate: 14, lines: [{ name: 'تصحيح فرق' }], adjustmentOf: 'a' },
  { id: 'd', number: 14, date: '2026-12-04', total: -114, taxAmount: -14, taxRate: 14, lines: [{ name: 'تصحيح فرق' }], adjustmentOf: 'a' }
];
const docs = { invoices, returns: [], purchases: [] };
const rep = taxReport({ from: '2026-12-01', to: '2026-12-31' }, docs, settings);
const one = rep.groups ? [...rep.groups.values()][0] : rep;
eq('output includes corrections', one.outputGross, 140 + 126 - 14 - 14);
eq('count includes corrections', one.invoicesWithTax, 4);
eq('gross includes corrections', one.salesGross, 1140 + 1026 - 114 - 114);
console.log('ok');
