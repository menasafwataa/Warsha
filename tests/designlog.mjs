// نسخة الرسم: الفرق بين نسختين، السجل، والاسترجاع.
import { snapshotOf, diffSnapshots, summarize, addRevision, revisionsOf, revisionById, shouldLog } from '../designlog.js';

let pass = 0, fail = 0;
const ok = (n, c) => { c ? pass++ : (fail++, console.log('FAIL', n)); };

const order = (units, extra = {}) => ({ id: 'o1', units, ...extra });

// مفيش تغيير
const s1 = snapshotOf(order([{ id: 'u1', system: 'sliding', widthCm: 120, heightCm: 200, count: 1 }]));
ok('no diff same', diffSnapshots(s1, s1).length === 0);
ok('shouldLog false', shouldLog([]) === false);

// تغيير عرض
const s2 = snapshotOf(order([{ id: 'u1', system: 'sliding', widthCm: 150, heightCm: 200, count: 1 }]));
const d2 = diffSnapshots(s1, s2);
ok('width changed', d2.length === 1 && d2[0].field === 'widthCm' && d2[0].from === 120 && d2[0].to === 150);
ok('summary has arrow', summarize(d2).includes('120') && summarize(d2).includes('150'));

// تغيير القطاع واللون
const s3 = snapshotOf(order([{ id: 'u1', system: 'sliding', widthCm: 150, heightCm: 200, count: 1, profileSystem: 'ps5600', color: 'أبيض' }]));
const d3 = diffSnapshots(s2, s3);
ok('two changes', d3.length === 2);
ok('labels arabic', d3.some((x) => x.label === 'القطاع') && d3.some((x) => x.label === 'اللون'));

// إضافة وحدة وشيل وحدة
const s4 = snapshotOf(order([
  { id: 'u1', system: 'sliding', widthCm: 150, heightCm: 200, count: 1 },
  { id: 'u2', system: 'door', widthCm: 90, heightCm: 210, count: 1 }
]));
const d4 = diffSnapshots(s2, s4);
ok('unit added', d4.some((x) => x.field === 'unit' && x.to === 'اتضافت'));
const d5 = diffSnapshots(s4, s2);
ok('unit removed', d5.some((x) => x.field === 'unit' && x.to === 'اتشالت'));

// الغرف والتخطيط
const s6 = snapshotOf(order([], { rooms: [{ id: 'r1', name: 'غرفة', widthCm: 400, depthCm: 300 }], layout: { a: 1 } }));
const s7 = snapshotOf(order([], { rooms: [{ id: 'r1', name: 'غرفة', widthCm: 400, depthCm: 300 }, { id: 'r2', name: 'مطبخ', widthCm: 300, depthCm: 200 }], layout: { a: 2 } }));
const d6 = diffSnapshots(s6, s7);
ok('rooms diff', d6.some((x) => x.field === 'rooms' && x.from === 1 && x.to === 2));
ok('layout diff', d6.some((x) => x.field === 'layout'));

// السجل
let log = [];
log = addRevision(log, { at: '2026-12-12T09:00:00Z', orderId: 'o1', by: 'منى', changes: d2 }).log;
log = addRevision(log, { at: '2026-12-12T10:00:00Z', orderId: 'o1', by: 'مينا', changes: d3 }).log;
log = addRevision(log, { at: '2026-12-12T11:00:00Z', orderId: 'o2', by: 'مينا', changes: d4 }).log;
ok('log newest first', log[0].orderId === 'o2');
ok('revisions of order', revisionsOf(log, 'o1').length === 2);
ok('revisions sorted', revisionsOf(log, 'o1')[0].by === 'مينا');
ok('summary auto', revisionsOf(log, 'o1')[0].summary.includes('القطاع'));
ok('revision by id', revisionById(log, log[0].id).orderId === 'o2');
ok('unknown id null', revisionById(log, 'nope') === null);

// الحد الأقصى للسجل
let big = [];
for (let i = 0; i < 60; i++) big = addRevision(big, { at: new Date(2026, 0, 1, 0, i).toISOString(), orderId: 'o1', changes: d2 }, { maxPerOrder: 50 }).log;
ok('log capped', big.length === 50);

// نسخة السجل بتشيل snapshot للاسترجاع
const withSnap = addRevision([], { at: '2026-12-12T12:00:00Z', orderId: 'o1', changes: d2, snapshot: s1 }).log;
ok('snapshot kept', withSnap[0].snapshot.units[0].widthCm === 120);

console.log(`\n${pass} passed, ${fail} failed`);
if (fail) process.exit(1);
