import { DEFAULT_SETTINGS } from '../settings.js';
import {
  saleReturnRecord, purchaseReturnRecord, returnedOfInvoice, returnableOfInvoice,
  netCustomerOutstanding, supplierReturnEffect, stockMovesOfReturns, kindName
} from '../returns.js';
import { stockBalances } from '../stock.js';
import { deliveryRecord, issueRecord } from '../stock.js';
import { customerAccount } from '../invoice.js';
import { supplierTotals } from '../payments.js';

let pass = 0;
const fails = [];
const ok = (c, n, x = '') => { if (c) pass++; else fails.push(n + (x ? ' — ' + x : '')); };
const near = (a, b, t = 0.01) => Math.abs(Number(a) - Number(b)) <= t;
void DEFAULT_SETTINGS;

const invoice = { id: 'inv1', customerId: 'c1', total: 10000, paid: 4000, date: '2026-12-01', number: 1 };
const orders = [{ id: 'o1', customerId: 'c1', invoiceId: 'inv1', date: '2026-12-01' }];

// ===== ١. مرتجع بيع: مستند كامل =====
{
  const r = saleReturnRecord({
    invoiceId: 'inv1', orderId: 'o1', customerId: 'c1', date: '2026-12-05',
    lines: [{ name: 'شباك ١٥٠×١٠٠', qty: 1, amount: 2500 }], reason: 'مقاس غلط', method: 'cash',
    restock: [{ profileSystem: 'mac_jumbo100', role: 'frame', color: 'أبيض', bars: 2 }]
  });
  ok(r.kind === 'sale', 'نوع المستند: مرتجع بيع');
  ok(near(r.amount, 2500), 'مبلغ المرتجع = ٢٥٠٠', String(r.amount));
  ok(r.restock.length === 1 && r.restock[0].bars === 2, 'الأعواد اللي رجعت للمخزون مسجلة');
  ok(kindName('purchase') === 'مرتجع شراء', 'تسمية الأنواع بالعربي');
}

// ===== ٢. ما يترجعش أكتر من الفاتورة =====
{
  const r1 = saleReturnRecord({ invoiceId: 'inv1', customerId: 'c1', lines: [{ name: 'بند', amount: 6000 }] });
  ok(near(returnedOfInvoice([r1], 'inv1'), 6000), 'مجموع مرتجعات الفاتورة = ٦٠٠٠');
  ok(near(returnableOfInvoice(invoice, [r1]), 4000), 'الباقي اللي ينفع يترجع = ٤٠٠٠', String(returnableOfInvoice(invoice, [r1])));
  const r2 = saleReturnRecord({ invoiceId: 'inv1', customerId: 'c1', lines: [{ name: 'بند', amount: 4000 }] });
  ok(near(returnableOfInvoice(invoice, [r1, r2]), 0), 'بعد ما رجع الكل: صفر');
}

// ===== ٣. فلوس العميل: المرتجع بيقلّل اللي عليه =====
{
  // المدفوع بقى من مستند دفعة (٤٠٠٠)، مش رقم مخزّن على الفاتورة
  const acc = customerAccount('c1', orders, [invoice], 0, [{ id: 'p1', date: '2026-12-01', amount: 4000, invoiceId: 'inv1', customerId: 'c1' }]);
  ok(near(acc.outstanding, 6000), 'قبل المرتجع: ١٠٠٠٠ − ٤٠٠٠ = ٦٠٠٠', String(acc.outstanding));
  const ret = saleReturnRecord({ invoiceId: 'inv1', customerId: 'c1', lines: [{ name: 'بند', amount: 2500 }] });
  const net = netCustomerOutstanding(acc, [ret], 'c1');
  ok(near(net.returns, 2500), 'مجموع مرتجعات العميل ٢٥٠٠');
  ok(near(net.outstanding, 3500), 'الباقي على العميل ٣٥٠٠', String(net.outstanding));
}

// ===== ٤. مرتجع شراء: بيطلّع من المخزون وبيقلّل اللي علينا =====
{
  const dlv = [deliveryRecord({ date: '2026-12-01', profileSystem: 'mac_jumbo100', role: 'frame', color: 'أبيض', bars: 10, totalKg: 100, pricePerKg: 210 })];
  const iss = [issueRecord({ orderId: 'o1', lines: [{ profileSystem: 'mac_jumbo100', role: 'frame', color: 'أبيض', bars: 3 }] })];
  const ret = purchaseReturnRecord({
    supplierId: 's1', date: '2026-12-06', terms: 'credit',
    lines: [{ profileSystem: 'mac_jumbo100', role: 'frame', color: 'أبيض', bars: 2, pricePerBar: 1900 }],
    reason: 'عيوب في العود'
  });
  ok(ret.kind === 'purchase' && near(ret.amount, 3800), 'مبلغ مرتجع الشراء = ٢ × ١٩٠٠', String(ret.amount));
  const moves = stockMovesOfReturns([ret]);
  ok(moves.outRows.length === 1 && moves.outRows[0].bars === 2, 'المرتجع بيطلّع عودين من المخزون');
  const bal = stockBalances({ deliveries: dlv, issues: iss, returns: [ret] });
  const row = bal.find((r) => r.role === 'frame' && r.color === 'أبيض');
  ok(row.barsLeft === 10 - 3 - 2, 'الرصيد = ١٠ − ٣ − ٢ = ٥', String(row.barsLeft));
  const st = supplierTotals({ openingBalance: 0 }, [
    { kind: 'purchase', amount: 10000 }, { kind: 'payment', amount: 2000 }
  ]);
  const eff = supplierReturnEffect(st, [ret], 's1');
  ok(near(eff.credit, 3800), 'مرتجع آجل بيقلّل اللي علينا بـ٣٨٠٠');
  ok(near(eff.balance, 8000 - 3800), 'الرصيد بعد المرتجع = ٤٢٠٠', String(eff.balance));
}

// ===== ٥. مرتجع شراء نقدي: المورد رجّع الفلوس =====
{
  const ret = purchaseReturnRecord({ supplierId: 's1', terms: 'cash', lines: [{ profileSystem: 'ps_small', role: 'sash', bars: 1, pricePerBar: 1000 }] });
  const eff = supplierReturnEffect({ balance: 5000 }, [ret], 's1');
  ok(near(eff.cash, 1000) && near(eff.credit, 0), 'النقدي بيتسجل كاش مش بيقلّل الرصيد');
  ok(near(eff.balance, 5000), 'الرصيد ما اتغيرش في النقدي', String(eff.balance));
}

// ===== ٦. مرتجع بيع بيفكّ الوحدة: أعواد بترجع للمخزون =====
{
  const dlv = [deliveryRecord({ date: '2026-12-01', profileSystem: 'mac_jumbo100', role: 'frame', color: 'أبيض', bars: 5 })];
  const ret = saleReturnRecord({
    invoiceId: 'inv1', customerId: 'c1', lines: [{ name: 'بند', amount: 500 }],
    restock: [{ profileSystem: 'mac_jumbo100', role: 'frame', color: 'أبيض', bars: 2 }]
  });
  const bal = stockBalances({ deliveries: dlv, issues: [], returns: [ret] });
  ok(bal[0].barsLeft === 7, 'المخزون زاد ٢ بعد فكّ الوحدة المرتجعة', String(bal[0].barsLeft));
}

if (fails.length) {
  console.error(`\n✗ ${fails.length} اختبار فشل من ${pass + fails.length}`);
  for (const f of fails) console.error('  - ' + f);
  process.exit(1);
}
console.log(`✓ ${pass} اختبار ناجح (مرتجعات)`);
