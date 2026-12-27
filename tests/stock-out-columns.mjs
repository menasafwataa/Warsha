// جدول الرصيد بيفرّق بين صرف لأوامر الشغل ومرتجع للمورد: كل خروج معروف طالع من فين،
// وسطر الصنف لازم يتجمع من أعمدته: وارد + تسوية/تحويل − صرف − مرتجع = باقي.
import { stockBalances, deliveryRecord, issueRecord } from '../stock.js';
import { MAIN_WAREHOUSE_ID } from '../warehouses.js';

let pass = 0;
const fails = [];
const ok = (c, n, x = '') => { if (c) pass++; else fails.push(n + (x ? ' — ' + x : '')); };

const P = { profileSystem: 'mac_jumbo100', role: 'frame', color: 'أبيض' };

const dlv = [deliveryRecord({ date: '2026-12-10', bars: 10, totalKg: 100, ...P })];
const iss = [issueRecord({ orderId: 'o1', lines: [{ ...P, bars: 6 }] })];
const purchaseReturn = [{ id: 'r1', kind: 'purchase', date: '2026-12-11', lines: [{ ...P, bars: 2 }] }];

// ١) التوريد داخل، والصرف والمرتجع خارج — كل واحد في عموده
{
  const r = stockBalances({ deliveries: dlv, issues: iss, returns: purchaseReturn })[0];
  ok(r.barsGoodsIn === 10, 'وارد = التوريد ١٠', String(r.barsGoodsIn));
  ok(r.barsIssued === 6, 'صرف لأوامر = ٦', String(r.barsIssued));
  ok(r.barsToSupplier === 2, 'مرتجع للمورد = ٢', String(r.barsToSupplier));
  ok(r.barsOut === 8, 'إجمالي الخارج = ٦ + ٢ = ٨', String(r.barsOut));
  ok(r.barsLeft === 2, 'باقي = ١٠ − ٦ − ٢ = ٢', String(r.barsLeft));
  ok(r.barsGoodsIn + r.barsAdjIn + r.barsTransferIn - r.barsAdjOut - r.barsTransferOut
    - r.barsIssued - r.barsToSupplier === r.barsLeft, 'السطر بيتجمع من أعمدته');
}

// ٢) تسوية الجرد: الزيادة داخلة والنقص خارج، والاتنين مش صرف ولا مرتجع
{
  const adj = [
    { id: 'a1', date: '2026-12-12', bars: 3, ...P },
    { id: 'a2', date: '2026-12-12', bars: -1, ...P }
  ];
  const r = stockBalances({ deliveries: dlv, issues: iss, returns: purchaseReturn, adjustments: adj })[0];
  ok(r.barsAdjIn === 3 && r.barsAdjOut === 1, 'الجرد: +٣ داخل و−١ خارج', `${r.barsAdjIn}/${r.barsAdjOut}`);
  ok(r.barsIssued === 6 && r.barsToSupplier === 2, 'التسوية مش بتتحسب صرف ولا مرتجع مورد');
  ok(r.barsLeft === 4, 'باقي = ١٠ + ٣ − ١ − ٦ − ٢ = ٤', String(r.barsLeft));
  ok(r.barsGoodsIn + r.barsAdjIn + r.barsTransferIn - r.barsAdjOut - r.barsTransferOut
    - r.barsIssued - r.barsToSupplier === r.barsLeft, 'السطر بيتجمع من أعمدته بعد التسوية');
}

// ٣) التحويل بين المخازن: بيطلع من المصدر ويدخل للوجهة، ومش صرف
{
  const tr = [{ id: 't1', fromId: MAIN_WAREHOUSE_ID, toId: 'wh-shop', date: '2026-12-13', lines: [{ ...P, bars: 2 }] }];
  const all = stockBalances({ deliveries: dlv, issues: iss, stockTransfers: tr });
  ok(all.length === 1, 'التحويل مش بيفتح صنف جديد', String(all.length));
  ok(all[0].barsTransferOut === 2 && all[0].barsTransferIn === 2, 'داخل وخارج الاتنين ٢', `${all[0].barsTransferIn}/${all[0].barsTransferOut}`);
  ok(all[0].barsIssued === 6 && all[0].barsToSupplier === 0, 'التحويل مش صرف لأمر ولا مرتجع مورد');
  ok(all[0].barsLeft === 4, 'الرصيد الكلي ما اتغيرش بالتحويل', String(all[0].barsLeft));
  const main = stockBalances({ deliveries: dlv, issues: iss, stockTransfers: tr, warehouseId: MAIN_WAREHOUSE_ID })[0];
  ok(main.barsTransferOut === 2 && main.barsTransferIn === 0 && main.barsLeft === 2, 'المصدر خرج منه ٢', JSON.stringify(main));
}

// ٤) مرتجع العميل اللي بيرجّع للمخزن: بضاعة داخلة، مش صرف بالسالب
{
  const saleReturn = [{ id: 'sr1', kind: 'sale', date: '2026-12-14', restock: [{ ...P, bars: 1 }] }];
  const r = stockBalances({ deliveries: dlv, issues: iss, returns: saleReturn })[0];
  ok(r.barsGoodsIn === 11, 'وارد = ١٠ + ١ مرتجع عميل', String(r.barsGoodsIn));
  ok(r.barsIssued === 6, 'الصرف ما اتغيرش', String(r.barsIssued));
  ok(r.barsLeft === 5, 'باقي = ١١ − ٦ = ٥', String(r.barsLeft));
}

console.log(`stock-out-columns: ${pass} passed, ${fails.length} failed`);
for (const f of fails) console.log('  ✗ ' + f);
process.exit(fails.length ? 1 : 0);
