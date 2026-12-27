// شاشة حركة صنف الإكسسوار: استلام + تسوية + سجل حركة، والرصيد من المستندات.
import { readFileSync } from 'node:fs';
import assert from 'node:assert';
import { accessoryBalances, accessoryMoves, accessoryAvgCost, accessoryValuation } from '../accessories.js';

const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const scr = app.slice(app.indexOf('function viewAccessory'), app.indexOf('function openAccessorySheet'));
let n = 0;
const ok = (m) => { n += 1; console.log('✓ ' + m); };

// 1) الشاشة ليها مسار وبتفتح من كارت الصنف
assert.ok(app.includes('/^\\/accessory\\/([^/]+)$/') && app.includes('=> viewAccessory(m[1])'), 'مفيش مسار #/accessory/<id>');
assert.ok(app.includes('href="#/accessory/${esc(it.id)}"'), 'مفيش لينك من كارت الصنف');
ok('مسار الشاشة ولينك من كارت الصنف');

// 2) الاستلام والتسوية بيكتبوا في المخازن الصح
assert.ok(/db\.put\('accessoryDeliveries'/.test(scr), 'الاستلام مش بيكتب في accessoryDeliveries');
assert.ok(/db\.put\('accessoryAdjustments'/.test(scr), 'التسوية مش بتكتب في accessoryAdjustments');
ok('الاستلام والتسوية بيتسجلوا في مخازنهم');

// 3) الكميات بتتقري بـaccQty (بتفهم ٤٢٠٠) مش Number
assert.ok(/accQty\(\$\('#acRcvQty'/.test(scr), 'كمية الاستلام مش بتقرا بـaccQty');
assert.ok(/accQty\(\$\('#acAdjQty'/.test(scr), 'كمية التسوية مش بتقرا بـaccQty');
assert.ok(!/Number\(\$\('#acRcvQty'/.test(scr), 'لسه فيه Number على خانة كمية');
ok('الكميات بتتفهم بالعربي (٤٢٠٠)');

// 4) التاريخ من خانة يوم/شهر/سنة مش تاريخ ثابت
assert.ok(/dmyField\('accrcv', todayISO\(\)/.test(scr), 'تاريخ الاستلام مش من dmyField');
assert.ok(/dmyField\('accadj', todayISO\(\)/.test(scr), 'تاريخ التسوية مش من dmyField');
ok('التواريخ من خانة يوم/شهر/سنة');

// 5) مفيش «0» جاهز في خانات الشاشة
assert.ok(!/value="0"/.test(scr), 'فيه خانة بقيمة 0 جاهزة');
ok('مفيش صفر جاهز في الخانات');

// 6) متوسط التكلفة والتقييم بيقولوا «مش معروف» لو مفيش توريد بسعر
// (الاتنين اسم مذكّر: متوسط · تقييم — «مش معروفة» كانت غلط في المطابقة)
assert.ok(/avg == null \? 'مش معروف'/.test(scr), 'متوسط التكلفة مش بيتعامل مع المجهول');
assert.ok(/val == null \? 'مش معروف'/.test(scr), 'التقييم مش بيتعامل مع المجهول');
ok('المجهول «مش معروف» مش صفر');

// 7) الاستلام بيزوّد الرصيد والتسوية السالبة بتنقصه
const docs = {
  deliveries: [{ id: 'd1', itemId: 'a', qty: 50, unitCost: 12, date: '2026-12-14' }],
  issues: [],
  adjustments: [{ id: 'j1', itemId: 'a', qty: -5, date: '2026-12-14', note: 'تالف' }]
};
assert.equal(accessoryBalances(docs).find((b) => b.itemId === 'a').left, 45);
ok('استلام ٥٠ وتسوية −٥ = الرصيد ٤٥');

// 8) سجل الحركة: سطرين والرصيد بعد كل حركة
const mv = accessoryMoves(docs, 'a');
assert.equal(mv.rows.length, 3, 'لازم صف افتتاحي + حركتين');
assert.equal(mv.closing, 45);
ok('سجل الحركة بيرجّع الرصيد النهائي ٤٥');

// 9) استلام من غير سعر: متوسط التكلفة مش معروف، والتقييم كمان
const noPrice = { deliveries: [{ id: 'd2', itemId: 'b', qty: 10, unitCost: null, date: '2026-12-14' }], issues: [], adjustments: [] };
assert.equal(accessoryAvgCost(noPrice, 'b'), null);
const val = accessoryValuation(noPrice);
assert.equal(val.rows.find((r) => r.itemId === 'b').value, null);
assert.deepEqual(val.unknownItems, ['b']);
ok('استلام من غير سعر: التكلفة والتقييم «مش معروفة»');

// ٩ب) سجل الحركة بوحدة الصنف مش «عود»
assert.ok(!/moveQty\(/.test(scr), 'السجل بيستخدم moveQty (كلمة «عود») بدل وحدة الصنف');
assert.ok(/arDigits\(r\.balance\)/.test(scr), 'الرصيد مش مكتوب بوحدة الصنف');
ok('سجل الحركة بوحدة الصنف (قطعة/متر)');

// ٩ج) التقييم في شاشة المخزون: من نفس المستندات، والمجهول «مش معروفة»
assert.ok(/accessoryValuation\(accessoryDocs\(\)\)/.test(app), 'التقييم مش بيقرأ من accessoryDocs');
assert.ok(app.includes('تقييم مخزون الإكسسوار'), 'كارت التقييم مش في شاشة المخزون');
assert.ok(/قيمته مش معروفة/.test(app), 'الأصناف المجهولة مش معلّمة');
ok('تقييم مخزون الإكسسوار في شاشة المخزون');

// 10) كل دالة إكسسوار مستخدمة في app.js لازم تكون مستوردة — عيب «accessoryMoves is not defined» طلع لايف
{
  const imp = (app.match(/import \{([^}]*)\} from '\.\/accessories\.js'/) || [])[1] || '';
  const used = new Set([...app.matchAll(/\b(accessory[A-Z][A-Za-z]*|upsertAccessoryIssue|openingAdjustments)\s*\(/g)].map((m) => m[1]));
  const local = (f) => new RegExp('(function\\s+' + f + '\\s*\\(|const\\s+' + f + '\\s*=)').test(app);
  const missing = [...used].filter((f) => !local(f) && !new RegExp('\\b' + f + '\\b').test(imp));
  assert.deepEqual(missing, [], 'دوال مستخدمة ومش مستوردة: ' + missing.join(', '));
  ok('كل دوال الإكسسوار المستخدمة مستوردة');
}

console.log(`\n${n} اختبار ناجح (حركة صنف الإكسسوار)`);
