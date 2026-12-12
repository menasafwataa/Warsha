// النسخ المحلية: آخر ٧ بس، والتحذير بعد ٧ أيام، والاسترجاع بيرجّع نفس البيانات.
import { saveSnapshot, listSnapshots, latestSnapshot, getSnapshot, deleteSnapshot, daysSince, needsAutoSnapshot, backupWarning, SNAP_KEEP } from '../snapshots.js';

let pass = 0, fail = 0;
const ok = (n, c) => { c ? pass++ : (fail++, console.log('FAIL', n)); };

const payload = (i) => ({ app: 'sanaie-alumetal', version: 1, stores: { orders: [{ id: 'o' + i }], customers: [] } });

// حفظ ٩ نسخ → بيفضل ٧
for (let i = 1; i <= 9; i++) {
  await saveSnapshot(payload(i), { at: new Date(2026, 11, i, 9, 0, 0).toISOString(), kind: 'auto' });
}
const all = await listSnapshots();
ok('keeps only 7', all.length === SNAP_KEEP);
ok('newest first', new Date(all[0].at) > new Date(all[all.length - 1].at));
ok('records counted', all[0].records === 1);
const latest = await latestSnapshot();
ok('latest is day 9', new Date(latest.at).getDate() === 9);

// استرجاع نسخة قديمة بترجّع نفس البيانات
const old = all[all.length - 1];
const data = await getSnapshot(old.id);
ok('restore payload', data && data.stores.orders[0].id === 'o3');

// الحذف
await deleteSnapshot(old.id);
ok('deleted', (await listSnapshots()).length === SNAP_KEEP - 1);

// الأيام
const today = new Date(2026, 11, 12);
ok('daysSince today', daysSince(new Date(2026, 11, 12, 8, 0, 0).toISOString(), today) === 0);
ok('daysSince 3 days', daysSince(new Date(2026, 11, 9).toISOString(), today) === 3);
ok('daysSince null', daysSince(null, today) === null);
ok('needsAuto when none', needsAutoSnapshot(null, today) === true);
ok('no auto same day', needsAutoSnapshot({ at: new Date(2026, 11, 12, 7, 0, 0).toISOString() }, today) === false);
ok('auto next day', needsAutoSnapshot({ at: new Date(2026, 11, 11, 7, 0, 0).toISOString() }, today) === true);

// التحذير
ok('warn when none', backupWarning(null, { today }).show === true);
ok('warn at 7', backupWarning({ at: new Date(2026, 11, 5).toISOString() }, { today }).show === true);
ok('no warn at 3', backupWarning({ at: new Date(2026, 11, 9).toISOString() }, { today }).show === false);

console.log(`\n${pass} passed, ${fail} failed`);
if (fail) process.exit(1);
