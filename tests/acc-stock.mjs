// مخزون الإكسسوار: الرصيد من المستندات، صرف واحد لكل أمر، وسجل حركة بسلسلة.
import { accessoryBalances, accessoryLeft, appendAccessoryIssue, accessoryIssueRecord, accessoryIssuedQty, accessoryMoves, accessoryAvgCost, accessoryValuation, accessoryIssueCost, openingAdjustments } from '../accessories.js';

let pass = 0;
const fails = [];
const ok = (c, n, x = '') => { if (c) pass++; else fails.push(n + (x ? ' — ' + x : '')); };

const docs = {
  deliveries: [{ id: 'd1', itemId: 'ac1', date: '2026-12-10', qty: 100, invoiceNo: 'INV-9', savedAt: '2026-12-10T09:00:00Z' }],
  issues: [{ id: 'i1', orderId: 'o1', date: '2026-12-11', orderLabel: 'أمر #1', lines: [{ itemId: 'ac1', qty: 30 }], savedAt: '2026-12-11T10:00:00Z' }],
  adjustments: [{ id: 'a1', itemId: 'ac1', date: '2026-12-12', qty: -5, note: 'نقص جرد', savedAt: '2026-12-12T09:00:00Z' }]
};
ok(accessoryLeft(docs, 'ac1') === 65, 'الرصيد 100 − 30 − 5 = 65', String(accessoryLeft(docs, 'ac1')));
ok(accessoryLeft(docs, 'nope') === 0, 'صنف مش موجود: صفر');
const b = accessoryBalances(docs)[0];
ok(b.in === 100 && b.out === 35 && b.left === 65, 'وارد/صادر/باقي', `${b.in}/${b.out}/${b.left}`);

// بند ٩٧: كل صرف مستند جديد بمعرّف فريد، والكمية بتتجمع (مش بتستبدل)
let list = appendAccessoryIssue([], accessoryIssueRecord({ orderId: 'o1', lines: [{ itemId: 'ac1', qty: 30 }] }));
list = appendAccessoryIssue(list, accessoryIssueRecord({ orderId: 'o1', lines: [{ itemId: 'ac1', qty: 40 }] }));
ok(list.length === 2, 'صرفين = مستندين', String(list.length));
ok(list[0].id !== list[1].id, 'معرّف فريد لكل صرف', list.map((x) => x.id).join(' / '));
ok(accessoryIssuedQty(list, 'o1', 'ac1') === 70, 'المصروف الكلي 30 + 40 = 70', String(accessoryIssuedQty(list, 'o1', 'ac1')));

// سجل الحركة: سلسلة مقفولة
const mv = accessoryMoves(docs, 'ac1');
ok(mv.rows.map((r) => r.balance).join(',') === '0,100,70,65', 'السلسلة 0 → 100 → 70 → 65', mv.rows.map((r) => r.balance).join(','));
ok(mv.closing === 65, 'آخر رصيد = الرصيد', String(mv.closing));
ok(mv.rows[1].kind === 'استلام' && mv.rows[1].ref === 'INV-9', 'الاستلام بمرجعه');
ok(mv.rows[2].kind === 'صرف' && mv.rows[2].out === 30, 'الصرف خارج 30');

// متوسط التوريد المرجّح: (10×5 + 30×7) / 40 = 6.5
const priced = { deliveries: [
  { id: 'd1', itemId: 'ac1', date: '2026-12-01', qty: 10, unitCost: 5 },
  { id: 'd2', itemId: 'ac1', date: '2026-12-05', qty: 30, unitCost: 7 }
], issues: [], adjustments: [] };
ok(accessoryAvgCost(priced, 'ac1') === 6.5, 'متوسط التوريد المرجّح 6.5', String(accessoryAvgCost(priced, 'ac1')));
ok(accessoryAvgCost(priced, 'other') === null, 'صنف من غير توريد: مش معروف مش صفر');
const val = accessoryValuation(priced);
ok(val.rows[0].value === 260, 'قيمة المخزون 40 × 6.5 = 260', String(val.rows[0].value));
// صرف 10 من 40: تكلفته 65
const withIssue = { ...priced, issues: [{ id: 'i9', orderId: 'o9', lines: [{ itemId: 'ac1', qty: 10 }] }] };
const ic = accessoryIssueCost(withIssue, withIssue.issues[0]);
ok(ic.amount === 65 && ic.known === true, 'تكلفة صرف 10 = 65', String(ic.amount));
// صرف صنف من غير سعر: مش معروفة
const unpriced = { deliveries: [], issues: [{ id: 'i8', orderId: 'o8', lines: [{ itemId: 'ac2', qty: 3 }] }], adjustments: [] };
ok(accessoryIssueCost(unpriced, unpriced.issues[0]).amount === null, 'صرف من غير توريد: التكلفة مش معروفة');

// جرد افتتاحي: الأرقام اليدوية بتتحول لمستند بتاريخ النهارده
const opens = openingAdjustments([{ id: 'ac1', stock: 12 }, { id: 'ac2', stock: 0 }], '2026-12-14');
ok(opens.length === 1 && opens[0].qty === 12, 'جرد افتتاحي للأصناف اللي ليها رقم بس', String(opens.length));
ok(opens[0].date === '2026-12-14', 'بتاريخ النهارده اللي اتبعت', opens[0].date);

if (fails.length) {
  console.error(`\n✗ ${fails.length} اختبار فشل من ${pass + fails.length}`);
  for (const f of fails) console.error('  - ' + f);
  process.exit(1);
}
console.log(`✓ ${pass} اختبار ناجح (مخزون الإكسسوار — النواة)`);
