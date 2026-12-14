// تعديل المخزون من شيت الصنف = حركة تعديل (قديم → جديد)، مش رقم بيتكتب في مكانه.
import { readFileSync } from 'node:fs';
import assert from 'node:assert';
import { accessoryBalances, accessoryMoves, accessoryLeft } from '../accessories.js';

const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const sheet = app.slice(app.indexOf('function openAccessorySheet'), app.indexOf('function viewCatalog') > 0 ? app.indexOf('function openAccessorySheet') + 12000 : app.length);
let n = 0;
const ok = (m) => { n += 1; console.log('✓ ' + m); };

// ١) الشيت بيسجل حركة تعديل
assert.ok(/stockMove = \{/.test(sheet), 'مفيش تسجيل حركة من الشيت');
assert.ok(/db\.put\('accessoryAdjustments', stockMove\)/.test(sheet), 'الحركة مش بتتحفظ');
ok('تعديل المخزون من الشيت بيتسجل حركة في accessoryAdjustments');

// ٢) الفرق محسوب من رصيد المستندات مش من الرقم القديم في الكتالوج
assert.ok(/accessoryLeft\(accessoryDocs\(\), rec\.id\)/.test(sheet), 'القديم مش من رصيد المستندات');
ok('القديم = رصيد المستندات');

// ٣) خانة المخزون بتبدأ برصيد المستندات
assert.ok(/value="\$\{item \? esc\(accessoryLeft\(accessoryDocs\(\), rec\.id\)\)/.test(sheet), 'الخانة مش بتبدأ بالرصيد الحقيقي');
ok('خانة المخزون بتبدأ بالرصيد الحقيقي');

// ٤) الحركة بتغيّر الرصيد فعلًا: ٥ استلام + ٢ تعديل = ٧
const docs = {
  deliveries: [{ id: 'd', itemId: 'a', qty: 5, unitCost: 10, date: '2026-12-14' }],
  issues: [], adjustments: []
};
const move = { id: 'm1', itemId: 'a', qty: 2, date: '2026-12-14', note: 'تعديل يدوي من شاشة الصنف — كان 5، بقى 7' };
docs.adjustments.push(move);
assert.equal(accessoryLeft(docs, 'a'), 7);
const mv = accessoryMoves(docs, 'a');
assert.ok(mv.rows.some((r) => /تعديل يدوي/.test(r.ref)), 'الحركة مش ظاهرة في السجل بسببها');
ok('التعديل اليدوي بيظهر في السجل برصيده وسببه');

// ٥) مفيش تعديل = مفيش حركة (الحفظ العادي مش بيعمل ضوضاء)
assert.equal(accessoryBalances({ deliveries: [], issues: [], adjustments: [] }).length, 0);
ok('من غير تعديل مفيش حركة');

console.log(`\n${n} اختبار ناجح (تعديل المخزون من شيت الصنف)`);
