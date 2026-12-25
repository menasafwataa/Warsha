// إلغاء الفاتورة: الشرط في مكان واحد — والزر بيتعطّل وسبب المنع مكتوب قبله.
import { voidBlockOf } from '../invoice.js';
const eq = (l, g, e) => { if (JSON.stringify(g) !== JSON.stringify(e)) { console.log('FAIL', l, JSON.stringify(g), JSON.stringify(e)); process.exit(1); } };
const inv = { id: 'i1', number: 5, total: 1140 };
eq('clean', voidBlockOf(inv, [], []).blocked, false);
const p1 = { id: 'p1', invoiceId: 'i1', amount: 400, method: 'cash' };
const b2 = voidBlockOf(inv, [p1], []);
eq('paid blocked', b2.blocked, true); eq('paid kind', b2.kind, 'paid'); eq('paid amount', b2.paid, 400);
const r1 = { id: 'r1', kind: 'sale', invoiceId: 'i1', amount: 300 };
const b3 = voidBlockOf(inv, [], [r1]);
eq('return blocked', b3.blocked, true); eq('return kind', b3.kind, 'return'); eq('return amount', b3.returned, 300);
const p2 = { id: 'p2', invoiceId: 'i1', amount: 500, method: 'cheque', chequeStatus: 'pending' };
eq('cheque kind', voidBlockOf(inv, [p2], []).kind, 'cheque');
const b5 = voidBlockOf(inv, [p1, p2], []);
eq('mixed kind', b5.kind, 'paidAndCheque'); eq('mixed cash', b5.paidCash, 400); eq('mixed cheque', b5.pendingCheques, 500);
eq('purchase return ignored', voidBlockOf(inv, [], [{ id: 'r2', kind: 'purchase', invoiceId: 'i1', amount: 900 }]).blocked, false);
eq('other invoice return', voidBlockOf(inv, [], [{ id: 'r3', kind: 'sale', invoiceId: 'i2', amount: 300 }]).blocked, false);
console.log('ok');
