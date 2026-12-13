// المستودعات: أرصدة لكل مستودع، والتحويل بينهم مستند مش تعديل رقم.
import { warehousesOf, warehouseName, warehouseRecord, stockTransferRecord, transferProblems, transferBars, MAIN_WAREHOUSE_ID } from '../warehouses.js';
import { stockBalances } from '../stock.js';

let pass = 0;
const fails = [];
const ok = (c, n, x = '') => { if (c) pass++; else fails.push(n + (x ? ' — ' + x : '')); };

const P = { profileSystem: 'mac_jumbo100', role: 'frame', color: 'أبيض' };
const ws = 'ws-main';

// ١) المستودع الرئيسي موجود دايمًا
{
  const list = warehousesOf([], ws);
  ok(list.length === 1 && list[0].id === MAIN_WAREHOUSE_ID, 'الرئيسي بيتولد لوحده', JSON.stringify(list));
  ok(warehouseName(list, MAIN_WAREHOUSE_ID) === 'المستودع الرئيسي', 'اسمه');
  const rec = warehouseRecord({ name: 'مخزن الحديد', workshopId: ws });
  ok(rec.id && rec.name === 'مخزن الحديد' && rec.workshopId === ws, 'مستودع جديد');
  const list2 = warehousesOf([rec], ws);
  ok(list2.length === 2, 'الرئيسي + الجديد', String(list2.length));
  ok(warehousesOf([rec], 'other').length === 1, 'مستودعات الفرع التاني منفصلة');
}

// ٢) أرصدة لكل مستودع
{
  const deliveries = [
    { id: 'd1', kind: 'delivery', date: '2026-12-01', bars: 10, ...P, warehouseId: MAIN_WAREHOUSE_ID },
    { id: 'd2', kind: 'delivery', date: '2026-12-02', bars: 6, ...P, warehouseId: 'wh-shop' },
    { id: 'd3', kind: 'delivery', date: '2026-12-03', bars: 4, ...P }   // قديم من غير مستودع
  ];
  const issues = [{ id: 'i1', orderId: 'o1', date: '2026-12-04', lines: [{ ...P, bars: 2 }], warehouseId: 'wh-shop' }];
  const main = stockBalances({ deliveries, issues, warehouseId: MAIN_WAREHOUSE_ID });
  const shop = stockBalances({ deliveries, issues, warehouseId: 'wh-shop' });
  const all = stockBalances({ deliveries, issues });
  ok(main[0].barsIn === 14, 'الرئيسي: ١٠ + ٤ (اللي من غير مستودع)', String(main[0].barsIn));
  ok(main[0].barsLeft === 14, 'الرئيسي مفيش صرف', String(main[0].barsLeft));
  ok(shop[0].barsIn === 6 && shop[0].barsOut === 2 && shop[0].barsLeft === 4, 'مخزن الفرع ٦ − ٢ = ٤', `${shop[0].barsIn}/${shop[0].barsOut}/${shop[0].barsLeft}`);
  ok(all[0].barsIn === 20 && all[0].barsLeft === 18, 'من غير فلتر = الكل', `${all[0].barsIn}/${all[0].barsLeft}`);
}

// ٣) التحويل: بيطلع من المصدر ويدخل للوجهة، والمجموع ثابت
{
  const deliveries = [{ id: 'd1', kind: 'delivery', date: '2026-12-01', bars: 10, ...P, warehouseId: MAIN_WAREHOUSE_ID }];
  const tr = stockTransferRecord({ fromId: MAIN_WAREHOUSE_ID, toId: 'wh-shop', date: '2026-12-05', lines: [{ ...P, bars: 3 }] });
  ok(transferProblems(tr).length === 0, 'تحويل سليم', transferProblems(tr).join(','));
  ok(transferBars(tr) === 3, 'عدد الأعواد', String(transferBars(tr)));
  const main = stockBalances({ deliveries, stockTransfers: [tr], warehouseId: MAIN_WAREHOUSE_ID });
  const shop = stockBalances({ deliveries, stockTransfers: [tr], warehouseId: 'wh-shop' });
  const all = stockBalances({ deliveries, stockTransfers: [tr] });
  ok(main[0].barsLeft === 7, 'المصدر ١٠ − ٣ = ٧', String(main[0].barsLeft));
  ok(shop[0].barsLeft === 3, 'الوجهة ٣', String(shop[0].barsLeft));
  ok(all[0].barsLeft === 10, 'المجموع ما اتغيرش', String(all[0].barsLeft));
}

// ٤) الأخطاء
{
  ok(transferProblems(stockTransferRecord({ fromId: 'a', toId: 'a', lines: [{ ...P, bars: 1 }] })).includes('same'), 'نفس المستودع');
  ok(transferProblems(stockTransferRecord({ fromId: 'a', lines: [{ ...P, bars: 1 }] })).includes('to'), 'مفيش وجهة');
  ok(transferProblems(stockTransferRecord({ fromId: 'a', toId: 'b', lines: [] })).includes('lines'), 'مفيش بنود');
  ok(stockTransferRecord({ fromId: 'a', toId: 'b', lines: [{ ...P, bars: 0 }, { ...P, bars: -2 }] }).lines.length === 0, 'الكميات الصفر والسالب بتتشال');
}

if (fails.length) {
  console.error(`\n✗ ${fails.length} اختبار فشل من ${pass + fails.length}`);
  for (const f of fails) console.error('  - ' + f);
  process.exit(1);
}
console.log(`✓ ${pass} اختبار ناجح (مستودعات)`);
