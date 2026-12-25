// «نسخة أمان» بتتحفظ وبتتشال لوحدها بعد ٧ نسخ = وعد بيروح لوحده.
// القاعدة: نسخ «قبل استرجاع/تصفير/ترقية» مستثناة من حد الـ٧، وبيفضل أحدث ٣ منها.
// والتست بيرجّع النسخة فعلًا ويقارن محتواها — النسخة اللي مش بتترجع مش موجودة.
import assert from 'node:assert/strict';
import { saveSnapshot, listSnapshots, getSnapshot, SNAP_KEEP, SAFETY_KEEP, isSafetyKind } from '../snapshots.js';

let pass = 0;
const ok = (n, f) => { f(); pass += 1; console.log('  ✓ ' + n); };

const payload = (i) => ({ app: 'sanaie-alumetal', version: 1, stores: { orders: [{ id: 'o' + i, number: i, total: 100 * i }], customers: [] } });
const at = (d, h) => new Date(2026, 11, d, h, 0, 0).toISOString();

// نسختين أمان قديمين + ٩ نسخ عادية أحدث
await saveSnapshot(payload(1), { at: at(1, 9), kind: 'before-restore' });
await saveSnapshot(payload(2), { at: at(1, 10), kind: 'before-reset' });
for (let i = 3; i <= 11; i += 1) await saveSnapshot(payload(i), { at: at(i, 9), kind: 'auto' });

const all = await listSnapshots();
const kinds = all.map((s) => s.kind);

ok('نسخة الأمان عاشت بعد ٩ نسخ أحدث منها', () => {
  assert.ok(kinds.includes('before-restore'), 'نسخة ما قبل الاسترجاع اتشالت');
  assert.ok(kinds.includes('before-reset'), 'نسخة ما قبل التصفير اتشالت');
});

ok('الحد ٧ لسه محترم للنسخ العادية', () => {
  assert.equal(all.filter((s) => !isSafetyKind(s.kind)).length, SNAP_KEEP, 'النسخ العادية عدّت الحد');
});

ok('العدد الكلي = ٧ + نسختين أمان', () => {
  assert.equal(all.length, SNAP_KEEP + 2, 'في نسخ زيادة محفوظة');
});

const safety = all.find((s) => s.kind === 'before-restore');
const back = await getSnapshot(safety.id);

ok('نسخة الأمان بترجع فعلًا بنفس المحتوى', () => {
  assert.ok(back && back.stores && back.stores.orders, 'النسخة مش بترجع');
  assert.equal(back.stores.orders[0].id, 'o1');
  assert.equal(back.stores.orders[0].total, 100);
});

// أكتر من ٣ نسخ أمان → يفضل أحدث ٣
for (let i = 0; i < 5; i += 1) await saveSnapshot(payload(20 + i), { at: at(12, i), kind: 'before-restore' });
const a2 = await listSnapshots();
const safeties = a2.filter((s) => s.kind === 'before-restore');

ok(`نسخ الأمان بيتساب منها ${SAFETY_KEEP} بس`, () => {
  assert.equal(safeties.length, SAFETY_KEEP, `العدد ${safeties.length}`);
});

ok('الأقدم من نسخ الأمان هو اللي بيتشال', () => {
  const kept = safeties.map((s) => s.at);
  assert.ok(!kept.includes(at(1, 9)), 'أقدم نسخة أمان لسه موجودة');
  const all3 = [...kept].sort();
  assert.equal(all3[all3.length - 1], at(12, 4), 'أحدث نسخة أمان مش موجودة');
});

ok('النسخ العادية لسه ٧', () => {
  assert.equal(a2.filter((s) => !isSafetyKind(s.kind)).length, SNAP_KEEP);
});

console.log(`  ${pass} checks`);
