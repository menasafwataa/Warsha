// المزامنة: التطبيق شغال أوف لاين دايمًا، وده اللي بيربطه بالسحابة لما النت يرجع.
//
// القواعد:
//  • كل تعديل بيتسجل محليًا الأول (سجل عمليات op-log) — الشاشة مش بتستنى نت.
//  • كل عملية ليها id ثابت، فإعادة الإرسال بعد انقطاع مش بتعمل نسخة تانية (idempotent).
//  • الترتيب بـHLC (hlc.js)، والتعديل بيتطبق لو وقته أحدث من اللي على السيرفر.
//  • **مستندات الفلوس مش بتتدمج**: لو نفس المستند اتعدل على جهازين من نفس نقطة البداية،
//    السيرفر بيرفض العملية ويرجّعها «تعارض»، والتطبيق بيحفظ النسختين ويستنى قرار الورشة.
//    مفيش أي دمج تلقائي لأرقام فلوس أو كميات مخزون.
//  • الأرصدة بتتحسب من المستندات، فالمزامنة مش بتكتب رصيد جاهز في أي مكان.

import { createClock, compareHlc, hlcToString, parseHlc } from './hlc.js';

/** أنواع المستندات اللي بيتعامل معاها النظام كوثائق فلوس (مفيش دمج). */
export const MONEY_KINDS = new Set([
  'quote', 'order', 'invoice', 'receipt', 'purchase', 'purchaseOrder',
  'payment', 'treasury', 'stockMove', 'return', 'payroll', 'statement',
  // العميل والمورد كمان: الرصيد الافتتاحي وحد الائتمان فلوس، وتعديلهم على جهازين
  // كان بيتحل بصمت (٥,٠٠٠ على جهاز بقت ٣,٠٠٠ من غير أي تعارض).
  'customer', 'supplier'
]);

export function isMoneyKind(kind) {
  return MONEY_KINDS.has(String(kind || ''));
}

/** مخزن في الذاكرة — نفس واجهة اللي بيتعمل على IndexedDB في التطبيق. */
export function createMemoryStore() {
  const docs = new Map();
  const ops = [];
  const conflicts = [];
  let cur = 0;
  return {
    docs, ops, conflicts,
    pending: () => ops.filter((o) => !o.sent),
    append: (op) => { ops.push(op); return op; },
    markSent: (ids) => { for (const o of ops) if (ids.includes(o.id)) o.sent = true; },
    getDoc: (id) => docs.get(id) || null,
    putDoc: (d) => { docs.set(d.id, d); return d; },
    putConflict: (c) => { conflicts.push(c); return c; },
    cursor: () => cur,
    setCursor: (n) => { cur = n; },
    allOps: () => ops
  };
}

/**
 * محرك المزامنة.
 * transport: { push({deviceId, ops}) -> {accepted:[id], conflicts:[{op, serverDoc}]},
 *              pull({cursor}) -> {changes:[{id, hlc, kind, doc, deleted}], cursor} }
 */
/**
 * نسخة عميقة للمستند وقت ما بيتسجل في الطابور.
 * النسخة السطحية ({...doc}) بتخلي البنود والكائنات الجوّاها مشتركة مع الشاشة، فأي تعديل
 * بعد التسجيل بيغيّر العملية اللي في الطابور (شفتها: الإجمالي ٣٠٠٠ والبنود بقت ٩ قطع).
 */
function deepCopy(v) {
  try {
    if (typeof structuredClone === 'function') return structuredClone(v);
    return JSON.parse(JSON.stringify(v));
  } catch (e) {
    return { ...v };
  }
}

export function createSync({ device, store, transport, now = () => Date.now() }) {
  const clock = createClock(device, now);
  let lastError = null;

  function enqueue({ kind, docId, doc, deleted = false }) {
    const hlc = clock.send();
    const op = {
      id: `${device}-${hlc.ts}-${hlc.c}-${Math.random().toString(36).slice(2, 8)}`,
      device, kind, docId, doc: doc ? deepCopy(doc) : null, deleted,
      hlc: hlcToString(hlc), baseHlc: (store.getDoc(docId) || {}).hlc || null,
      money: isMoneyKind(kind), sent: false, queuedAt: now()
    };
    store.append(op);
    // تطبيق محلي فوري — التطبيق شغال أوف لاين
    store.putDoc({ id: docId, kind, doc: op.doc, hlc: op.hlc, deleted });
    return op;
  }

  async function push() {
    const pending = store.pending().slice(0,500);
    if (!pending.length) return { pushed: 0, conflicts: 0 };
    let res;
    try {
      res = await transport.push({ deviceId: device, ops: pending.map(strip) });
    } catch (e) {
      lastError = e.message || String(e);
      return { pushed: 0, conflicts: 0, offline: true, error: lastError };
    }
    lastError = null;
    store.markSent(res.accepted || []);
    for (const c of res.conflicts || []) {
      const local = store.getDoc(c.op.docId) || {};
      store.putConflict({
        docId: c.op.docId, kind: c.op.kind,
        local: { doc: local.doc, hlc: local.hlc },
        server: { doc: c.serverDoc ? c.serverDoc.doc : null, hlc: c.serverDoc ? c.serverDoc.hlc : null },
        device, at: now(), resolved: false
      });
    }
    return { pushed: (res.accepted || []).length, conflicts: (res.conflicts || []).length };
  }

  async function pull() {
    let res;
    try {
      res = await transport.pull({ cursor: store.cursor() });
    } catch (e) {
      lastError = e.message || String(e);
      return { applied: 0, offline: true, error: lastError };
    }
    lastError = null;
    let applied = 0;
    for (const ch of res.changes || []) {
      const local = store.getDoc(ch.id);
      const localHlc = local ? parseHlc(local.hlc) : null;
      const incoming = parseHlc(ch.hlc);
      // نفس المستند اتعدل محليًا ولسه ما اترفعش؟ مندمجوش لو فلوس
      const pendingOp = store.pending().find((o) => o.docId === ch.id);
      // لو تعديلنا المحلي مبني على نفس التغيير اللي جاي من السحابة، ده مش تعارض —
      // ده التعديل بتاعنا لسه بيترفع. التعارض الحقيقي هو تعديلين من نقطة بداية واحدة.
      if (pendingOp && isMoneyKind(ch.kind) && pendingOp.baseHlc === ch.hlc) continue;
      if (pendingOp && isMoneyKind(ch.kind) && store.conflicts.some((x) => x.docId === ch.id && !x.resolved)) continue;
      if (pendingOp && isMoneyKind(ch.kind)) {
        store.putConflict({
          docId: ch.id, kind: ch.kind,
          local: { doc: local ? local.doc : null, hlc: local ? local.hlc : null },
          server: { doc: ch.doc, hlc: ch.hlc },
          device, at: now(), resolved: false, reason: 'تعديل محلي وتعديل سحابي في نفس الوقت'
        });
        continue;
      }
      if (compareHlc(incoming, localHlc) > 0) {
        store.putDoc({ id: ch.id, kind: ch.kind, doc: ch.doc, hlc: ch.hlc, deleted: !!ch.deleted }, {remote:true});
        clock.recv(ch.hlc);
        applied += 1;
      }
    }
    if (store.flush) await store.flush();
    if (res.cursor != null) store.setCursor(res.cursor);
    return { applied, cursor: res.cursor };
  }

  async function sync() {
    const p = await push();
    const q = await pull();
    return { ...p, ...q, offline: !!(p.offline||q.offline), error: p.error||q.error, pending: store.pending().length, conflicts: store.conflicts.filter((c) => !c.resolved).length };
  }

  /** حل تعارض: الورشة تختار النسخة المحلية أو السحابية (مفيش دمج). */
  function resolveConflict(index, choice) {
    const c = store.conflicts[index];
    if (!c || c.resolved) return null;
    const pick = choice === 'server' ? c.server : c.local;
    if (pick && pick.doc) {
      // لو الورشة اختارت نسختها المحلية: بنعيد بناء العملية على نقطة بداية السيرفر
      // عشان تترفع من غير ما تتعارض تاني — ومفيش دمج، النسخة المختارة بس هي اللي بتتحفظ.
      if (choice === 'local' && c.server && c.server.hlc) {
        store.putDoc({ id: c.docId, kind: c.kind, doc: c.server.doc, hlc: c.server.hlc });
        enqueue({ kind: c.kind, docId: c.docId, doc: pick.doc });
      } else {
        store.putDoc({ id: c.docId, kind: c.kind, doc: pick.doc, hlc: pick.hlc }, {remote:true});
      }
    }
    c.resolved = true;
    c.resolution = choice;
    return c;
  }

  return { enqueue, push, pull, sync, resolveConflict, clock, store, lastError: () => lastError };
}

function strip(op) {
  return { id: op.id, kind: op.kind, docId: op.docId, doc: op.doc, deleted: op.deleted, hlc: op.hlc, baseHlc: op.baseHlc, money: op.money };
}

/** نقل عبر HTTP للـWorker (Cloudflare). */
export function fetchTransport(baseUrl, getToken) {
  // baseUrl ممكن يكون نص أو دالة بترجّع النص (العنوان ممكن يتغيّر من الإعدادات)
  const resolveBase = async () => {
    const b = typeof baseUrl === 'function' ? await baseUrl() : baseUrl;
    return String(b || '').replace(/\/$/, '');
  };
  const call = async (path, opts = {}) => {
    const token = await getToken();
    const res = await fetch((await resolveBase()) + path, {
      ...opts,redirect:'error',cache:'no-store',signal:AbortSignal.timeout(15000),
      headers: { 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}), ...(opts.headers || {}) }
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
  };
  return {
    push: (body) => call('/api/sync/push', { method: 'POST', body: JSON.stringify(body) }),
    pull: (q) => call(`/api/sync/pull?cursor=${encodeURIComponent(q.cursor || 0)}`)
  };
}
