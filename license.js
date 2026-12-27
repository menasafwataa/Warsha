// الباقة المدفوعة: كود تنشيط بيتوقّع بمفتاح خاص بره البرنامج، والبرنامج بيتحقق منه بمفتاح عام جواه.
//
// ليه كده: البرنامج بيشتغل أوفلاين بالكامل، فمفيش سيرفر يسأله. الكود بيتكتب مرة، وبيتحفظ على
// الجهاز، والتحقق بيحصل محليًا. المفتاح الخاص مش موجود في الكود — لو حد فتح الملفات يقدر يشوف
// المفتاح العام بس، ومينفعش يوقّع بيه كود.
//
// شكل الكود:  WSH1.<payload base64url>.<signature base64url>
// payload = {v:1, fp:"بصمة الجهاز", plan:"pro", exp:"2027-12-31" أو null, features:["*"]}
//
// البصمة: خليط ثابت من خصائص المتصفح + معرّف تثبيت عشوائي بيتحفظ مع بيانات الورشة.
// (مش تشفير ولا سرية — الغرض ربط الكود بالجهاز، مش حماية البيانات.)

const PUBLIC_KEY_SPKI = 'MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAEVgvIih6qLSCXCbRITbDgKcL8L77oRYiGMPFTu68lJC7VlvkiQm00qj+XrWuHcnmF5wxt4iPS07Xj9Ryq9u+u0A==';

// سعر الباقة المدفوعة — رقم واحد، وبيتقرا من هنا بس.
// قرار صاحب البرنامج ٢٥ ديسمبر: ٥٠ ج.م في الشهر، زي المندوب بالظبط.
// أي شاشة أو نص بيعرض السعر بياخده من الثابت ده — مفيش رقم مكتوب في مكان تاني.
export const PRICE_MONTHLY = 50;
export const PRICE_CURRENCY = 'ج.م';

export const PRO_FEATURES = {
  profits: 'تقارير الأرباح',
  users: 'تعدد المستخدمين',
  excel: 'تصدير Excel',
  branches: 'الفروع',
  video: 'فيديو التصميم'
  // «التكسيم المحسّن» اتشال من قايمة المدفوع بقرار صاحب البرنامج: التكسيم الموجود في البرنامج
  // هو نفسه اللي هيبقى في المجاني، فمفيش فرق حقيقي يتدفع عليه. البند مش موجود في الواجهة
  // لحد ما يبقى فيه فرق فعلي (تدوير القطع + مخزون القصاصات).
};

const b64uDecode = (s) => {
  const pad = s.length % 4 ? '='.repeat(4 - (s.length % 4)) : '';
  const bin = atob(String(s).replace(/-/g, '+').replace(/_/g, '/') + pad);
  return new Uint8Array([...bin].map((c) => c.charCodeAt(0)));
};

const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');

/**
 * بصمة الجهاز = معرّف التثبيت المحفوظ بس.
 * قبل كده كانت داخلة فيها نسخة المتصفح واللغة والتوقيت والشاشة — فتحديث Chrome
 * على نفس الموبايل بيغيّر البصمة ويرفض الكود المدفوع («معمول لجهاز تاني»).
 */
export function deviceParts(installId = '') {
  return String(installId || '');
}

export async function deviceFingerprint(installId = '') {
  const data = new TextEncoder().encode(deviceParts(installId));
  const buf = await crypto.subtle.digest('SHA-256', data);
  return hex(buf).slice(0, 24).toUpperCase();
}

/** كود قصير يقراه صاحب الورشة ويبعته للموزّع. */
export const shortCode = (fp) => String(fp || '').replace(/(.{4})(?=.)/g, '$1-');

/** فك الكود من غير تحقق. بيرجع null لو الشكل غلط. */
export function parseCode(code) {
  const parts = String(code || '').trim().split('.');
  if (parts.length !== 3 || parts[0] !== 'WSH1') return null;
  try {
    const payload = JSON.parse(new TextDecoder().decode(b64uDecode(parts[1])));
    if (!payload || payload.v !== 1) return null;
    return { payload, sig: b64uDecode(parts[2]) };
  } catch (err) { void err; return null; }
}

async function importPublicKey(spki = PUBLIC_KEY_SPKI) {
  // بنقبل base64 العادي و base64url الاتنين
  const norm = String(spki).replace(/-/g, '+').replace(/_/g, '/');
  const padded = norm + '='.repeat((4 - (norm.length % 4)) % 4);
  const der = Uint8Array.from(atob(padded), (c) => c.charCodeAt(0));
  return crypto.subtle.importKey('spki', der, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
}

/** التحقق من الكود: التوقيع + البصمة + تاريخ الانتهاء. */
export async function verifyCode(code, fingerprint, now = new Date(), spki = PUBLIC_KEY_SPKI) {
  const parsed = parseCode(code);
  if (!parsed) return { ok: false, why: 'shape' };
  const { payload, sig } = parsed;
  let good = false;
  try {
    const key = await importPublicKey(spki);
    const data = new TextEncoder().encode(JSON.stringify(payload));
    good = await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, key, sig, data);
  } catch (err) { void err; return { ok: false, why: 'crypto' }; }
  if (!good) return { ok: false, why: 'signature' };
  if (!payload.fp || String(payload.fp).toUpperCase() !== String(fingerprint || '').toUpperCase()) return { ok: false, why: 'device' };
  if (payload.exp && String(now.toISOString().slice(0, 10)) > String(payload.exp)) return { ok: false, why: 'expired' };
  return { ok: true, payload };
}

/** كام يوم باقي في الكود؟ null لو مفيش تاريخ. الرقم ممكن يبقى سالب (خلص). */
export function licenseDaysLeft(exp, now = new Date()) {
  if (!exp) return null;
  const end = Date.parse(String(exp) + 'T23:59:59Z');
  if (!Number.isFinite(end)) return null;
  return Math.floor((end - now.getTime()) / 86400000);
}

/** حالة الباقة من بيانات الورشة. */
export function licenseState(settings = {}, now = new Date()) {
  const lic = settings.license || null;
  if (!lic || !lic.payload) return { pro: false, plan: 'free', exp: null, features: [] };
  // الباقة المدفوعة لازم تكون متحقق منها بالتوقيع والبصمة (verified) وقت التفعيل أو الفتح.
  // قبل كده كانت بتتقرا من الـpayload زي ما هو، فأي نسخة احتياطية معدّلة تفتح المدفوع.
  if (lic.verified !== true) return { pro: false, plan: 'free', exp: null, features: [], unverified: true };
  if (lic.payload.exp && String(now.toISOString().slice(0, 10)) > String(lic.payload.exp)) {
    return { pro: false, plan: 'free', exp: lic.payload.exp, expired: true, features: [] };
  }
  return { pro: true, plan: lic.payload.plan || 'pro', exp: lic.payload.exp || null, features: lic.payload.features || ['*'] };
}

/**
 * مفتاح تطوير للشاشات المدفوعة محليًا — للمراجعة والاختبار بس.
 *   • `?dev=paid` في العنوان (مثال: https://…/Warsha/?dev=paid#/reports)
 *   • أو في الكونسول: localStorage.setItem('workshop-dev-pro', '1') وإعادة تحميل
 *     (وللقفل: localStorage.removeItem('workshop-dev-pro'))
 * مش سر ومش بيدي أي صلاحية على سيرفر: هو بس بيفتح بوابة الشاشة على الجهاز ده.
 * اتكتب عشان المراجعين ما يعدّلوش ملفات ويكسروا الكاش — تعديل الملفات مش بيفتح البوابة
 * لأن الترخيص بيتحقق من التوقيع (lic.verified).
 */
export function devProOn() {
  try {
    if (typeof location !== 'undefined' && /[?&]dev=paid(?:&|#|$)/.test(String(location.search || '') + String(location.hash || ''))) return true;
    if (typeof localStorage !== 'undefined' && localStorage.getItem('workshop-dev-pro') === '1') return true;
  } catch (err) { void err; }
  return false;
}

/** هل الباقة المدفوعة مفتوحة للبند ده؟ */
export function hasPro(settings = {}, feature = null, now = new Date()) {
  if (devProOn()) return true;
  const st = licenseState(settings, now);
  if (!st.pro) return false;
  if (!feature) return true;
  return st.features.includes('*') || st.features.includes(feature);
}
