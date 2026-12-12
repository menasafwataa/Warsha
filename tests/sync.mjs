// المزامنة: جهازين، نت مقطوع، تعارض على مستند فلوس، وعدم تكرار العمليات.
import { createClock, compareHlc, hlcToString, parseHlc } from '../hlc.js';
import { createSync, createMemoryStore, isMoneyKind } from '../sync.js';
import { decideOp } from '../server/core.js';

let pass = 0, fail = 0;
const ok = (name, cond) => { cond ? pass++ : (fail++, console.log('FAIL', name)); };

// ===== HLC =====
let t = 1000;
const a = createClock('devA', () => t);
const b = createClock('devB', () => t);
const h1 = a.send();
t = 1000; const h2 = b.send();
ok('same wall clock different node', compareHlc(h1, h2) !== 0);
const later = a.send();
ok('local increments', compareHlc(later, h1) > 0);
const r = b.recv(later);
ok('recv moves forward', compareHlc(r, later) > 0);
ok('string sortable', hlcToString(later) < hlcToString(r));
ok('parse roundtrip', parseHlc(hlcToString(later)).node === 'devA');

// ===== سيرفر في الذاكرة (نفس قرار السيرفر الحقيقي) =====
function makeServer() {
  const docs = new Map();
  const changes = [];
  const seen = new Set();
  let seq = 0;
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
    pull({ cursor }) {
      return { changes: changes.filter((c) => c.seq > cursor), cursor: seq };
    }
  };
}

const server = makeServer();
let offline = false;
const transport = {
  push: async (b) => { if (offline) throw new Error('offline'); return server.push(b); },
  pull: async (q) => { if (offline) throw new Error('offline'); return server.pull(q); }
};

let clock = 5000;
const now = () => clock;
const devA = createSync({ device: 'devA', store: createMemoryStore(), transport, now });
const devB = createSync({ device: 'devB', store: createMemoryStore(), transport, now });

// ١) تعديل أوف لاين: بيتسجل محليًا وبيفضل في الطابور
offline = true;
devA.enqueue({ kind: 'measure', docId: 'm1', doc: { id: 'm1', widthCm: 120 } });
ok('offline local apply', devA.store.getDoc('m1').doc.widthCm === 120);
const off = await devA.sync();
ok('offline reported', off.offline === true);
ok('queued after offline', devA.store.pending().length === 1);

// ٢) النت رجع: بيترفع
offline = false;
clock += 100;
const on = await devA.sync();
ok('pushed after online', on.pushed === 1);
ok('queue empty', devA.store.pending().length === 0);
ok('server has doc', server.docs.get('m1').doc.widthCm === 120);

// ٣) إعادة الإرسال مش بتعمل نسخة تانية (idempotent)
const again = await devA.push();
ok('no duplicate push', again.pushed === 0);

// ٤) الجهاز التاني بيسحب
clock += 100;
const pulled = await devB.pull();
ok('devB pulled', pulled.applied === 1 && devB.store.getDoc('m1').doc.widthCm === 120);

// ٥) تعارض على مستند فلوس: الاتنين عدّلوا من نفس نقطة البداية
clock += 100;
devA.enqueue({ kind: 'invoice', docId: 'inv1', doc: { id: 'inv1', total: 1000 } });
await devA.sync();
clock += 100;
await devB.pull(); // devB عنده نفس النسخة
ok('devB base', devB.store.getDoc('inv1').doc.total === 1000);
offline = true;
clock += 100;
devA.enqueue({ kind: 'invoice', docId: 'inv1', doc: { id: 'inv1', total: 1200 } }); // تعديل محلي على A
clock += 100;
devB.enqueue({ kind: 'invoice', docId: 'inv1', doc: { id: 'inv1', total: 1500 } }); // تعديل محلي على B
offline = false;
await devA.sync();
const bSync = await devB.sync();
ok('devB conflict detected', bSync.conflicts >= 1);
const c = devB.store.conflicts.find((x) => x.docId === 'inv1');
ok('both versions kept', c && c.local.doc.total === 1500 && c.server.doc.total === 1200);
ok('server still has A version (no merge)', server.docs.get('inv1').doc.total === 1200);

// ٦) حل التعارض: اختيار النسخة المحلية
const idx = devB.store.conflicts.indexOf(c);
const resolved = devB.resolveConflict(idx, 'local');
ok('conflict resolved local', resolved && devB.store.getDoc('inv1').doc.total === 1500);
const flush = await devB.sync();
ok('resolution pushed', flush.pushed >= 1 && server.docs.get('inv1').doc.total === 1500);

// ٧) مستند عادي: الأحدث يفوز من غير تعارض
clock += 100;
devA.enqueue({ kind: 'note', docId: 'n1', doc: { id: 'n1', text: 'قديم' } });
await devA.sync();
clock += 100;
await devB.pull();
clock += 100;
devB.enqueue({ kind: 'note', docId: 'n1', doc: { id: 'n1', text: 'جديد' } });
const nb = await devB.sync();
ok('note no conflict', nb.conflicts === 0);
ok('note updated', server.docs.get('n1').doc.text === 'جديد');

ok('money kinds guarded', isMoneyKind('invoice') && isMoneyKind('order') && !isMoneyKind('measure'));

console.log(`\n${pass} passed, ${fail} failed`);
if (fail) process.exit(1);
