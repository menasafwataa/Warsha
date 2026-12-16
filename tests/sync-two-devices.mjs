// جهازين بيتبادلوا مستندات كاملة: الطابور بيحفظ نسخة وقت التسجيل،
// والمستند بيوصل للجهاز التاني بنفس محتواه بالحرف (بنود، أرقام، حذف).
import { createSync, createMemoryStore } from '../sync.js';
import { decideOp } from '../server/core.js';

let pass = 0, fail = 0;
const ok = (name, cond, extra='') => { cond ? pass++ : (fail++, console.log('FAIL', name, extra)); };

function makeServer() {
  const docs = new Map(); const changes = []; const seen = new Set(); let seq = 0;
  return {
    docs, changes,
    push({ ops }) {
      const accepted = [], conflicts = [];
      for (const op of ops) {
        if (seen.has(op.id)) { accepted.push(op.id); continue; }
        const cur = docs.get(op.docId) || null;
        const d = decideOp(op, cur ? { hlc: cur.hlc } : null);
        if (d.result === 'applied') {
          docs.set(op.docId, { doc: op.doc, hlc: op.hlc, kind: op.kind, deleted: op.deleted });
          changes.push({ id: op.docId, kind: op.kind, doc: op.doc, hlc: op.hlc, deleted: op.deleted, seq: ++seq });
          accepted.push(op.id);
        } else if (d.result === 'conflict') {
          conflicts.push({ op, serverDoc: cur ? { doc: cur.doc, hlc: cur.hlc } : null, reason: d.reason });
        }
        seen.add(op.id);
      }
      return { accepted, conflicts };
    },
    pull({ cursor }) { return { changes: changes.filter((c) => c.seq > cursor), cursor: seq }; }
  };
}

const server = makeServer();
const transport = { push: async (b) => server.push(b), pull: async (q) => server.pull(q) };
let clock = 1000; const now = () => clock;
const A = createSync({ device: 'devA', store: createMemoryStore(), transport, now });
const B = createSync({ device: 'devB', store: createMemoryStore(), transport, now });

// ١) الطابور بيحفظ نسخة وقت التسجيل — مش مرجع بيتغيّر بعد كده
const order = { id: 'o1', customer: 'وليد', items: [{ name: 'شباك', qty: 1, price: 3000 }], total: 3000 };
A.enqueue({ kind: 'order', docId: 'o1', doc: order });
order.items[0].qty = 9;      // الشاشة عدّلت نفس الكائن بعد ما سجّلت
order.total = 27000;
const queued = A.store.pending()[0];
ok('الطابور محفوظ كنسخة مش مرجع', queued.doc.items[0].qty === 1 && queued.doc.total === 3000,
   JSON.stringify(queued.doc));

clock += 100;
await A.sync();
ok('وصل للسيرفر بالقيمة اللي اتسجلت', server.docs.get('o1').doc.total === 3000);

// ٢) الجهاز التاني بيستلم نفس المحتوى بالحرف
clock += 100;
await B.pull();
const got = B.store.getDoc('o1');
ok('وصل للجهاز التاني', got && got.doc.total === 3000);
ok('البنود وصلت كاملة', got && got.doc.items.length === 1 && got.doc.items[0].name === 'شباك' && got.doc.items[0].price === 3000);

// ٣) تعديل عند B بيرجع لـA
clock += 100;
const bDoc = { ...got.doc, total: 3200, items: [{ ...got.doc.items[0], qty: 2 }] };
B.enqueue({ kind: 'order', docId: 'o1', doc: bDoc });
await B.sync();
clock += 100;
await A.pull();
ok('التعديل رجع لـA', A.store.getDoc('o1').doc.total === 3200 && A.store.getDoc('o1').doc.items[0].qty === 2);

// ٤) الحذف بينتقل
clock += 100;
A.enqueue({ kind: 'order', docId: 'o1', doc: null, deleted: true });
await A.sync();
clock += 100;
const delRes = await B.pull();
ok('الحذف وصل', delRes.applied >= 1 && (B.store.getDoc('o1') === null || B.store.getDoc('o1').deleted === true));

// ٥) الأرقام العربية والكسور بتوصل زي ما هي
clock += 100;
A.enqueue({ kind: 'customer', docId: 'c1', doc: { id: 'c1', name: 'محمود عليان', balance: 11300.75, active: true } });
await A.sync();
clock += 100;
await B.pull();
const c = B.store.getDoc('c1').doc;
ok('الكسر والمنطقي زي ما هما', c.balance === 11300.75 && c.active === true && c.name === 'محمود عليان', JSON.stringify(c));

console.log(`\n${pass} passed, ${fail} failed`);
if (fail) process.exit(1);
