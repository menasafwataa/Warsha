// نسخ الرسم للتصميم: السعر بيدخل في النسخة، والفرق بيتلخص بالكلام، والنسخة بتشيل التصميم كامل للرجوع.
import { snapshotOf, diffSnapshots, summarize, addRevision, revisionsOf } from '../designlog.js';

let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log('✗ ' + m); } };

const a = snapshotOf({ units: [{ id: 'u1', widthCm: 150, heightCm: 150 }], pricePerM2: 3500, total: 7350 });
const b = snapshotOf({ units: [{ id: 'u1', widthCm: 150, heightCm: 150 }], pricePerM2: 4000, total: 8400 });

ok(a.price.pricePerM2 === 3500 && a.price.total === 7350, 'النسخة بتشيل سعر المتر والإجمالي');
const d = diffSnapshots(a, b);
ok(d.some((x) => x.field === 'pricePerM2'), 'تغيير سعر المتر بيتسجل كتغيير');
ok(d.some((x) => x.field === 'total'), 'تغيير الإجمالي بيتسجل كتغيير');
ok(/سعر المتر: 3500 → 4000/.test(summarize(d)), 'الملخص بيقول السعر من كام لكام');
ok(diffSnapshots(a, snapshotOf({ units: [{ id: 'u1', widthCm: 150, heightCm: 150 }], pricePerM2: 3500, total: 7350 })).length === 0,
  'نفس الحالة = مفيش نسخة');

const res = addRevision([], { at: '2026-12-18T09:00:00Z', orderId: 'design:d1', kind: 'create', changes: d, snapshot: a, designSnapshot: { id: 'd1', pricing: { pricePerM2: 3500 } } });
ok(res.entry.designSnapshot && res.entry.designSnapshot.id === 'd1', 'النسخة بتحفظ التصميم كامل للرجوع');
ok(res.entry.summary.includes('سعر المتر'), 'النسخة المحفوظة فيها ملخص الفرق');

const log = [res.entry, { ...res.entry, id: 'rev2', orderId: 'design:d2' }];
ok(revisionsOf(log, 'design:d1').length === 1, 'نسخ كل تصميم منفصلة عن التانية');

console.log(fail ? `✗ ${fail} فشل من ${pass + fail}` : `✓ ${pass} اختبار ناجح`);
process.exit(fail ? 1 : 0);
