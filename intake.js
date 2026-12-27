// صفحة الاستقبال: الاسم ورقم التليفون واللوكيشن.
//
// مينا (٢٥ ديسمبر ٢٠٢٦): أول ما حد يفتح البرنامج يكتب اسمه ورقمه ولوكيشن الورشة،
// والبيانات توصل عنده في مكان واحد — شيت «طلبات البرامج» + إيميل تنبيه.
//
// اللي بيتبعت: الاسم، التليفون، اللوكيشن، اسم البرنامج، نسخة البرنامج. بس.
// مفيش أي حاجة عن الشغل: لا عملاء، ولا أوامر، ولا مبالغ، ولا صور.
//
// القواعد:
//  • أوفلاين: الطلب بيتحفظ على الجهاز، وبيتبعت أول ما النت يرجع (أول فتحة بعده).
//  • مفيش مفتاح ولا سر في الكود: الفورم بيقبل POST عادي، ومحدش يقدر يقرا الشيت غير صاحبه.
//  • الفشل بيسكت: البرنامج بيفتح عادي، والمحاولة بتتعاد في الفتحة الجاية.

import { counterTestRun } from './counter.js';

export const INTAKE = {
  program: 'ورشة الألوميتال',
  // فورم «طلبات البرامج» — الردود بتنزل في شيت واحد في درايف صاحب البرنامج.
  form: 'https://docs.google.com/forms/d/e/1FAIpQLSdCaBVSwR5puGiOSv5ivpQtj9U56_kzRL9aSDPQ7UGywUJfLQ/formResponse',
  entries: {
    name: 'entry.1827037642',
    phone: 'entry.1991967268',
    location: 'entry.1365655439',
    program: 'entry.1930711157',
    version: 'entry.1711740672'
  }
};

const KEY = 'warsha:intake';

/** السجل المحفوظ: {name, phone, lat, lon, acc, address, at, sentAt, fails}. */
export function intakeRead() {
  try {
    const rec = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (rec && typeof rec === 'object') return rec;
  } catch (e) { /* تخزين مقفول */ }
  return null;
}

export function intakeSave(patch) {
  const next = { ...(intakeRead() || {}), ...patch };
  try { localStorage.setItem(KEY, JSON.stringify(next)); } catch (e) { /* مش حرج */ }
  return next;
}

/** هل البيانات اتكتبت فعلًا؟ (الشاشة بتفتح لو الاسم والتليفون واللوكيشن موجودين). */
export function intakeDone() {
  const r = intakeRead();
  return !!(r && String(r.name || '').trim().length >= 2 && String(r.phone || '').trim().length >= 8 &&
    (Number.isFinite(Number(r.lat)) || String(r.address || '').trim().length >= 3));
}

/** اللوكيشن في سطر واحد: الإحداثيات لو موجودة، والعنوان المكتوب لو موجود. */
export function intakeLocationText(r = intakeRead() || {}) {
  const bits = [];
  if (Number.isFinite(Number(r.lat)) && Number.isFinite(Number(r.lon))) {
    const acc = Number(r.acc);
    bits.push(`${Number(r.lat).toFixed(6)},${Number(r.lon).toFixed(6)}` + (Number.isFinite(acc) ? ` (±${Math.round(acc)}م)` : ''));
  }
  const addr = String(r.address || '').trim();
  if (addr) bits.push(addr);
  return bits.join(' — ');
}

function body(r, version) {
  const p = new URLSearchParams();
  p.set(INTAKE.entries.name, String(r.name || '').trim().slice(0, 120));
  p.set(INTAKE.entries.phone, String(r.phone || '').trim().slice(0, 30));
  p.set(INTAKE.entries.location, intakeLocationText(r).slice(0, 400));
  p.set(INTAKE.entries.program, INTAKE.program);
  p.set(INTAKE.entries.version, String(version || '').slice(0, 40));
  return p;
}

/**
 * الإرسال. بيرجع {ok, reason} — والنداء اللي بينده مش مستني ولا بيعطّل أي شاشة.
 * no-cors: جوجل مش بيدّي CORS على formResponse، والرد مش محتاجينه — الطلب نفسه هو الإثبات.
 */
export async function intakeSend(version, { timeoutMs = 10000 } = {}) {
  // v1046: التشغيل التجريبي ما يبعتش لشيت «طلبات البرامج» الحقيقي. كان كل سكربت
  // اختبار بيملا شاشة الاستقبال ويحفظ، فكل تشغيلة كانت بتزوّد رد في الشيت وإيميل عند صاحبه.
  if (counterTestRun()) return { ok: false, reason: 'test-run' };
  const r = intakeRead();
  if (!r || !String(r.phone || '').trim()) return { ok: false, reason: 'no-data' };
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return { ok: false, reason: 'offline' };
  const ctl = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = ctl ? setTimeout(() => { try { ctl.abort(); } catch (e) { void e; } }, timeoutMs) : null;
  try {
    await fetch(INTAKE.form, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'content-type': 'application/x-www-form-urlencoded;charset=UTF-8' },
      body: body(r, version).toString(),
      keepalive: true,
      signal: ctl ? ctl.signal : undefined
    });
    intakeSave({ sentAt: new Date().toISOString(), fails: 0 });
    return { ok: true };
  } catch (err) {
    const cur = intakeRead() || {};
    intakeSave({ fails: (Number(cur.fails) || 0) + 1, lastFailAt: new Date().toISOString() });
    return { ok: false, reason: 'send-failed' };
  } finally {
    if (timer) clearTimeout(timer);
  }
}

/** في كل فتحة: لو البيانات متسجلة ولسه ما اتبعتتش، بنجرّب في الخلفية. */
export function intakeRetry(version) {
  if (counterTestRun()) return;
  const r = intakeRead();
  if (!r || r.sentAt) return;
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return;
  setTimeout(() => { intakeSend(version).catch(() => {}); }, 2500);
}
