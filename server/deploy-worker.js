// ملف النشر المدمج. بيتولّد من server/scripts/build-bundle.mjs.
// منطق السيرفر النقي (من غير قاعدة بيانات) — عشان يتختبر محليًا.
//
// ١. قرار العملية: تتطبق / تتعارض / قديمة.
//    • مستند فلوس: لو المستند اللي على السيرفر اتغيّر من غير العملية دي (hlc مختلف عن baseHlc)
//      → تعارض، وبنرجّع النسختين والورشة تختار. مفيش دمج.
//    • مستند عادي: الأحدث بـHLC بيفوز (last writer wins).
// ٢. توكن الجلسة: HMAC-SHA256 على (user|workshop|role|exp) — مفيش جلسات مخزّنة.
// ٣. تشفير النسخة السحابية: AES-GCM على جهاز الورشة؛ السيرفر بيخزّن ciphertext بس.

const enc = new TextEncoder();
const dec = new TextDecoder();

/** حد النسخة المخزّنة في D1: قاعدة D1 بتحمّل صف بحجم ~٢ ميجا، والبـ64 بتزوّد الثلث. */
const SNAPSHOT_D1_LIMIT = 1200000;

/** بايتات → base64 على دفعات (btoa لوحدها بتفشل مع الملفات الكبيرة). */
function b64(bytes) {
  let s = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) s += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
  return btoa(s);
}

/** base64 → بايتات. */
function unb64(str) {
  const raw = atob(String(str || ''));
  const out = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
  return out;
}

function b64url(bytes) {
  const b = typeof bytes === 'string' ? enc.encode(bytes) : new Uint8Array(bytes);
  let s = '';
  for (const x of b) s += String.fromCharCode(x);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function unb64url(str) {
  const s = String(str).replace(/-/g, '+').replace(/_/g, '/');
  const pad = s.length % 4 ? '='.repeat(4 - (s.length % 4)) : '';
  const bin = atob(s + pad);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

function cmp(a, b) {
  if (!a) return -1;
  if (!b) return 1;
  const pa = String(a).split('-').map((x, i) => (i < 2 ? Number(x) : x));
  const pb = String(b).split('-').map((x, i) => (i < 2 ? Number(x) : x));
  if (pa[0] !== pb[0]) return pa[0] < pb[0] ? -1 : 1;
  if (pa[1] !== pb[1]) return pa[1] < pb[1] ? -1 : 1;
  const na = String(pa[2] || ''), nb = String(pb[2] || '');
  return na === nb ? 0 : (na < nb ? -1 : 1);
}

const MONEY_KINDS = new Set([
  'quote', 'order', 'invoice', 'receipt', 'purchase', 'purchaseOrder',
  'payment', 'treasury', 'stockMove', 'return', 'payroll', 'statement'
]);

/**
 * قرار العملية.
 * current: { hlc, body } أو null
 * بيرجّع { result: 'applied'|'conflict'|'stale', reason }
 */
function decideOp(op, current) {
  if (!op || !op.hlc) return { result: 'stale', reason: 'العملية من غير وقت' };
  if (!current) return { result: 'applied', reason: 'مستند جديد' };
  const money = MONEY_KINDS.has(String(op.kind || ''));
  if (money) {
    if (!op.baseHlc) {
      // تعديل على مستند موجود من غير ما يقول بدايته = خطر على أرقام الفلوس
      return { result: 'conflict', reason: 'تعديل مستند مالي من غير نقطة بداية' };
    }
    if (op.baseHlc !== current.hlc) {
      return { result: 'conflict', reason: 'المستند اتعدل في مكان تاني بعد نقطة البداية' };
    }
    return { result: 'applied', reason: 'نفس نقطة البداية' };
  }
  if (cmp(op.hlc, current.hlc) <= 0) return { result: 'stale', reason: 'فيه نسخة أحدث على السيرفر' };
  return { result: 'applied', reason: 'الأحدث' };
}

async function hmacKey(secret) {
  return crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
}

async function signSession({ userId, workshopId, role, exp }, secret) {
  const payload = b64url(JSON.stringify({ u: userId, w: workshopId, r: role, e: exp }));
  const sig = await crypto.subtle.sign('HMAC', await hmacKey(secret), enc.encode(payload));
  return `${payload}.${b64url(sig)}`;
}

async function verifySession(token, secret, nowMs = Date.now()) {
  const [payload, sig] = String(token || '').split('.');
  if (!payload || !sig) return null;
  const ok = await crypto.subtle.verify('HMAC', await hmacKey(secret), unb64url(sig), enc.encode(payload));
  if (!ok) return null;
  let data;
  try { data = JSON.parse(dec.decode(unb64url(payload))); } catch { return null; }
  if (!data || !(data.e > nowMs)) return null;
  return { userId: data.u, workshopId: data.w, role: data.r };
}

/** تشفير نسخة سحابية بمفتاح الورشة (AES-GCM 256). المفتاح مش بيتبعت للسيرفر. */
async function encryptSnapshot(plaintext, rawKey) {
  const key = await crypto.subtle.importKey('raw', rawKey, 'AES-GCM', false, ['encrypt']);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(plaintext));
  const out = new Uint8Array(iv.length + ct.byteLength);
  out.set(iv, 0);
  out.set(new Uint8Array(ct), iv.length);
  return out;
}

async function decryptSnapshot(buf, rawKey) {
  const bytes = new Uint8Array(buf);
  const iv = bytes.slice(0, 12);
  const ct = bytes.slice(12);
  const key = await crypto.subtle.importKey('raw', rawKey, 'AES-GCM', false, ['decrypt']);
  const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, ct);
  return dec.decode(pt);
}

function randomKeyBytes(len = 32) {
  return crypto.getRandomValues(new Uint8Array(len));
}

/** كود دخول 6 أرقام + هاشه (بنخزّن الهاش بس). */
async function hashCode(code) {
  const d = await crypto.subtle.digest('SHA-256', enc.encode(`sanaie|${code}`));
  return b64url(d);
}

function randomCode() {
  const n = crypto.getRandomValues(new Uint32Array(1))[0] % 1000000;
  return String(n).padStart(6, '0');
}

function canWrite(role, kind) {
  if (role === 'owner') return true;
  if (role === 'manager') return true;
  if (role === 'worker') return !MONEY_KINDS.has(String(kind || ''));
  return false;
}

// ===== الـWorker =====

// Cloudflare Worker: الـAPI اللي التطبيق بيكلّمه لما النت يبقى موجود.
//
// التطبيق نفسه بيفضل على GitHub Pages وشغال أوف لاين بالكامل. الـWorker ده بيزوّد:
//   • تفعيل الجهاز بكود مؤقت (من غير إيميل أو باسورد)
//   • ورشة (tenant) وصلاحيات (owner / manager / worker)
//   • مزامنة بسجل عمليات + HLC، والمستندات المالية بتتعارض مش بتتدمج
//   • نسخ سحابية مشفّرة على R2 (المفتاح على جهاز الورشة، السيرفر مش شايفه)
//
// أسرار البيئة (بتتحط في Cloudflare، مش في الكود):
//   DB            = D1 binding
//   BUCKET        = R2 binding
//   بيانات الدخول محفوظة كبصمات بس داخل D1.


const json = (data, status = 200, extra = {}) =>
  new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json; charset=utf-8', ...extra } });

// المتصفح بيمنع التطبيق (على github.io) إنه يكلّم السيرفر من غير سماح صريح.
// بنسمح للأصل بتاع التطبيق بس، وبنجاوب على طلب الـpreflight.
const ALLOWED_ORIGINS = ['https://menasafwataa.github.io'];
function corsHeaders(req) {
  const origin = (req.headers.get('origin') || '').replace(/\/$/, '');
  const allow = ALLOWED_ORIGINS.includes(origin) ? origin : '';
  const base = { vary: 'Origin' };
  if (!allow) return base;
  return {
    ...base,
    'access-control-allow-origin': allow,
    'access-control-allow-headers': 'content-type, authorization',
    'access-control-allow-methods': 'GET, POST, OPTIONS',
    'access-control-max-age': '86400'
  };
}

const nowIso = () => new Date().toISOString();
const uid = (p = 'id') => `${p}-${crypto.randomUUID().replace(/-/g, '').slice(0, 20)}`;

async function body(req) {
  try { return await req.json(); } catch { return {}; }
}

async function authUser(req, env) {
  const h = req.headers.get('authorization') || '';
  const token = h.startsWith('Bearer ') ? h.slice(7) : '';
  if (!/^dv_[A-Za-z0-9_-]{43}$/.test(token)) return null;
  const row = await env.DB.prepare('SELECT id, workshop_id, role FROM device_sessions WHERE token_hash=? AND revoked_at IS NULL')
    .bind(await hashCode(token)).first();
  return row ? { userId: row.id, deviceId: row.id, workshopId: row.workshop_id, role: row.role } : null;
}

export async function handle(req, env) {
  const cors = corsHeaders(req);
  if (String(req.method).toUpperCase() === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
  const res = await handleRequest(req, env);
  const headers = new Headers(res.headers);
  for (const [k, v] of Object.entries(cors)) headers.set(k, v);
  return new Response(res.body, { status: res.status, headers });
}

async function handleRequest(req, env) {
  const url = new URL(req.url);
  const path = url.pathname.replace(/\/+$/, '') || '/';
  const method = req.method.toUpperCase();

  if (path === '/api/health') return json({ ok: true, at: nowIso() });

  if (path === '/api/auth/request-code' || path === '/api/auth/verify' || path === '/api/workshops') return json({ error: 'غير متاح' }, 404);

  // تفعيل أول موبايل بكود لمرة واحدة: بيعمل الورشة ويدّي الجهاز اعتماد مالك.
  if (path === '/api/activate' && method === 'POST') {
    const { code, label } = await body(req);
    if (typeof code !== 'string' || !/^ac_[A-Za-z0-9_-]{32}$/.test(code)) return json({ error: 'كود التفعيل غير صالح أو انتهت صلاحيته' }, 401);
    const hash = await hashCode(code);
    const now = Date.now();
    const row = await env.DB.prepare('SELECT workshop_name FROM activation_codes WHERE code_hash=? AND used_at IS NULL AND expires_at>?').bind(hash, now).first();
    if (!row) return json({ error: 'كود التفعيل غير صالح أو اتستخدم قبل كده' }, 401);
    const workshopId = uid('ws'), deviceId = uid('device');
    const token = `dv_${b64url(crypto.getRandomValues(new Uint8Array(32)))}`;
    const safeLabel = String(label || 'موبايل').trim().slice(0, 60) || 'موبايل';
    // الكود بيتحرق في نفس اللحظة اللي الورشة والاعتماد بيتعملوا فيها.
    const [burned] = await env.DB.batch([
      env.DB.prepare('UPDATE activation_codes SET used_at=? WHERE code_hash=? AND used_at IS NULL').bind(now, hash),
      env.DB.prepare('INSERT INTO workshops (id,name,created_at) VALUES (?,?,?)').bind(workshopId, row.workshop_name, nowIso()),
      env.DB.prepare('INSERT INTO device_sessions (id,workshop_id,token_hash,label,role,created_at) VALUES (?,?,?,?,?,?)').bind(deviceId, workshopId, await hashCode(token), safeLabel, 'owner', now),
      env.DB.prepare('INSERT INTO audit (workshop_id,user_id,action,target,at) VALUES (?,?,?,?,?)').bind(workshopId, deviceId, 'workshop.activate', deviceId, nowIso())
    ]);
    if (burned.meta?.changes !== 1) return json({ error: 'كود التفعيل اتستخدم قبل كده' }, 401);
    return json({ token, deviceId, workshop: { id: workshopId, name: row.workshop_name, role: 'owner' } }, 201, { 'cache-control': 'no-store' });
  }

  if (path === '/api/devices/pair' && method === 'POST') {
    const { code, label } = await body(req);
    if (typeof code !== 'string' || !/^pk_[A-Za-z0-9_-]{32}$/.test(code)) return json({ error: 'كود الربط غير صالح أو انتهت صلاحيته' }, 401);
    const hash = await hashCode(code);
    const token = `dv_${b64url(crypto.getRandomValues(new Uint8Array(32)))}`;
    const id = uid('device'), now = Date.now();
    const safeLabel = String(label || 'موبايل').trim().slice(0, 60) || 'موبايل';
    // D1 batch is atomic: add the new credential and consume a valid code only once.
    const [added] = await env.DB.batch([
      env.DB.prepare('INSERT INTO device_sessions (id,workshop_id,token_hash,label,role,created_at) SELECT ?,workshop_id,?,?,role,? FROM device_pairings WHERE code_hash=? AND expires_at>?').bind(id,await hashCode(token),safeLabel,now,hash,now),
      env.DB.prepare('DELETE FROM device_pairings WHERE code_hash=?').bind(hash)
    ]);
    if (added.meta?.changes !== 1) return json({ error: 'كود الربط غير صالح أو اتستخدم قبل كده' }, 401);
    const workshop = await env.DB.prepare('SELECT w.id,w.name,s.role FROM workshops w JOIN device_sessions s ON s.workshop_id=w.id WHERE s.id=?').bind(id).first();
    return json({ token, deviceId:id, workshop }, 201, {'cache-control':'no-store'});
  }
  const session = await authUser(req, env);
  if (path.startsWith('/api/') && !session) return json({ error: 'ربط الجهاز مطلوب' }, 401);
  if (path === '/api/devices/pairings' && method === 'POST') {
    if (session.role !== 'owner') return json({ error: 'الربط للمالك بس' }, 403);
    const code = `pk_${b64url(crypto.getRandomValues(new Uint8Array(24)))}`;
    const expiresAt = Date.now() + 10 * 60 * 1000;
    await env.DB.prepare('INSERT INTO device_pairings(code_hash,workshop_id,role,expires_at) VALUES(?,?,?,?)').bind(await hashCode(code),session.workshopId,'owner',expiresAt).run();
    return json({ code, expiresAt }, 201, {'cache-control':'no-store'});
  }
  if (path === '/api/devices' && method === 'GET') {
    if (session.role !== 'owner') return json({ error: 'قائمة الأجهزة للمالك بس' }, 403);
    const rows=await env.DB.prepare('SELECT id,label,role,created_at FROM device_sessions WHERE workshop_id=? AND revoked_at IS NULL ORDER BY created_at').bind(session.workshopId).all();
    return json({ devices: rows.results || [], current:session.deviceId });
  }
  if (path === '/api/devices/revoke' && method === 'POST') {
    const { deviceId } = await body(req);
    if (session.role !== 'owner' && deviceId !== session.deviceId) return json({ error: 'الإلغاء للمالك بس' }, 403);
    const outcome = await env.DB.prepare('UPDATE device_sessions SET revoked_at=? WHERE id=? AND workshop_id=? AND revoked_at IS NULL').bind(Date.now(),deviceId || session.deviceId,session.workshopId).run();
    return json({ ok:outcome.meta?.changes === 1 }, outcome.meta?.changes === 1 ? 200 : 404);
  }

  if (!session.workshopId) return json({ error: 'مفيش ورشة مربوطة بالحساب' }, 403);
  const ws = session.workshopId;

  // ===== مزامنة: دفع =====
  if (path === '/api/sync/push' && method === 'POST') {
    const { ops } = await body(req);
    const deviceId = session.deviceId;
    if (!Array.isArray(ops)) return json({ error: 'ops مطلوبة' }, 400);
    const accepted = [];
    const conflicts = [];
    for (const op of ops.slice(0, 500)) {
      if (!op || !op.id || !op.docId) continue;
      const dup = await env.DB.prepare('SELECT op_id FROM oplog WHERE workshop_id=? AND op_id=?').bind(ws, op.id).first();
      if (dup) { accepted.push(op.id); continue; }
      if (!canWrite(session.role, op.kind)) {
        await env.DB.prepare('INSERT INTO oplog (workshop_id, op_id, device_id, doc_id, kind, hlc, result, received_at) VALUES (?,?,?,?,?,?,?,?)')
          .bind(ws, op.id, deviceId || '', op.docId, op.kind || '', op.hlc || '', 'denied', nowIso()).run();
        continue;
      }
      const cur = await env.DB.prepare('SELECT hlc, body FROM docs WHERE workshop_id=? AND doc_id=?').bind(ws, op.docId).first();
      const decision = decideOp(op, cur ? { hlc: cur.hlc, body: cur.body } : null);
      if (decision.result === 'applied') {
        const bodyJson = JSON.stringify(op.doc ?? null);
        await env.DB.prepare(
          'INSERT INTO docs (workshop_id, doc_id, kind, body, hlc, deleted, updated_at) VALUES (?,?,?,?,?,?,?) ON CONFLICT(workshop_id, doc_id) DO UPDATE SET body=excluded.body, hlc=excluded.hlc, deleted=excluded.deleted, updated_at=excluded.updated_at, kind=excluded.kind'
        ).bind(ws, op.docId, op.kind || '', bodyJson, op.hlc, op.deleted ? 1 : 0, nowIso()).run();
        await env.DB.prepare('INSERT INTO doc_changes (workshop_id, doc_id, kind, body, hlc, deleted, at) VALUES (?,?,?,?,?,?,?)')
          .bind(ws, op.docId, op.kind || '', bodyJson, op.hlc, op.deleted ? 1 : 0, nowIso()).run();
        accepted.push(op.id);
      } else if (decision.result === 'conflict') {
        await env.DB.prepare('INSERT INTO conflicts (workshop_id, doc_id, kind, device_id, local_hlc, server_hlc, at) VALUES (?,?,?,?,?,?,?)')
          .bind(ws, op.docId, op.kind || '', deviceId || '', op.hlc, cur ? cur.hlc : null, nowIso()).run();
        conflicts.push({ op, serverDoc: cur ? { doc: safeParse(cur.body), hlc: cur.hlc } : null, reason: decision.reason });
      }
      await env.DB.prepare('INSERT INTO oplog (workshop_id, op_id, device_id, doc_id, kind, hlc, result, received_at) VALUES (?,?,?,?,?,?,?,?)')
        .bind(ws, op.id, deviceId || '', op.docId, op.kind || '', op.hlc || '', decision.result, nowIso()).run();
    }
    await env.DB.prepare('INSERT INTO devices (workshop_id, device_id, last_seen) VALUES (?,?,?) ON CONFLICT(workshop_id, device_id) DO UPDATE SET last_seen=excluded.last_seen')
      .bind(ws, deviceId || 'unknown', nowIso()).run();
    return json({ accepted, conflicts });
  }

  // ===== مزامنة: سحب =====
  if (path === '/api/sync/pull' && method === 'GET') {
    const cursor = Number(url.searchParams.get('cursor') || 0) || 0;
    const rows = await env.DB.prepare(
      'SELECT seq, doc_id, kind, body, hlc, deleted FROM doc_changes WHERE workshop_id=? AND seq>? ORDER BY seq LIMIT 500'
    ).bind(ws, cursor).all();
    const changes = (rows.results || []).map((r) => ({
      id: r.doc_id, kind: r.kind, doc: safeParse(r.body), hlc: r.hlc, deleted: !!r.deleted, seq: r.seq
    }));
    const next = changes.length ? changes[changes.length - 1].seq : cursor;
    return json({ changes, cursor: next });
  }

  // ===== النسخ السحابية المشفّرة =====
  if (path === '/api/snapshots' && method === 'POST') {
    if (session.role !== 'owner' && session.role !== 'manager') return json({ error: 'النسخ السحابي للمالك أو المدير' }, 403);
    const buf = await req.arrayBuffer();
    if (!buf.byteLength) return json({ error: 'نسخة فاضية' }, 400);
    const id = uid('snap');
    // التخزين: R2 لو مفعّلة، وإلا D1 نفسها (بايتات مشفّرة، بحد أقصى).
    const key = env.BUCKET ? `${ws}/${id}.bin` : 'd1';
    if (env.BUCKET) await env.BUCKET.put(key, buf);
    else {
      if (buf.byteLength > SNAPSHOT_D1_LIMIT) return json({ error: 'النسخة أكبر من حد التخزين على السيرفر — ارفع نسخة من غير صور' }, 413);
      await env.DB.prepare('INSERT INTO snapshot_blobs (id, workshop_id, data_b64, created_at) VALUES (?,?,?,?)')
        .bind(id, ws, b64(new Uint8Array(buf)), nowIso()).run();
    }
    await env.DB.prepare('INSERT INTO snapshots (id, workshop_id, r2_key, bytes, created_at) VALUES (?,?,?,?,?)')
      .bind(id, ws, key, buf.byteLength, nowIso()).run();
    await env.DB.prepare('INSERT INTO audit (workshop_id, user_id, action, target, at) VALUES (?,?,?,?,?)')
      .bind(ws, session.userId, 'snapshot.create', id, nowIso()).run();
    return json({ id, bytes: buf.byteLength, at: nowIso() });
  }

  if (path === '/api/snapshots' && method === 'GET') {
    const rows = await env.DB.prepare('SELECT id, bytes, created_at FROM snapshots WHERE workshop_id=? ORDER BY created_at DESC LIMIT 30').bind(ws).all();
    return json({ snapshots: rows.results || [] });
  }

  if (path.startsWith('/api/snapshots/') && method === 'GET') {
    const id = path.split('/').pop();
    const row = await env.DB.prepare('SELECT r2_key FROM snapshots WHERE workshop_id=? AND id=?').bind(ws, id).first();
    if (!row) return json({ error: 'النسخة مش موجودة' }, 404);
    if (row.r2_key === 'd1') {
      const blob = await env.DB.prepare('SELECT data_b64 FROM snapshot_blobs WHERE workshop_id=? AND id=?').bind(ws, id).first();
      if (!blob) return json({ error: 'الملف مش موجود' }, 404);
      return new Response(unb64(blob.data_b64), { headers: { 'content-type': 'application/octet-stream' } });
    }
    if (!env.BUCKET) return json({ error: 'الملف مش موجود' }, 404);
    const obj = await env.BUCKET.get(row.r2_key);
    if (!obj) return json({ error: 'الملف مش موجود' }, 404);
    return new Response(obj.body, { headers: { 'content-type': 'application/octet-stream' } });
  }

  if (path === '/api/conflicts' && method === 'GET') {
    const rows = await env.DB.prepare('SELECT id, doc_id, kind, device_id, local_hlc, server_hlc, at, resolved FROM conflicts WHERE workshop_id=? ORDER BY id DESC LIMIT 100').bind(ws).all();
    return json({ conflicts: rows.results || [] });
  }

  return json({ error: 'مسار مش موجود', path }, 404);
}

function safeParse(s) { try { return JSON.parse(s); } catch { return null; } }

export default { fetch: (req, env) => handle(req, env) };
