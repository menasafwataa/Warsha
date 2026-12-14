// مخزون الإكسسوار: الرصيد من المستندات، صرف واحد لكل أمر، وسجل حركة بسلسلة.
import { accessoryBalances, accessoryLeft, upsertAccessoryIssue, accessoryMoves } from '../accessories.js';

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

// صرف واحد لكل أمر
let list = upsertAccessoryIssue([], { id: 'i1', orderId: 'o1', lines: [{ itemId: 'ac1', qty: 30 }] });
list = upsertAccessoryIssue(list, { id: 'i2', orderId: 'o1', lines: [{ itemId: 'ac1', qty: 40 }] });
ok(list.length === 1 && list[0].lines[0].qty === 40, 'صرف واحد لكل أمر بالكمية الجديدة', String(list.length));

// سجل الحركة: سلسلة مقفولة
const mv = accessoryMoves(docs, 'ac1');
ok(mv.rows.map((r) => r.balance).join(',') === '0,100,70,65', 'السلسلة 0 → 100 → 70 → 65', mv.rows.map((r) => r.balance).join(','));
ok(mv.closing === 65, 'آخر رصيد = الرصيد', String(mv.closing));
ok(mv.rows[1].kind === 'استلام' && mv.rows[1].ref === 'INV-9', 'الاستلام بمرجعه');
ok(mv.rows[2].kind === 'صرف' && mv.rows[2].out === 30, 'الصرف خارج 30');

if (fails.length) {
  console.error(`\n✗ ${fails.length} اختبار فشل من ${pass + fails.length}`);
  for (const f of fails) console.error('  - ' + f);
  process.exit(1);
}
console.log(`✓ ${pass} اختبار ناجح (مخزون الإكسسوار — النواة)`);
