// فيديو قصير للوحدة: بيلف المجسم وبيرسم بياناته، وبيتسجل من نفس الـcanvas على الجهاز.
// مفيش سيرفر ومفيش رفع: MediaRecorder بيسجل الـcanvas stream، والملف بيتشارك على واتساب.
import { render3d, depthOf } from './view3d.js';
import { egp, arDigitsKeepingPhones, arDatesInText } from './model.js';

function pickMime() {
  const list = ['video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'];
  for (const t of list) {
    try { if (window.MediaRecorder && MediaRecorder.isTypeSupported(t)) return t; } catch (e) {}
  }
  return null;
}

/** كل نص بيترسم على الكانفس بيعدي من هنا: أرقام عربية زي الشاشة والورق. */
const digitsOn = (ctx) => {
  const raw = ctx.fillText.bind(ctx);
  ctx.fillText = (text, x, y, maxWidth) => raw(arDigitsKeepingPhones(arDatesInText(text)), x, y, maxWidth);
  return ctx;
};

export const videoSupported = () => !!(window.MediaRecorder && pickMime());

/**
 * مشهد الفيديو: نفس رندر الصورة الثابتة (نفس الكاميرا والإضاءة والظل والأرضية)،
 * بس الكاميرا بتلف حوالين الوحدة. الوحدة واقفة في حنية محايدة بنفس ألوان الشاشة.
 */
export function unitScene(unit, settings = {}) {
  const w = Math.max(40, Number(unit.widthCm) || 120);
  const h = Math.max(40, Number(unit.heightCm) || 120);
  const dep = depthOf(unit, settings);
  const roomW = Math.round(w + 120);
  const roomD = Math.round(dep + 90);
  const roomH = Math.round(h + 60);
  const room = { widthCm: roomW, depthCm: roomD, heightCm: roomH, openings: [] };
  // الوحدة ملزوقة في الحيطة الخلفية زي ما بتتركب فعلاً، مش واقفة في نص الأوضة
  const placed = { ...unit, placement: { xCm: Math.round((roomW - w) / 2), yCm: roomD - dep - 6, rotationDeg: 0 } };
  return { room, units: [placed], settings, selectedId: null };
}

/** بيسجل فيديو للوحدة وبيرجّع ملف جاهز للمشاركة. */
export async function recordUnitVideo(unit, settings, opts = {}) {
  if (!videoSupported()) throw new Error('المتصفح ده مابيسجلش فيديو — استخدم صورة أو طباعة.');
  const seconds = opts.seconds || 6;
  const fps = opts.fps || 24;
  const W = opts.width || 720;
  const H = Math.round(W * 0.75);
  const canvas = document.createElement('canvas');
  canvas.width = W; canvas.height = H;
  const ctx = digitsOn(canvas.getContext('2d'));
  if (!(Number(unit.widthCm) > 0) || !(Number(unit.heightCm) > 0)) throw new Error('الوحدة من غير مقاسات');
  const scene = unitScene(unit, settings);

  const mime = pickMime();
  const stream = canvas.captureStream(fps);
  const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: opts.bitrate || 2200000 });
  const chunks = [];
  rec.ondataavailable = (e) => { if (e.data && e.data.size) chunks.push(e.data); };
  // خطأ من المسجّل نفسه (جهاز/كوديك) لازم يوصل للمستخدم كرسالة، مش يسيب الزرار معلّق
  let recError = null;
  rec.onerror = (e) => { recError = (e && e.error && e.error.message) || 'recorder-error'; };

  const draw = (t) => {
    // رايحة جاية ±٧٥° — لفة كاملة على شباك مسطح بتدي نص الفيديو حرف جانبي فاضي
    const phase = Math.min(t, seconds) / seconds;
    const yaw = 75 * Math.sin(phase * Math.PI * 2);
    render3d(ctx, scene, { w: W, h: H, yaw, el: 22, fov: 34, dist: 3.1, shadow: true });
    ctx.direction = 'rtl';
    ctx.textAlign = 'right';
    ctx.fillStyle = 'rgba(25,29,33,.92)';
    ctx.fillRect(0, H - 78, W, 78);
    ctx.fillStyle = '#fff';
    ctx.font = '700 30px "Segoe UI", Tahoma, sans-serif';
    ctx.fillText(unit.name || 'الوحدة', W - 24, H - 44);
    ctx.font = '22px "Segoe UI", Tahoma, sans-serif';
    const dims = `${unit.widthCm} × ${unit.heightCm} سم`.replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));
    const extra = [unit.leaves ? `${unit.leaves} درفة` : '', unit.color || ''].filter(Boolean).join(' · ');
    ctx.fillText(extra ? `${dims} · ${extra}` : dims, W - 24, H - 16);
  };

  try { rec.start(); } catch (e) {
    // start() نفسه بيرمي على أجهزة كتير (كوديك مش متاح / مسار مش مسموح)
    stream.getTracks().forEach((t) => t.stop());
    throw new Error('الجهاز ده مش بيدعم تسجيل الفيديو — استخدم صورة أو طباعة بدلًا منه.');
  }
  const t0 = performance.now();
  await new Promise((resolve) => {
    const loop = () => {
      const t = (performance.now() - t0) / 1000;
      draw(t);
      if (t < seconds) requestAnimationFrame(loop); else resolve();
    };
    loop();
  });
  try { rec.stop(); } catch (e) { void e; }
  // الحارس ده مهم: لو المتصفح قال إنه بيدعم التسجيل لكن ما سجلش فعلًا (بيحصل على
  // أجهزة/متصفحات معيّنة)، الحدث onstop ما بيجيش أبدًا والزرار يفضل «بيسجل…» للأبد
  // من غير أي كلمة للمستخدم. بعد ٨ ثواني بنقولها صريحة بدل ما نسيب الشاشة ساكتة.
  await Promise.race([
    new Promise((r) => { rec.onstop = r; }),
    new Promise((_, rej) => setTimeout(() => rej(new Error('التسجيل ما خلصش — المتصفح ده مش بيسجل فيديو. استخدم صورة أو طباعة.')), 8000))
  ]);
  stream.getTracks().forEach((t) => t.stop());

  if (recError) throw new Error('التسجيل ما كمّلش — جرّب تاني أو استخدم صورة.');
  const ext = mime.includes('mp4') ? 'mp4' : 'webm';
  const blob = new Blob(chunks, { type: mime });
  if (!blob.size) throw new Error('التسجيل طلع فاضي — جرّب تاني أو استخدم صورة.');
  const file = new File([blob], `وحدة-${unit.widthCm}x${unit.heightCm}.${ext}`, { type: mime });
  return { file, blob, mime, ext };
}

/** بيسجل وبيشارك على واتساب، ولو المشاركة مش متاحة بينزّل الملف. */
export async function shareUnitVideo(unit, settings, opts = {}) {
  const { file } = await recordUnitVideo(unit, settings, opts);
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    await navigator.share({ files: [file], title: 'الوحدة' });
    return 'shared';
  }
  const url = URL.createObjectURL(file);
  const a = document.createElement('a');
  a.href = url; a.download = file.name; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
  return 'downloaded';
}
