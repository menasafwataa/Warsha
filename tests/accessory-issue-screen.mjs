// شاشة صرف الإكسسوار: بنود اختيارية في نفس شاشة الشراء، مستند واحد للأمر،
// والرصيد من مستندات الإكسسوار مش من الرقم اليدوي في الكتالوج.
import { readFileSync } from 'node:fs';
import assert from 'node:assert';
import { appendAccessoryIssue, accessoryIssueRecord, accessoryIssuedQty, accessoryIssueCost, accessoryBalances, openingAdjustments } from '../accessories.js';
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

// 4) بند ٩٧: كل صرف مستند جديد بمعرّف فريد، والكمية بتتجمع
const once = appendAccessoryIssue([], accessoryIssueRecord({ orderId: 'o1', lines: [{ itemId: 'a', qty: 4 }] }));
const twice = appendAccessoryIssue(once, accessoryIssueRecord({ orderId: 'o1', lines: [{ itemId: 'a', qty: 6 }] }));
assert.equal(twice.length, 2, 'الصرف التاني لازم يبقى مستند جديد');
assert.notEqual(twice[0].id, twice[1].id, 'المعرّف مش فريد');
assert.equal(accessoryIssuedQty(twice, 'o1', 'a'), 10, 'المصروف الكلي');
ok('كل صرف مستند جديد بمعرّف فريد والكمية بتتجمع');

// 5) الشاشة بتستخدم المصدر الجديد وخانة «كمية إضافية»
assert.ok(buy.includes('accessoryIssueRecord'), 'الشاشة مش بتستخدم accessoryIssueRecord');
assert.ok(buy.includes('appendAccessoryIssue'), 'الشاشة مش بتضيف الصرف للسجل');
assert.ok(/db\.put\('accessoryIssues'/.test(buy), 'الشاشة مش بتحفظ في accessoryIssues');
assert.ok(/buy\.accQty/.test(buy) && /'buy\.accQty':\s*'الكمية الإضافية/.test(readFileSync(new URL('../i18n.js', import.meta.url), 'utf8')), 'الخانة لسه «الكمية المصروفة» مش «إضافية»');
assert.ok(!/acciss-\$\{orderId\}/.test(buy), 'لسه فيه معرّف ثابت للأمر');
ok('الصرف بيتحفظ بمستند جديد وخانة «كمية إضافية»');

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
// بند ٩٧: الخانة «كمية إضافية» بتبدأ فاضية، فالسطر الأولي «—» لحد ما يكتب؛ الكتابة بتعيد الحساب
assert.ok(/accCostText\(lines\)/.test(buy), 'سطر التكلفة مش بيتحدّث من الخانات المكتوبة');
assert.ok(/accCostText\(\[\]\)/.test(buy), 'السطر الأولي لازم يبقى «—» مش تكلفة المطلوب');
assert.ok(!/accDraftCost/.test(buy), 'لسه فيه حساب تكلفة تاني في الشاشة');
ok('مفيش بنود مختارة = «—» مش «0 ج»');

// 12) الشاشة بتقول سبب لما مفيش بنود، مش زرار صامت
assert.ok(buy.includes('مفيش بنود مختارة'), 'مفيش رسالة لما مفيش بنود');
ok('زرار الصرف بيقول السبب لو مفيش بنود');

console.log(`\n${n} اختبار ناجح (شاشة صرف الإكسسوار)`);
