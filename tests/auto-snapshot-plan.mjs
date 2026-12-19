// عيب: النسخة التلقائية بتتحفظ فاضية أول ما البرنامج يفتح (والاسترجاع استبدال كامل)
import assert from 'node:assert/strict';
import { autoSnapshotPlan, payloadTooSmall, snapshotRecordCount } from '../snapshots.js';

const snap = (n) => ({ id: 's1', at: new Date().toISOString(), data: JSON.stringify({ stores: { customers: new Array(n).fill({ id: 'x' }) } }) });

// لسه بيحمّل: ما تحفظش، استنى
assert.equal(autoSnapshotPlan({ loaded: false, localTotal: 23, latest: null }).action, 'wait');
assert.equal(autoSnapshotPlan({ loaded: false, localTotal: 23, latest: snap(2) }).action, 'wait');

// التحميل خلص ومفيش نسخة: اعمل واحدة
assert.equal(autoSnapshotPlan({ loaded: true, localTotal: 23, latest: null }).action, 'take');

// فيه نسخة من النهاردة بس فاضية (٢ سجل) والجهاز فيه ٢٣: تتصلح، مش تتسيب
const today = new Date();
const empty = { id: 's2', at: today.toISOString(), data: JSON.stringify({ stores: { settings: [{}], workshops: [{}] } }) };
const plan = autoSnapshotPlan({ loaded: true, localTotal: 23, latest: empty, today });
assert.equal(plan.action, 'take', 'نسخة فاضية لازم تتعوّض');
assert.equal(plan.reason, 'stale-empty');

// نسخة كاملة من النهاردة: مفيش داعي لواحدة تانية
assert.equal(autoSnapshotPlan({ loaded: true, localTotal: 23, latest: snap(23), today }).action, 'skip');

// نسخة كاملة من امبارح: اعمل واحدة جديدة
const old = new Date(Date.now() - 3 * 86400000).toISOString();
assert.equal(autoSnapshotPlan({ loaded: true, localTotal: 23, latest: { ...snap(23), at: old }, today }).action, 'take');

// الحماية: بايلود أصغر بكتير من اللي في الجهاز ما يتحفظش
assert.equal(payloadTooSmall(23, 2), true);
assert.equal(payloadTooSmall(23, 23), false);
assert.equal(payloadTooSmall(0, 0), false, 'جهاز فاضي: مفيش حاجة تتحفظ ومفيش منع');
assert.equal(snapshotRecordCount(snap(7)), 7);
// listSnapshots بيشيل data وبيحط records — لازم يتقرا صح، وإلا القرار يفتكر كل نسخة فاضية
assert.equal(snapshotRecordCount({ id: 's3', at: today.toISOString(), records: 23 }), 23);
assert.equal(autoSnapshotPlan({ loaded: true, localTotal: 23, latest: { id: 's4', at: today.toISOString(), records: 23 }, today }).action, 'skip');

console.log('\n✓ 9 اختبار ناجح (قرار النسخة التلقائية)\n');
