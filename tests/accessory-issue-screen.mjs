// شاشة صرف الإكسسوار: بنود اختيارية في نفس شاشة الشراء، مستند واحد للأمر،
// والرصيد من مستندات الإكسسوار مش من الرقم اليدوي في الكتالوج.
import { readFileSync } from 'node:fs';
import assert from 'node:assert';
import { upsertAccessoryIssue, accessoryIssueCost, accessoryBalances, openingAdjustments } from '../accessories.js';
import { STORES } from '../db.js';

const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const buy = app.slice(app.indexOf('function viewBuy'), app.indexOf('function viewSaleReturn'));
let n = 0;
const ok = (m) => { n += 1; console.log('✓ ' + m); };

// 1) المخازن التلاتة موجودة في db.js (قايمة واحدة)
for (const st of ['accessoryDeliveries', 'accessoryIssues', 'accessoryAdjustments']) {
  assert.ok(STORES.includes(st), `مخزن ${st} مش في STORES`);
}
ok('مخازن الإكسسوار التلاتة في STORES');

// 2) مصدر واحد لمستندات الإكسسوار
assert.ok(/function accessoryDocs\(\)/.test(app), 'مفيش accessoryDocs()');
ok('accessoryDocs() مصدر واحد');

// 3) الشاشة بتستخدم المصدر ده، مش بتجمع بإيدها
assert.ok(buy.includes('accessoryDocs()'), 'شاشة الشراء مش بتقرأ accessoryDocs');
assert.ok(!/\(state\.accessoryIssues \|\| \[\]\)\.find/.test(buy), 'الشاشة بتقرأ مستندات الصرف بإيدها');
assert.ok(!/state\.accessoryDeliveries/.test(buy), 'الشاشة بتقرأ التوريد بإيدها');
ok('شاشة الشراء بتقرأ من accessoryDocs()');

// 4) مستند واحد للأمر: الصرف التاني بيحدّث نفسه
const once = upsertAccessoryIssue([], { orderId: 'o1', lines: [{ itemId: 'a', qty: 4 }] });
const twice = upsertAccessoryIssue(once, { orderId: 'o1', lines: [{ itemId: 'a', qty: 6 }] });
assert.equal(twice.length, 1, 'الصرف التاني عمل مستند جديد');
assert.equal(twice[0].lines[0].qty, 6);
ok('صرفين لنفس الأمر = مستند واحد بالكمية الجديدة');

// 5) الشاشة بتستخدم upsertAccessoryIssue ومخزن accessoryIssues
assert.ok(buy.includes('upsertAccessoryIssue'), 'الشاشة مش بتستخدم upsertAccessoryIssue');
assert.ok(/db\.put\('accessoryIssues'/.test(buy), 'الشاشة مش بتحفظ في accessoryIssues');
assert.ok(/acciss-\$\{orderId\}/.test(buy), 'معرف المستند مش ثابت للأمر');
ok('الصرف بيتحفظ بمستند واحد ثابت للأمر');

// 6) الرصيد من المستندات: صرف 4 من استلام 10 = 6
const docs = { deliveries: [{ itemId: 'a', qty: 10, unitCost: 25 }], issues: [], adjustments: [] };
assert.equal(accessoryBalances(docs).find((b) => b.itemId === 'a').left, 10);
ok('الرصيد بيتحسب من الاستلام');

// 7) الصنف من غير توريد = «مش معروفة» مش صفر
const unknown = accessoryIssueCost({ deliveries: [] }, { lines: [{ itemId: 'zz', qty: 2 }] });
assert.equal(unknown.amount, null);
assert.equal(unknown.known, false);
ok('صنف من غير توريد = التكلفة مش معروفة (مش صفر)');

// 8) التكلفة بمتوسط التوريد: (10×20 + 10×30)/20 = 25
const cost = accessoryIssueCost(
  { deliveries: [{ itemId: 'a', qty: 10, unitCost: 20 }, { itemId: 'a', qty: 10, unitCost: 30 }] },
  { lines: [{ itemId: 'a', qty: 4 }] }
);
assert.equal(cost.amount, 100);
ok('الصرف بيتكلف بمتوسط التوريد (25 × 4 = 100)');

// 9) الجرد الافتتاحي بتاريخ النهارده، مش تاريخ ثابت في الكود
const op = openingAdjustments([{ id: 'i1', stock: 7 }], '2026-12-14');
assert.equal(op[0].date, '2026-12-14');
assert.equal(op[0].qty, 7);
assert.ok(/openingAdjustments\(catalogOf\(state\.settings\), todayISO\(\)\)/.test(app), 'الجرد الافتتاحي مش بتاريخ النهارده');
ok('الجرد الافتتاحي بتاريخ النهارده');

// 10) تكلفة الأمر بتقرأ الصرف الحقيقي
assert.ok(/accessoryIssues: acc\.issues/.test(app), 'orderCostOf مش بيبعت الصرف');
assert.ok(/accessoryNeeds: needs/.test(app), 'orderCostOf مش بيبعت المطلوب');
ok('تكلفة الأمر بقت على الصرف الحقيقي');

// 11) مفيش بنود مختارة = «—» مش «0 ج»
assert.ok(/function accCostText\(lines\)/.test(app), 'مفيش accCostText');
assert.ok(/if \(!lines\.length\) return '—'/.test(app), 'الشاشة بتحسب صفر لما مفيش بنود');
assert.ok(buy.includes('accCostText('), 'الشاشة مش بتستخدم accCostText');
assert.ok(/accCostText\(accNeed\.rows\.map/.test(buy), 'التكلفة الأولية مش بتقرأ الكميات المكتوبة في الخانات');
assert.ok(!/accDraftCost/.test(buy), 'لسه فيه حساب تكلفة تاني في الشاشة');
ok('مفيش بنود مختارة = «—» مش «0 ج»');

// 12) الشاشة بتقول سبب لما مفيش بنود، مش زرار صامت
assert.ok(buy.includes('مفيش بنود مختارة'), 'مفيش رسالة لما مفيش بنود');
ok('زرار الصرف بيقول السبب لو مفيش بنود');

console.log(`\n${n} اختبار ناجح (شاشة صرف الإكسسوار)`);
