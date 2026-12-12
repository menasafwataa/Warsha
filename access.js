// المستخدمين والصلاحيات: قفل شاشة و أدوار.
//
// ⚠️ ده قفل استخدام مش تشفير: البيانات على الجهاز في IndexedDB، وأي حد فاتح البرنامج من
// نفس المتصفح يقدر يشوفها من أدوات المطوّر. القفل بيمنع الاستخدام العابر بالبين، وبيخلي
// كل دور يشوف الشاشات اللي تخصه بس. أي حد عايز سرية حقيقية لازم تشفير قاعدة البيانات،
// وده مش موجود في النسخة دي.
//
// الأدوار:
//   owner  = صاحب الورشة: كل حاجة
//   acc    = محاسب: فلوس وفواتير وتقارير، من غير إعدادات القطاعات والتخصيم
//   tech   = فني: أوامر الشغل والقص والتصميم، من غير فلوس ولا تقارير مالية
//   store  = أمين مخزن: مخزون وتوريد وفواتير شراء، من غير أسعار بيع ولا تقارير أرباح

const enc = (s) => new TextEncoder().encode(s);
const toHex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');

export const ROLES = [
  { key: 'owner', name: 'صاحب الورشة' },
  { key: 'acc', name: 'محاسب' },
  { key: 'tech', name: 'فني' },
  { key: 'store', name: 'أمين مخزن' }
];
export const roleName = (k) => (ROLES.find((r) => r.key === k) || ROLES[0]).name;

// الشاشات المسموحة لكل دور (المسارات من غير #/). '*' = كل حاجة.
export const ROLE_ROUTES = {
  owner: ['*'],
  acc: ['/', '/orders', '/order', '/customers', '/customer', '/invoices', '/invoice', '/collections',
    '/suppliers', '/supplier', '/return', '/purchases', '/purchase', '/treasury', '/reports', '/stock', '/shop'],
  tech: ['/', '/orders', '/order', '/customers', '/customer', '/shop', '/workers', '/attendance', '/maintenance', '/stock'],
  store: ['/', '/stock', '/purchases', '/purchase', '/suppliers', '/supplier', '/return', '/orders', '/order', '/shop']
};

/** هل الدور ده يشوف المسار ده؟ */
export function canAccess(role, path) {
  const list = ROLE_ROUTES[role] || ROLE_ROUTES.owner;
  if (list.includes('*')) return true;
  const p = String(path || '/').replace(/^#/, '');
  return list.some((allowed) => p === allowed || p.startsWith(allowed + '/') || (allowed !== '/' && p.startsWith(allowed)));
}

/** هاش البين: SHA-256 مع ملح. مش تشفير — بس مفيش بين مخزّن كنص. */
export async function hashPin(pin, salt) {
  const data = enc(`${salt}:${pin}`);
  if (globalThis.crypto && globalThis.crypto.subtle) {
    const buf = await crypto.subtle.digest('SHA-256', data);
    return toHex(buf);
  }
  // بيئة من غير WebCrypto (اختبارات نود القديمة): هاش بسيط للاختبار بس
  let h = 0;
  for (const b of data) h = (h * 31 + b) >>> 0;
  return `x${h.toString(16)}`;
}

export function newSalt() {
  const bytes = new Uint8Array(8);
  if (globalThis.crypto && globalThis.crypto.getRandomValues) crypto.getRandomValues(bytes);
  else for (let i = 0; i < 8; i++) bytes[i] = Math.floor(Math.random() * 256);
  return toHex(bytes);
}

/** مستخدم جديد: الاسم والدور والبين. البين بيتحفظ كهاش مع ملح. */
export async function userRecord({ name, role, pin } = {}) {
  const salt = newSalt();
  return {
    id: `usr-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    name: String(name || '').trim(),
    role: ROLES.some((r) => r.key === role) ? role : 'owner',
    salt,
    pinHash: pin ? await hashPin(String(pin), salt) : null,
    createdAt: new Date().toISOString()
  };
}

/** التحقق من البين. */
export async function verifyPin(user, pin) {
  if (!user || !user.pinHash) return false;
  return (await hashPin(String(pin || ''), user.salt)) === user.pinHash;
}

/** المستخدمين من الإعدادات. */
export function usersOf(settings = {}) {
  return (settings.access && settings.access.users) || [];
}

/** هل فيه قفل مفعّل؟ (مستخدم واحد على الأقل عنده بين) */
export function lockEnabled(settings = {}) {
  return usersOf(settings).some((u) => !!u.pinHash);
}

export function addUser(settings, user) {
  settings.access = settings.access || {};
  settings.access.users = [...(settings.access.users || []), user];
  return settings.access.users;
}

export function removeUser(settings, id) {
  settings.access = settings.access || {};
  settings.access.users = (settings.access.users || []).filter((u) => u.id !== id);
  return settings.access.users;
}

/** آخر واحد عنده بين مايتشالش (عشان ما يقفلش البرنامج على صاحبه). */
export function canRemoveUser(settings, id) {
  const users = usersOf(settings);
  const target = users.find((u) => u.id === id);
  if (!target || !target.pinHash) return true;
  return users.filter((u) => u.pinHash && u.id !== id).length > 0;
}
