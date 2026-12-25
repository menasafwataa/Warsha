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
  // '/setup/workshop' و'/privacy' لكل دور: التجهيز الأول وتفاصيل الخصوصية مش «شغل»
  // ومالكش معنى إن الفني أو أمين المخزن يتحبسوا برّه أول فتح.
  acc: ['/', '/orders', '/order', '/customers', '/customer', '/invoices', '/invoice', '/collections',
    '/suppliers', '/supplier', '/return', '/purchases', '/purchase', '/treasury', '/reports', '/stock', '/shop',
    // شغل المحاسب: أعمار الديون والمصاريف — كانوا مقفولين عليه وهو اللي بيسجلهم
    '/aging', '/expenses', '/setup/workshop', '/privacy'],
  // الفني من غير /stock: شاشة المخزون بتسجّل توريد بسعر الكيلو وسعر العود، وده مش شغله
  // القايمة بيضاء: أي مسار مش مكتوب هنا مقفول افتراضيًا. اتشال منها '/attendance'
  // (فيه مستحقات الصنايعية) و'/workers'، و'/alternatives' (فيه التكلفة والربح).
  tech: ['/', '/orders', '/order', '/customers', '/customer', '/shop', '/maintenance', '/setup/workshop', '/privacy'],
  store: ['/', '/stock', '/purchases', '/purchase', '/suppliers', '/supplier', '/return', '/orders', '/order', '/shop', '/setup/workshop', '/privacy']
};

/**
 * شاشات الفلوس جوه المسارات المسموحة.
 *
 * المسار المسموح بيفتح شاشته، مش كل حاجة تحته: الفني بيدخل `/order` عشان يشوف الشغل،
 * مش عشان يشوف `/order/o1/instalments` أو `/order/o1/quote` (سعر العميل) — و`/customer`
 * عشان بيانات العميل، مش `/customer/c1/statement` (حسابه). وأمين المخزن زي كده في أسعار البيع.
 */
// كل مسار جوه الأمر بيطلّع فلوس العميل أو فلوس الورشة: العرض، الفاتورة المطبوعة،
// الاتفاق (فيه الإجمالي والعربون والباقي)، الأقساط، البدائل (تكلفة وربح)، والتصميم بسعره.
// القفل على `/quote` لوحده كان بيسيب نفس الورقة مفتوحة من `/print/quote` و`/print/invoice`.
const ORDER_MONEY_PATHS = [
  /^\/order\/[^/]+\/quote/,
  /^\/order\/[^/]+\/instalments/,
  /^\/order\/[^/]+\/print/,
  /^\/order\/[^/]+\/agreement/,
  /^\/order\/[^/]+\/invoice/,
  /^\/order\/[^/]+\/alternatives/,
  /^\/order\/[^/]+\/design/
];
export const ROLE_DENY = {
  tech: [
    ...ORDER_MONEY_PATHS,
    /^\/customer\/[^/]+\/statement/,
    /^\/attendance/, /^\/workers/, /^\/payroll/, /^\/wages/,
    /^\/invoice/, /^\/collections/, /^\/treasury/, /^\/aging/, /^\/expenses/, /^\/reports/
  ],
  store: [
    ...ORDER_MONEY_PATHS,
    /^\/customer\/[^/]+\/statement/,
    /^\/invoice/, /^\/collections/, /^\/treasury/, /^\/aging/, /^\/expenses/, /^\/reports/
  ]
};

/** هل الدور ده يشوف المسار ده؟ */
export function canAccess(role, path) {
  const list = ROLE_ROUTES[role] || ROLE_ROUTES.owner;
  if (list.includes('*')) return true;
  const p = String(path || '/').replace(/^#/, '');
  // مطابقة المسار نفسه أو مسار تحته بشرطة — مش «يبدأ بالنص» (كان `/customers` بيدخل على `/customer`)
  const allowed = list.some((a) => p === a || (a !== '/' && p.startsWith(a + '/')));
  if (!allowed) return false;
  return !(ROLE_DENY[role] || []).some((re) => re.test(p));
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

/**
 * هل فيه قفل مفعّل؟
 * مستخدم واحد على الأقل عنده بين، أو بين صاحب الورشة — بين صاحب الورشة بيتحفظ
 * في `access.owner` مش في قايمة المستخدمين، وكان بيتحفظ وخلاص من غير ما القفل
 * يتفعّل، يعني الجهاز بيفضل مفتوح على الفلوس والمخزون رغم إن صاحبه حاطط بين.
 */
export function lockEnabled(settings = {}) {
  return usersOf(settings).some((u) => !!u.pinHash) || !!ownerPin(settings);
}

/**
 * بين صاحب الورشة (اختياري).
 * صاحب الورشة مش مستخدم في قايمة المستخدمين، فبينه بيتحفظ لوحده.
 * من غيره: شاشة القفل بتعرض المستخدمين بس، وصاحب الورشة بيتقفل برّه بياناته.
 */
export function ownerPin(settings = {}) {
  const o = (settings.access && settings.access.owner) || null;
  return o && o.pinHash ? o : null;
}

export async function setOwnerPin(settings, pin) {
  settings.access = settings.access || {};
  if (!pin) { settings.access.owner = null; return null; }
  const salt = newSalt();
  settings.access.owner = { salt, pinHash: await hashPin(String(pin), salt) };
  return settings.access.owner;
}

/** «نسيت البين»: بيمسح كل الأبين ومش بيمسح أي بيانات. */
export function clearAllPins(settings = {}) {
  settings.access = settings.access || {};
  settings.access.users = (settings.access.users || []).map((u) => ({ ...u, pinHash: null }));
  settings.access.owner = null;
  return settings.access;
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

/** فيه مستخدمين غير صاحب الورشة؟ ساعتها بين صاحب الورشة إلزامي. */
export function hasOtherUsers(settings = {}) {
  return usersOf(settings).length > 0;
}

/** كود استرجاع لصاحب الورشة: بيتولد مرة واحدة، بيتحفظ هاش، وبيتعرض مرة واحدة. */
export function makeRecoveryCode() {
  const alphabet = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  const pick = () => alphabet[Math.floor(Math.random() * alphabet.length)];
  const groups = [];
  for (let g = 0; g < 4; g += 1) groups.push([pick(), pick(), pick(), pick()].join(''));
  return groups.join('-');
}

export async function setRecoveryCode(settings, code) {
  settings.access = settings.access || {};
  const owner = settings.access.owner || (settings.access.owner = { salt: newSalt(), pinHash: null });
  const salt = newSalt();
  owner.recoverySalt = salt;
  owner.recoveryHash = await hashPin(String(code || '').trim().toUpperCase(), salt);
  return owner;
}

export async function checkRecoveryCode(settings, code) {
  const owner = (settings.access && settings.access.owner) || null;
  if (!owner || !owner.recoveryHash) return { ok: false, why: 'none' };
  const ok = await verifyPin({ pinHash: owner.recoveryHash, salt: owner.recoverySalt }, String(code || '').trim().toUpperCase());
  return ok ? { ok: true } : { ok: false, why: 'wrong' };
}
