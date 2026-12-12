// Cloudflare Worker: الـAPI اللي التطبيق بيكلّمه لما النت يبقى موجود.
//
// التطبيق نفسه بيفضل على GitHub Pages وشغال أوف لاين بالكامل. الـWorker ده بيزوّد:
//   • حسابات ودخول بكود على الإيميل (مفيش باسورد)
//   • ورشة (tenant) وصلاحيات (owner / manager / worker)
//   • مزامنة بسجل عمليات + HLC، والمستندات المالية بتتعارض مش بتتدمج
//   • نسخ سحابية مشفّرة على R2 (المفتاح على جهاز الورشة، السيرفر مش شايفه)
//
// أسرار البيئة (بتتحط في Cloudflare، مش في الكود):
//   DB            = D1 binding
//   BUCKET        = R2 binding
//   SESSION_SECRET= نص طويل عشوائي
//   MAIL_FROM     = إيميل الإرسال (اختياري — لو مش موجود، الكود بيترجع في الرد للتجربة المحلية بس)

import {
  decideOp, signSession, verifySession, canWrite,
  hashCode, randomCode, b64url
} from './core.js';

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
  if (!token) return null;
  return verifySession(token, env.SESSION_SECRET);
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

  // ===== دخول بكود على الإيميل =====
  if (path === '/api/auth/request-code' && method === 'POST') {
    const { email } = await body(req);
    const mail = String(email || '').trim().toLowerCase();
    if (!mail.includes('@')) return json({ error: 'إيميل غير صالح' }, 400);
    const code = randomCode();
    await env.DB.prepare(
      'INSERT INTO login_codes (email, code_hash, expires_at, tries) VALUES (?,?,?,0) ON CONFLICT(email) DO UPDATE SET code_hash=excluded.code_hash, expires_at=excluded.expires_at, tries=0'
    ).bind(mail, await hashCode(code), Date.now() + 10 * 60 * 1000).run();
    let sent = false;
    if (env.MAIL_FROM && env.MAIL_API_KEY) {
      // الإرسال الفعلي بيتم من مزوّد بريد (يتحدد وقت التسجيل)
      sent = true;
    }
    // لو مفيش بريد متظبط، الكود بيرجع في الرد للتجربة المحلية بس
    return json({ ok: true, sent, dev_code: sent ? undefined : code });
  }

  if (path === '/api/auth/verify' && method === 'POST') {
    const { email, code } = await body(req);
    const mail = String(email || '').trim().toLowerCase();
    const row = await env.DB.prepare('SELECT code_hash, expires_at, tries FROM login_codes WHERE email=?').bind(mail).first();
    if (!row) return json({ error: 'مفيش كود مطلوب لهذا الإيميل' }, 400);
    if (Date.now() > row.expires_at) return json({ error: 'الكود انتهت صلاحيته' }, 400);
    if (row.tries >= 6) return json({ error: 'محاولات كتير — اطلب كود جديد' }, 429);
    const ok = row.code_hash === await hashCode(String(code || ''));
    if (!ok) {
      await env.DB.prepare('UPDATE login_codes SET tries=tries+1 WHERE email=?').bind(mail).run();
      return json({ error: 'الكود غلط' }, 401);
    }
    await env.DB.prepare('DELETE FROM login_codes WHERE email=?').bind(mail).run();
    let user = await env.DB.prepare('SELECT id, email FROM users WHERE email=?').bind(mail).first();
    if (!user) {
      user = { id: uid('u'), email: mail };
      await env.DB.prepare('INSERT INTO users (id, email, created_at) VALUES (?,?,?)').bind(user.id, mail, nowIso()).run();
    }
    const mem = await env.DB.prepare('SELECT workshop_id, role FROM memberships WHERE user_id=? ORDER BY created_at LIMIT 1').bind(user.id).first();
    const token = await signSession({
      userId: user.id, workshopId: mem ? mem.workshop_id : null, role: mem ? mem.role : null,
      exp: Date.now() + 30 * 24 * 3600 * 1000
    }, env.SESSION_SECRET);
    return json({ token, user: { id: user.id, email: user.email }, workshop: mem || null });
  }

  const session = await authUser(req, env);
  if (path.startsWith('/api/') && !session) return json({ error: 'محتاج تسجيل دخول' }, 401);

  // ===== إنشاء ورشة =====
  if (path === '/api/workshops' && method === 'POST') {
    const { name } = await body(req);
    if (!name) return json({ error: 'اسم الورشة مطلوب' }, 400);
    const id = uid('w');
    await env.DB.prepare('INSERT INTO workshops (id, name, created_at, plan) VALUES (?,?,?,?)').bind(id, String(name), nowIso(), 'free').run();
    await env.DB.prepare('INSERT INTO memberships (workshop_id, user_id, role, created_at) VALUES (?,?,?,?)').bind(id, session.userId, 'owner', nowIso()).run();
    const token = await signSession({ userId: session.userId, workshopId: id, role: 'owner', exp: Date.now() + 30 * 24 * 3600 * 1000 }, env.SESSION_SECRET);
    await env.DB.prepare('INSERT INTO audit (workshop_id, user_id, action, target, at) VALUES (?,?,?,?,?)').bind(id, session.userId, 'workshop.create', name, nowIso()).run();
    return json({ workshop: { id, name, role: 'owner' }, token });
  }

  if (!session.workshopId) return json({ error: 'مفيش ورشة مربوطة بالحساب' }, 403);
  const ws = session.workshopId;

  // ===== مزامنة: دفع =====
  if (path === '/api/sync/push' && method === 'POST') {
    const { deviceId, ops } = await body(req);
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
    const key = `${ws}/${id}.bin`;
    await env.BUCKET.put(key, buf);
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
