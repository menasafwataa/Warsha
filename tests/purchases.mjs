import { purchaseInvoiceRecord, purchaseLine, deliveriesOfPurchase, purchasesSummary, nextPurchaseNumber } from '../purchases.js';
import { deliveryRecord, stockBalances } from '../stock.js';

let pass = 0;
const fails = [];
const ok = (c, n, x = '') => { if (c) pass++; else fails.push(n + (x ? ' — ' + x : '')); };
const near = (a, b, t = 0.01) => Math.abs(Number(a) - Number(b)) <= t;

{
  const inv = purchaseInvoiceRecord({
    supplierId: 's1', number: 1, date: '2026-12-10', terms: 'credit',
    lines: [
      { profileSystem: 'mac_jumbo100', role: 'frame', color: 'أبيض', bars: 10, totalKg: 105, pricePerKg: 210 },
      { profileSystem: 'mac_jumbo100', role: 'sash', color: 'أبيض', bars: 5, pricePerBar: 1500 }
    ]
  });
  ok(inv.lines.length === 2, 'الفاتورة فيها سطرين');
  ok(near(inv.amount, 22050 + 7500), 'المبلغ = ٢٢٠٥٠ + ٧٥٠٠', String(inv.amount));
  ok(inv.bars === 15 && near(inv.kg, 105), 'عدد الأعواد والكيلو');
  ok(inv.missingPrices === 0, 'مفيش سطور ناقصة سعر');
}

{
  const inv = purchaseInvoiceRecord({
    supplierId: 's1', lines: [{ profileSystem: 'ps_small', role: 'frame', bars: 3 }]
  });
  ok(inv.amount === null, 'سطر بدون سعر → مبلغ الفاتورة مش متسجل (مش صفر)');
  ok(inv.missingPrices === 1, 'وبيقول فيه سطر ناقص سعر');
  ok(inv.lines.length === 1 && inv.lines[0].bars === 3, 'السطر بيتسجل بعدده');
  const empty = purchaseInvoiceRecord({ lines: [{ bars: 0 }] });
  ok(empty.lines.length === 0, 'السطر الفاضي بيتشال');
}

{
  const inv = purchaseInvoiceRecord({
    supplierId: 's1', number: 2, date: '2026-12-11', terms: 'credit',
    lines: [{ profileSystem: 'mac_jumbo100', role: 'frame', color: 'أبيض', bars: 10, totalKg: 100, pricePerKg: 210 }]
  });
  const dlv = deliveriesOfPurchase(inv, { makeDelivery: deliveryRecord }).map((d) => ({ ...d, workshopId: 'ws' }));
  ok(dlv.length === 1 && dlv[0].bars === 10, 'كل سطر فاتورة بقى توريد في المخزون');
  ok(dlv[0].supplierId === 's1' && dlv[0].date === inv.date, 'التوريد واخد المورد والتاريخ');
  const bal = stockBalances({ deliveries: dlv });
  ok(bal[0].barsIn === 10, 'المخزون زاد ١٠ أعواد من الفاتورة', String(bal[0].barsIn));
  ok(near(bal[0].kgIn, 100), 'الكيلو دخل المخزون', String(bal[0].kgIn));
}

{
  const list = [
    purchaseInvoiceRecord({ number: 1, date: '2026-12-01', lines: [{ profileSystem: 'a', bars: 2, pricePerBar: 100 }] }),
    purchaseInvoiceRecord({ number: 2, date: '2026-12-05', lines: [{ profileSystem: 'a', bars: 3, pricePerBar: 100 }] })
  ];
  const s = purchasesSummary(list);
  ok(s.count === 2 && near(s.total, 500), 'ملخص فواتير الشراء: ٢ فاتورة بـ٥٠٠', String(s.total));
  ok(nextPurchaseNumber(list) === 3, 'رقم الفاتورة الجاي = ٣');
  ok(s.invoices[0].number === 2, 'الأحدث الأول');
}

if (fails.length) {
  console.error(`\n✗ ${fails.length} اختبار فشل من ${pass + fails.length}`);
  for (const f of fails) console.error('  - ' + f);
  process.exit(1);
}
console.log(`✓ ${pass} اختبار ناجح (فواتير الشراء)`);
