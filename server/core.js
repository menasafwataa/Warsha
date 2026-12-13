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
export const SNAPSHOT_D1_LIMIT = 1200000;

/** بايتات → base64 على دفعات (btoa لوحدها بتفشل مع الملفات الكبيرة). */
export function b64(bytes) {
  let s = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) s += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
  return btoa(s);
}

/** base64 → بايتات. */
export function unb64(str) {
  const raw = atob(String(str || ''));
  const out = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
  return out;
}

export function b64url(bytes) {
  const b = typeof bytes === 'string' ? enc.encode(bytes) : new Uint8Array(bytes);
  let s = '';
  for (const x of b) s += String.fromCharCode(x);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function unb64url(str) {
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

export const MONEY_KINDS = new Set([
  'quote', 'order', 'invoice', 'receipt', 'purchase', 'purchaseOrder',
  'payment', 'treasury', 'stockMove', 'return', 'payroll', 'statement'
]);

/**
 * قرار العملية.
 * current: { hlc, body } أو null
 * بيرجّع { result: 'applied'|'conflict'|'stale', reason }
 */
export function decideOp(op, current) {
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

export async function signSession({ userId, workshopId, role, exp }, secret) {
  const payload = b64url(JSON.stringify({ u: userId, w: workshopId, r: role, e: exp }));
  const sig = await crypto.subtle.sign('HMAC', await hmacKey(secret), enc.encode(payload));
  return `${payload}.${b64url(sig)}`;
}

export async function verifySession(token, secret, nowMs = Date.now()) {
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
export async function encryptSnapshot(plaintext, rawKey) {
  const key = await crypto.subtle.importKey('raw', rawKey, 'AES-GCM', false, ['encrypt']);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(plaintext));
  const out = new Uint8Array(iv.length + ct.byteLength);
  out.set(iv, 0);
  out.set(new Uint8Array(ct), iv.length);
  return out;
}

export async function decryptSnapshot(buf, rawKey) {
  const bytes = new Uint8Array(buf);
  const iv = bytes.slice(0, 12);
  const ct = bytes.slice(12);
  const key = await crypto.subtle.importKey('raw', rawKey, 'AES-GCM', false, ['decrypt']);
  const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, ct);
  return dec.decode(pt);
}

export function randomKeyBytes(len = 32) {
  return crypto.getRandomValues(new Uint8Array(len));
}

/** كود دخول 6 أرقام + هاشه (بنخزّن الهاش بس). */
export async function hashCode(code) {
  const d = await crypto.subtle.digest('SHA-256', enc.encode(`sanaie|${code}`));
  return b64url(d);
}

export function randomCode() {
  const n = crypto.getRandomValues(new Uint32Array(1))[0] % 1000000;
  return String(n).padStart(6, '0');
}

export function canWrite(role, kind) {
  if (role === 'owner') return true;
  if (role === 'manager') return true;
  if (role === 'worker') return !MONEY_KINDS.has(String(kind || ''));
  return false;
}
