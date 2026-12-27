// «فاتورة بدون بنود» تتحسب من وجود بنود فعلًا — مش من نوع المستند ولا إشارة الإجمالي.
import { invoiceStatus } from '../invoice.js';
const eq = (l, g, e) => { if (g !== e) { console.log('FAIL', l, g, e); process.exit(1); } };
// ١) فاتورة تصحيح ببند ومجموعها سالب: فيها بنود، مفيش علامة
eq('correction-with-line', invoiceStatus({ total: -114, paid: 0, lines: [{ name: 'تصحيح فرق', total: -100 }], extras: [] }), 'paid');
// ٢) فاتورة قديمة بلا بنود وإجمالي صفر: العلامة
eq('old-no-lines', invoiceStatus({ total: 0, paid: 0, lines: [], extras: [] }), 'empty');
// ٣) فاتورة عادية: حالة عادية
eq('normal-unpaid', invoiceStatus({ total: 1140, paid: 0, lines: [{ name: 'بند' }], extras: [] }), 'unpaid');
eq('normal-paid', invoiceStatus({ total: 1140, paid: 1140, lines: [{ name: 'بند' }], extras: [] }), 'paid');
eq('normal-partial', invoiceStatus({ total: 1140, paid: 400, lines: [{ name: 'بند' }], extras: [] }), 'partial');
// ٤) فاتورة فيها بند مصاريف بس ومجموعها صفر: مش «بدون بنود»
eq('extras-only', invoiceStatus({ total: 0, paid: 0, lines: [], extras: [{ name: 'نقل', amount: 0 }] }), 'paid');
console.log('ok');
