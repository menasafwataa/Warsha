// فرق الفاتورة على أساس واحد: أمر ١٠٠٠ · فاتورة ١١٤٠ (ضريبة ١٤٠) · خصم ١٠٠ ⇒ الفرق −١١٤
import { invoiceDeltaOf, splitDeltaGross } from '../invoice-delta.js';
const eq = (l, g, e) => { if (JSON.stringify(g) !== JSON.stringify(e)) { console.log('FAIL', l, g, e); process.exit(1); } };
const inv = { id: 'i1', number: 1, total: 1140, taxAmount: 140, taxRate: 14 };
const order = { id: 'o1', total: 900 };
eq('discount-after-invoice', invoiceDeltaOf(order, [inv], inv), -114);
eq('no-change', invoiceDeltaOf({ total: 1000 }, [inv], inv), 0);
eq('increase', invoiceDeltaOf({ total: 1100 }, [inv], inv), 114);
// ورقة الفرق تحمل سطر ضريبة: ١١٤ شامل ⇒ ١٠٠ صافي + ١٤ ضريبة
eq('split-discount', splitDeltaGross(-114, 14), { net: -100, tax: -14, gross: -114, rate: 14 });
eq('split-add', splitDeltaGross(114, 14), { net: 100, tax: 14, gross: 114, rate: 14 });
// بدون ضريبة: الفرق = الفرق زي ما هو
const invNoTax = { id: 'i2', number: 2, total: 1000, taxAmount: 0, taxRate: 0 };
eq('no-tax', invoiceDeltaOf({ total: 900 }, [invNoTax], invNoTax), -100);
// ورقة فرق قديمة (قبل الإصلاح) اتكتبت شامل من غير ضريبة: رقمها −٢٤٠ شامل ⇒ صافي −٢١٠٫٥٣
// فالعميل اتحسب عليه ٩٠٠ بدل ١٠٢٦ ⇒ الفرق التصحيحي +١٢٦
const oldAdj = { id: 'a1', total: -240, taxAmount: 0, taxRate: 0, adjustmentOf: 'i1' };
eq('with-old-adjustment', invoiceDeltaOf({ total: 900 }, [inv, oldAdj], inv), 126);
console.log('ok');
