// سجل نسخ التصميم: ٢٠ نسخة لكل تصميم، الأقدم بتتشال، ومقارنة أي نسختين
import assert from 'node:assert/strict';
import { addRevision, revisionsOf, compareRevisions, snapshotOf } from '../designlog.js';

let pass = 0;
const t = (n, f) => { f(); pass++; console.log('  ✓', n); };
const rev = (orderId, at, w) => ({
  at, orderId, by: 'ورشة', kind: 'edit',
  snapshot: snapshotOf({ units: [{ id: 'u1', system: 'sliding', widthCm: w, heightCm: 140 }], rooms: [] })
});
const add = (log, r, opts) => addRevision(log, r, opts);

t('٢١ نسخة لأمر واحد = ٢٠ بس، والأقدم اتشالت', () => {
  let log = [];
  let last = null;
  for (let i = 1; i <= 21; i++) { last = add(log, rev('o1', `2026-12-${String(i).padStart(2, '0')}T10:00:00.000Z`, 100 + i)); log = last.log; }
  const mine = revisionsOf(log, 'o1');
  assert.equal(mine.length, 20);
  assert.equal(last.pruned, 1);
  // الأقدم (اليوم ١) اتشال
  assert.ok(!mine.some((r) => String(r.at).startsWith('2026-12-01')));
  assert.ok(mine.some((r) => String(r.at).startsWith('2026-12-21')));
});

t('الحد لكل أمر لوحده — أمر تاني مش بيتأثر', () => {
  let log = [];
  log = add(log, rev('o2', '2026-11-01T10:00:00.000Z', 90)).log;
  for (let i = 1; i <= 21; i++) log = add(log, rev('o1', `2026-12-${String(i).padStart(2, '0')}T10:00:00.000Z`, 100 + i)).log;
  assert.equal(revisionsOf(log, 'o2').length, 1, 'نسخة الأمر التاني اتشالت');
  assert.equal(revisionsOf(log, 'o1').length, 20);
});

t('النسخ مرتبة الأحدث الأول', () => {
  let log = [];
  for (let i = 1; i <= 3; i++) log = add(log, rev('o1', `2026-12-0${i}T10:00:00.000Z`, 100 + i)).log;
  const mine = revisionsOf(log, 'o1');
  assert.ok(String(mine[0].at) > String(mine[1].at));
});

t('مقارنة نسختين: الفرق بين العرضين', () => {
  let log = [];
  const a = add(log, rev('o1', '2026-12-01T10:00:00.000Z', 100)); log = a.log;
  const b = add(log, rev('o1', '2026-12-02T10:00:00.000Z', 160)); log = b.log;
  const cmp = compareRevisions(log, b.entry.id, a.entry.id);
  assert.ok(cmp, 'المقارنة رجعت فاضي');
  assert.equal(cmp.diff.length, 1);
  assert.equal(cmp.diff[0].label, 'العرض سم');
  assert.equal(String(cmp.diff[0].from), '100');
  assert.equal(String(cmp.diff[0].to), '160');
  // الترتيب مش مهم: الأقدم/الأحدث بيتحددوا بالتاريخ
  assert.equal(cmp.from.id, a.entry.id);
  assert.equal(cmp.to.id, b.entry.id);
});

t('نسختين زي بعض = مفيش فرق', () => {
  let log = [];
  const a = add(log, rev('o1', '2026-12-01T10:00:00.000Z', 100)); log = a.log;
  const b = add(log, rev('o1', '2026-12-02T10:00:00.000Z', 100)); log = b.log;
  const cmp = compareRevisions(log, a.entry.id, b.entry.id);
  assert.equal(cmp.diff.length, 0);
});

t('مقارنة بمعرّف مش موجود = فاضي مش كراش', () => {
  const log = [add([], rev('o1', '2026-12-01T10:00:00.000Z', 100)).entry];
  assert.equal(compareRevisions(log, log[0].id, 'nope'), null);
});

console.log(`\n${pass} اختبار ناجح (نسخ التصميم)`);
