// صرف المخزون: مستند لكل صرف بمعرّف فريد، والكمية اللي بتتصرف = الفرق بين
// اللي الخطة بتطلبه واللي اتصرف قبل كده (مش الكمية كلها تاني، ومش استبدال بيضيّع الصرف الأول).
import { upsertIssue, issueLinesFromPlan, issuedForOrder, issueRecord } from '../stock.js';

let pass = 0;
const fails = [];
const ok = (c, n, x = '') => { if (c) pass++; else fails.push(n + (x ? ' — ' + x : '')); };

const a = { id: 'i1', orderId: 'o1', lines: [{ bars: 4 }] };
const b = { id: 'i2', orderId: 'o1', lines: [{ bars: 4 }] };
const other = { id: 'i3', orderId: 'o2', lines: [{ bars: 2 }] };

let list = upsertIssue([], a);
ok(list.length === 1, 'أول صرف: مستند واحد');
list = upsertIssue(list, b);
ok(list.length === 2, 'صرف تاني بمعرّف جديد: مستند تاني (مش استبدال)', String(list.length));
list = upsertIssue(list, { ...b, lines: [{ bars: 9 }] });
ok(list.length === 2 && list[1].lines[0].bars === 9, 'نفس المعرّف: بيتحدّث مش بيتكرر', String(list.length));
list = upsertIssue([...list, other], { id: 'i4', orderId: 'o1', lines: [{ bars: 4 }] });
ok(list.length === 4 && list.some((x) => x.orderId === 'o2'), 'أمر تاني ما يتلمسش');

// المثال المقاس: صرف ٦ ثم صرف ٤ = ١٠ اتصرفوا، والرصيد ١٠ من ٢٠
const plan = { rows: [{ profileSystem: 'p1', role: 'frame', color: 'أبيض', barsNeeded: 10, barLengthMm: 6000 }] };
const first = issueLinesFromPlan(plan, new Map());
ok(first.length === 1 && first[0].bars === 10, 'أول صرف: الكمية الكاملة ١٠', String(first[0].bars));
const docs = [{ orderId: 'o1', lines: [{ profileSystem: 'p1', role: 'frame', color: 'أبيض', bars: 6 }] }];
const second = issueLinesFromPlan(plan, issuedForOrder(docs, 'o1'));
ok(second.length === 1 && second[0].bars === 4, 'تاني صرف: الفرق بس (٤)', String(second[0].bars));
const all = issuedForOrder([...docs, { orderId: 'o1', lines: second }], 'o1');
ok(all.get('p1|frame|أبيض') === 10, 'إجمالي اللي اتصرف ١٠ مش ٦ ولا ١٦', String(all.get('p1|frame|أبيض')));
ok(issueLinesFromPlan(plan, all).length === 0, 'بعد ما اتصرف كله: مفيش صرف زيادة');

// المعرّف فريد لكل مستند
const r1 = issueRecord({ orderId: 'o5', lines: [{ profileSystem: 'p1', role: 'frame', bars: 1 }] });
const r2 = issueRecord({ orderId: 'o5', lines: [{ profileSystem: 'p1', role: 'frame', bars: 1 }] });
ok(r1.id !== r2.id, 'معرّفين مختلفين لنفس الأمر', r1.id + ' / ' + r2.id);

if (fails.length) {
  console.error(`\n✗ ${fails.length} اختبار فشل من ${pass + fails.length}`);
  for (const f of fails) console.error('  - ' + f);
  process.exit(1);
}
console.log(`✓ ${pass} اختبار ناجح (صرف واحد لكل أمر)`);
