// فيديو قصير للوحدة: بيلف المجسم وبيرسم بياناته، وبيتسجل من نفس الـcanvas على الجهاز.
// مفيش سيرفر ومفيش رفع: MediaRecorder بيسجل الـcanvas stream، والملف بيتشارك على واتساب.
import { buildBoxes, renderBoxes } from './scene3d.js';

const egp = (n) => new Intl.NumberFormat('ar-EG', { maximumFractionDigits: 0 }).format(Math.round(Number(n) || 0)) + ' ج';

function pickMime() {
  const list = ['video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'];
  for (const t of list) {
    try { if (window.MediaRecorder && MediaRecorder.isTypeSupported(t)) return t; } catch (e) {}
  }
  return null;
}

export const videoSupported = () => !!(window.MediaRecorder && pickMime());

/** بيسجل فيديو للوحدة وبيرجّع ملف جاهز للمشاركة. */
export async function recordUnitVideo(unit, settings, opts = {}) {
  if (!videoSupported()) throw new Error('المتصفح ده مابيسجلش فيديو — استخدم صورة أو طباعة.');
  const seconds = opts.seconds || 6;
  const fps = opts.fps || 24;
  const W = opts.width || 720;
  const H = Math.round(W * 0.75);
  const canvas = document.createElement('canvas');
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d');
  const boxes = buildBoxes(unit, settings);
  if (!boxes.length) throw new Error('الوحدة من غير مقاسات');

  const mime = pickMime();
  const stream = canvas.captureStream(fps);
  const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: opts.bitrate || 2200000 });
  const chunks = [];
  rec.ondataavailable = (e) => { if (e.data && e.data.size) chunks.push(e.data); };

  const draw = (t) => {
    const yaw = -0.95 + (Math.min(t, seconds) / seconds) * 1.9;
    renderBoxes(canvas, boxes, { width: W, height: H, yaw, pitch: 0.16, pixelRatio: 1, background: '#f4f1ea' });
    ctx.direction = 'rtl';
    ctx.textAlign = 'right';
    ctx.fillStyle = 'rgba(15,61,62,.92)';
    ctx.fillRect(0, H - 78, W, 78);
    ctx.fillStyle = '#fff';
    ctx.font = '700 30px "Segoe UI", Tahoma, sans-serif';
    ctx.fillText(unit.name || 'الوحدة', W - 24, H - 44);
    ctx.font = '22px "Segoe UI", Tahoma, sans-serif';
    ctx.fillText(`${unit.widthCm} × ${unit.heightCm} سم${unit.leaves ? ' · ' + unit.leaves + ' درفة' : ''} · ${unit.color || ''}`, W - 24, H - 16);
  };

  rec.start();
  const t0 = performance.now();
  await new Promise((resolve) => {
    const loop = () => {
      const t = (performance.now() - t0) / 1000;
      draw(t);
      if (t < seconds) requestAnimationFrame(loop); else resolve();
    };
    loop();
  });
  rec.stop();
  await new Promise((r) => { rec.onstop = r; });
  stream.getTracks().forEach((t) => t.stop());

  const ext = mime.includes('mp4') ? 'mp4' : 'webm';
  const blob = new Blob(chunks, { type: mime });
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
