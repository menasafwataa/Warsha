// الجرد بيخص مستودع واحد: عدّ فرع مايخصمش من الرئيسي، والتسوية بتفضل على نفس المستودع.
import { readFileSync } from 'node:fs';
import assert from 'node:assert';
import { countRecord, adjustmentsFromCount, countDiff } from '../inventory.js';
import { stockBalances } from '../stock.js';

let n = 0;
const ok = (m) => { n += 1; console.log('✓ ' + m); };

// ١) مستند الجرد شايل المستودع، والتسوية كمان
const c = countRecord({ date: '2026-12-14', lines: [{ profileSystem: 'mac_jumbo100', role: 'frame', color: 'أبيض', counted: 6 }], warehouseId: 'wh-branch' });
assert.equal(c.warehouseId, 'wh-branch');
const adj = adjustmentsFromCount(c, [{ profileSystem: 'mac_jumbo100', role: 'frame', color: 'أبيض', barsLeft: 8 }]);
assert.equal(adj.length, 1);
assert.equal(adj[0].bars, -2);
assert.equal(adj[0].warehouseId, 'wh-branch', 'التسوية ضاعت من غير مستودع');
ok('مستند الجرد والتسوية شايلين المستودع');

// ٢) من غير مستودع = الرئيسي
assert.equal(countRecord({ date: '2026-12-14', lines: [] }).warehouseId, 'wh-main');
ok('الافتراضي المستودع الرئيسي');

// ٣) السيناريو الحقيقي: ١٠ عود في الرئيسي، تحويل ٤ للفرع
const docs = {
  deliveries: [{ id: 'd1', profileSystem: 'mac_jumbo100', role: 'frame', color: 'أبيض', bars: 10, date: '2026-12-14' }],
  issues: [], offcuts: [], returns: [], adjustments: [],
  stockTransfers: [{ id: 't1', fromId: 'wh-main', toId: 'wh-branch', date: '2026-12-14', lines: [{ profileSystem: 'mac_jumbo100', role: 'frame', color: 'أبيض', bars: 4 }] }]
};
const main = stockBalances({ ...docs, warehouseId: 'wh-main' });
const branch = stockBalances({ ...docs, warehouseId: 'wh-branch' });
const all = stockBalances(docs);
assert.equal(main[0].barsLeft, 6);
assert.equal(branch[0].barsLeft, 4);
assert.equal(all[0].barsLeft, 10);
ok('التحويل: الرئيسي 6 · الفرع 4 · المجموع 10');

// ٤) جرد الرئيسي باللي فيه فعلًا (6) = مفيش فرق. لو قارن بالمجموع كان هيطلع −4 غلط
const cntMain = countRecord({ date: '2026-12-14', lines: [{ profileSystem: 'mac_jumbo100', role: 'frame', color: 'أبيض', counted: 6 }], warehouseId: 'wh-main' });
assert.equal(adjustmentsFromCount(cntMain, main).length, 0, 'جرد صحبي طلّع تسوية');
assert.equal(countDiff(main, cntMain)[0].difference, 0);
assert.equal(countDiff(all, cntMain)[0].difference, -4, 'المقارنة بالمجموع بتطلّع فرق غلط');
ok('جرد الرئيسي بيقارن برصيد الرئيسي مش بالمجموع');

// ٥) تسوية الرئيسي ما بتلمسش الفرع
const cntBad = countRecord({ date: '2026-12-14', lines: [{ profileSystem: 'mac_jumbo100', role: 'frame', color: 'أبيض', counted: 5 }], warehouseId: 'wh-main' });
const a2 = adjustmentsFromCount(cntBad, main);
const docs2 = { ...docs, adjustments: a2 };
assert.equal(stockBalances({ ...docs2, warehouseId: 'wh-main' })[0].barsLeft, 5);
assert.equal(stockBalances({ ...docs2, warehouseId: 'wh-branch' })[0].barsLeft, 4, 'تسوية الرئيسي غيّرت الفرع');
ok('تسوية الرئيسي بتغيّر الرئيسي بس');

// ٦) الشاشة بتستخدم رصيد المستودع المختار
const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
assert.ok(/stockBalances\(stockDocs\(\{ warehouseId: countWhId \}\)\)/.test(app), 'الشاشة لسه بتحسب الجرد على المجموع');
assert.ok(/countRecord\(\{ date: todayISO\(\), lines, warehouseId: countWhId \}\)/.test(app), 'الجرد مش بيتحفظ بمستودعه');
assert.ok(/adjustmentsFromCount\(count, cntBal\)/.test(app), 'التسوية لسه على رصيد المجموع');
ok('شاشة المخزون بتحسب الجرد على المستودع المختار');

console.log(`\n${n} اختبار ناجح (جرد لكل مستودع)`);
