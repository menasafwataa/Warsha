// الحالة بتتحسب من نفس مصدر البنود اللي الشاشة بترسم منه.
import { invoiceStatus, invoiceLinesOf } from '../invoice.js';
const eq = (l, g, e) => { if (JSON.stringify(g) !== JSON.stringify(e)) { console.log('FAIL', l, g, e); process.exit(1); } };
eq('new-correction', invoiceStatus({ total: -114, paid: 0, lines: [{ name: 'تصحيح فرق', total: -100 }] }), 'paid');
const oldAdj = { total: -114, paid: 0, taxAmount: -14, adjustmentOf: 'inv-1' };
eq('old-correction-lines', invoiceLinesOf(oldAdj).length, 1);
eq('old-correction-status', invoiceStatus(oldAdj), 'paid');
eq('truly-empty', invoiceStatus({ total: 0, paid: 0, lines: [], extras: [] }), 'empty');
eq('normal', invoiceStatus({ total: 1140, paid: 0, lines: [{ name: 'بند' }] }), 'unpaid');
eq('extras-only', invoiceStatus({ total: 100, paid: 0, lines: [], extras: [{ name: 'نقل', amount: 100 }] }), 'unpaid');
console.log('ok');
