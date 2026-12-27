// عدّاد الفتح: أصغر حاجة ممكنة، ومفصولة عن البرنامج كله.
//
// اللي بيتبعت: معرّف الجهاز، نسخة البرنامج، أول وآخر فتح، وعدد الفتحات على الجهاز ده.
// اللي مش بيتبعت: اسم الورشة، التليفون، أي عميل، أي مبلغ، أي حاجة عن الشغل.
//
// القواعد:
//  • مفيش نت؟ بنسكت خالص: مفيش انتظار، مفيش رسالة، ومفيش أي تعطيل لفتح البرنامج.
//  • فشل الإرسال؟ بنسجّله محليًا (فشل كام مرة) وبنجرّبه تاني مع الفتحة الجاية.
//  • اللي بيتبعت هو العدد التراكمي على الجهاز (مش فرق)، فضَياع فتحة ما بيتكررش
//    وما بينقصش العدد — أسوأ حالة: آخر فتحة اتأخرت لحد الفتحة اللي بعدها.

export const COUNTER_URL = 'https://warsha-counter.mena-warsha.workers.dev';

// مفتاح قراءة الأرقام الكلية. ده مش سر: البرنامج مفتوح المصدر ومحمّل على نت، فأي حد
// يفتح كود الموقع يقدر يقراه. وظيفته إن الأرقام ما تبقاش مكشوفة للعابر، والشاشة نفسها
// لصاحب الورشة بس (صلاحية الدور). اللي عايز قفل حقيقي: كود من الإعدادات بيتكتب مرة.
export const COUNTER_READ_KEY = '98869b80348c05dfbd1158ac';

const LOCAL_KEY = 'warsha:counter';
// معرّف العدّاد: عشوائي بالكامل، ومفصول عن بصمة الجهاز وعن كود الترخيص.
// مفيش فيه أي بيانات عن الشخص أو الورشة، ووظيفته الوحيدة عدّ الأجهزة.
const ANON_KEY = 'warsha:anon';
export function counterAnonId() {
  try {
    const saved = localStorage.getItem(ANON_KEY);
    if (saved && /^[A-Za-z0-9_-]{8,64}$/.test(saved)) return saved;
  } catch (e) { /* تخزين مقفول: بنولّد واحد للجلسة */ }
  const bytes = new Uint8Array(12);
  try { crypto.getRandomValues(bytes); } catch (e) { for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256); }
  const id = 'a' + Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  try { localStorage.setItem(ANON_KEY, id); } catch (e) { /* مش حرج */ }
  return id;
}

// v1046: العدّاد كان بيبعت مع **كل** فتحة، وكل فتحة = كتابة واحدة على KV.
// حد Cloudflare المجاني 1,000 كتابة في اليوم، فالتطبيق اللي بيفتح 40 مرة في اليوم
// على جهاز واحد كان بيقرب من الحد لوحده — والتشغيل التجريبي كان بيزوّد فوقه.
// القاعدة الجديدة: أقصى إرسال واحد كل 6 ساعات لكل جهاز (العدد تراكمي محليًا،
// فمفيش فتحة بتضيع — بس آخر إرسال بيبقى أحدث شوية)، وصفر إرسال من التشغيل التجريبي.
const SEND_GAP_MS = 6 * 60 * 60 * 1000;

/** تشغيل تجريبي/محلي؟ (نسخة تجريبية، أو سيرفر محلي، أو ملف على الجهاز) */
export function counterTestRun() {
  try {
    const proto = String(location.protocol || '');
    if (/^(file|blob):/.test(proto)) return true;
    const host = String(location.hostname || '');
    if (!host || host === 'localhost' || host === '127.0.0.1' || /\.local$/.test(host)) return true;
    const q = new URLSearchParams(location.search || '');
    for (const k of ['demo', 'dev', 'fresh', 'test']) if (q.has(k)) return true;
    return false;
  } catch (e) { return true; }
}

/** قرار الإرسال: تجريبي؟ خلاص لأ. لسه بعت قريب؟ استنى. فشل 3 مرات؟ هدّي أسبوع. */
export function counterShouldSend(rec = {}, now = Date.now(), testRun = false) {
  if (testRun) return { send: false, reason: 'test-run' };
  const last = Date.parse(rec.sentAt || '');
  if (Number.isFinite(last) && now - last < SEND_GAP_MS) return { send: false, reason: 'recent' };
  const lastFail = Date.parse(rec.lastFailAt || '');
  if ((Number(rec.fails) || 0) >= 3 && Number.isFinite(lastFail) && now - lastFail < 7 * 24 * 3600 * 1000) {
    return { send: false, reason: 'backoff' };
  }
  return { send: true };
}

export function counterLocal() {
  try {
    const rec = JSON.parse(localStorage.getItem(LOCAL_KEY) || 'null');
    if (rec && typeof rec === 'object') return rec;
  } catch (e) { /* تخزين مقفول: بنشتغل من غير عدّاد محلي */ }
  return { opens: 0, firstOpenAt: '', lastOpenAt: '', lastVersion: '', sentAt: '', fails: 0 };
}

function writeLocal(rec) {
  try { localStorage.setItem(LOCAL_KEY, JSON.stringify(rec)); } catch (e) { /* مش حرج */ }
}

/** بينده مع كل فتحة: بيزوّد العدّاد المحلي فورًا، وبعدين يحاول يبعت في الخلفية. */
export function counterCountOpen(version) {
  const now = new Date().toISOString();
  const rec = counterLocal();
  rec.opens = (Number(rec.opens) || 0) + 1;
  rec.firstOpenAt = rec.firstOpenAt || now;
  rec.lastOpenAt = now;
  rec.lastVersion = String(version || '');
  writeLocal(rec);
  return rec;
}

/**
 * إرسال الفتحة. بيرجع {ok, reason} — الشاشة بتقول الحقيقة، ومفيش هنا أي رسالة للمستخدم
 * لأن الفتحة نفسها ما تستناش الإرسال.
 */
export async function counterSend({ id, version, timeoutMs = 6000 } = {}) {
  const rec = counterLocal();
  const device = String(id || '').trim();
  if (!device) return { ok: false, reason: 'no-device' };
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return { ok: false, reason: 'offline' };
  const body = {
    id: device,
    v: String(version || rec.lastVersion || ''),
    o: Number(rec.opens) || 1,
    f: rec.firstOpenAt || '',
    l: rec.lastOpenAt || new Date().toISOString()
  };
  const ctl = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = ctl ? setTimeout(() => { try { ctl.abort(); } catch (e) { void e; } }, timeoutMs) : null;
  try {
    const res = await fetch(`${COUNTER_URL}/hit`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
      keepalive: true,
      signal: ctl ? ctl.signal : undefined
    });
    if (!res || !res.ok) throw new Error(`http-${res ? res.status : 'none'}`);
    const next = counterLocal();
    next.sentAt = new Date().toISOString();
    next.fails = 0;
    next.lastSentOpens = body.o;
    writeLocal(next);
    return { ok: true };
  } catch (err) {
    const next = counterLocal();
    next.fails = (Number(next.fails) || 0) + 1;
    next.lastFailAt = new Date().toISOString();
    next.lastError = String((err && err.name) || (err && err.message) || 'fail');
    writeLocal(next);
    return { ok: false, reason: 'send-failed' };
  } finally {
    if (timer) clearTimeout(timer);
  }
}

/** بينده من boot: ما بيستناش، وما بيعطّلش أي حاجة لو النت مقفول أو السيرفر وقع. */
export function counterBootPing({ version, delayMs = 2500 } = {}) {
  counterCountOpen(version);
  // السيرفر مش منشور/واقع؟ ما نزنّش على الشبكة كل فتحة: بعد ٣ فشل ورا بعض
  // بنهدّي أسبوع، وبعدها بنجرّب تاني. العدّ المحلي بيفضل شغال زي ما هو.
  const rec = counterLocal();
  const verdict = counterShouldSend(rec, Date.now(), counterTestRun());
  if (!verdict.send) return;
  const fire = () => { counterSend({ id: counterAnonId(), version }).catch(() => {}); };
  try {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return;
    setTimeout(fire, delayMs);
  } catch (e) { /* مش حرج */ }
}

/** الأرقام الكلية من السيرفر. بترجع {ok:false, reason} بدل ما تختلق أرقام. */
export async function counterFetchStats({ timeoutMs = 8000 } = {}) {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return { ok: false, reason: 'offline' };
  const ctl = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = ctl ? setTimeout(() => { try { ctl.abort(); } catch (e) { void e; } }, timeoutMs) : null;
  try {
    const res = await fetch(`${COUNTER_URL}/stats`, { headers: { 'x-k': COUNTER_READ_KEY }, signal: ctl ? ctl.signal : undefined });
    if (!res || !res.ok) throw new Error(`http-${res ? res.status : 'none'}`);
    const data = await res.json();
    return { ok: true, stats: data };
  } catch (err) {
    return { ok: false, reason: 'fetch-failed', detail: String((err && err.message) || err) };
  } finally {
    if (timer) clearTimeout(timer);
  }
}
