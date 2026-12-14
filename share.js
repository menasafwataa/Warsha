// صورة الفاتورة للمشاركة على واتساب: بترسم على canvas على الجهاز، مفيش سيرفر ومفيش نت.
import { sceneImage } from './scene3d.js';
import { egp, arDigitsKeepingPhones, arDatesInText } from './model.js';

/** كل نص بيترسم على الكانفس بيعدي من هنا: أرقام عربية زي الشاشة والورق. */
const digitsOn = (ctx) => {
  const raw = ctx.fillText.bind(ctx);
  ctx.fillText = (text, x, y, maxWidth) => raw(arDigitsKeepingPhones(arDatesInText(text)), x, y, maxWidth);
  return ctx;
};

export function buildShareCanvas(data, settings) {
  const W = 760;
  const pad = 34;
  const cv = document.createElement('canvas');
  const ctx = digitsOn(cv.getContext('2d'));
  const font = (px, bold) => `${bold ? '700 ' : ''}${px}px "Segoe UI", Tahoma, "Noto Naskh Arabic", sans-serif`;
  // نقيس الطول الأول
  const lines = data.lines || [];
  const extras = data.extras || [];
  let scene = null;
  if (data.units && data.units.length) {
    try { scene = sceneImage(data.units[0], settings, 560); } catch (e) { scene = null; }
  }
  const sceneH = scene ? 300 : 0;
  const rowH = 34;
  const H = pad + 92 + sceneH + 30 + (lines.length + extras.length) * rowH + 40 + 130 + (Number(data.returned) > 0 ? 48 : 0) + pad;
  cv.width = W; cv.height = Math.max(H, 420);
  // مهم: تغيير مقاس الكانفس بيرجّع حالة الرسم للافتراضي (محاذاة لليسار واتجاه ltr)،
  // فلازم المحاذاة والاتجاه يتظبطوا بعد المقاس — وإلا النص بيتقص من حافة الصورة
  ctx.direction = 'rtl';
  ctx.textAlign = 'right';

  ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, cv.width, cv.height);
  ctx.fillStyle = '#0f3d3e'; ctx.fillRect(0, 0, cv.width, 8);

  let y = pad + 22;
  ctx.fillStyle = '#16302f';
  ctx.font = font(30, true); ctx.fillText(settings.workshop.name || 'الورشة', W - pad, y);
  y += 26;
  ctx.font = font(17); ctx.fillStyle = '#5b6f6e';
  if (settings.workshop.phone) { ctx.fillText(settings.workshop.phone, W - pad, y); y += 22; }
  ctx.fillText(`${data.title || 'مقايسة'} · ${data.date || ''}`, W - pad, y); y += 24;
  ctx.fillStyle = '#16302f'; ctx.font = font(20, true);
  ctx.fillText(`العميل: ${(data.customer || {}).name || '—'}`, W - pad, y);
  if ((data.customer || {}).phone) { ctx.font = font(16); ctx.fillStyle = '#5b6f6e'; ctx.fillText(data.customer.phone, W - pad - 220, y); }
  y += 18;

  if (scene) {
    const img = new Image();
    img.src = scene;
    // الصورة بترسم بعد ما تحمّل، بنستنى بره في toBlob
    ctx.__sceneImg = img;
    ctx.__sceneAt = { y, h: sceneH };
  }
  y += sceneH + 22;

  ctx.strokeStyle = '#e2ded5'; ctx.beginPath(); ctx.moveTo(pad, y); ctx.lineTo(W - pad, y); ctx.stroke();
  y += 26;

  const cols = [W - pad, W - pad - 330, W - pad - 470, W - pad - 590];
  ctx.fillStyle = '#5b6f6e'; ctx.font = font(15, true);
  ctx.fillText('البند', cols[0], y); ctx.fillText('المقاس', cols[1], y);
  ctx.fillText('م²', cols[2], y); ctx.fillText('الإجمالي', cols[3], y);
  y += 24;

  ctx.font = font(16);
  for (const l of lines) {
    ctx.fillStyle = '#16302f';
    ctx.fillText(`${l.name}`, cols[0], y);
    ctx.fillStyle = '#5b6f6e';
    ctx.fillText(l.size || '', cols[1], y);
    ctx.fillText(String(l.areaM2 != null ? l.areaM2 : ''), cols[2], y);
    ctx.fillStyle = '#16302f';
    ctx.fillText(egp(l.total), cols[3], y);
    y += rowH;
    ctx.strokeStyle = '#f0ece5'; ctx.beginPath(); ctx.moveTo(pad, y - 10); ctx.lineTo(W - pad, y - 10); ctx.stroke();
  }
  for (const e of extras) {
    ctx.fillStyle = '#16302f'; ctx.fillText(e.name, cols[0], y);
    ctx.fillStyle = '#5b6f6e'; ctx.fillText(e.qty > 1 ? `${e.qty} ${e.unit || ''}` : 'مصاريف', cols[1], y);
    ctx.fillStyle = '#16302f'; ctx.fillText(egp(e.amount), cols[3], y);
    y += rowH;
  }

  y += 12;
  ctx.fillStyle = '#0f3d3e'; ctx.fillRect(pad, y - 6, W - 2 * pad, 2);
  y += 30;
  if (data.taxAmount > 0) {
    ctx.fillStyle = '#5b6f6e'; ctx.font = font(19);
    ctx.fillText(`ضريبة القيمة المضافة ${data.taxRate}٪`, W - pad, y);
    ctx.fillText(egp(data.taxAmount), W - pad - 260, y);
    y += 26;
  }
  ctx.fillStyle = '#16302f'; ctx.font = font(26, true);
  ctx.fillText(data.taxAmount > 0 ? 'الإجمالي شامل الضريبة' : 'الإجمالي', W - pad, y);
  ctx.fillText(egp(data.total), W - pad - 260, y);
  y += 30;
  if (data.taxAmount > 0 && (data.taxWorkshopNumber || data.taxCustomerNumber)) {
    ctx.font = font(15); ctx.fillStyle = '#5b6f6e';
    ctx.fillText(`رقم ضريبي: الورشة ${data.taxWorkshopNumber || '—'} · العميل ${data.taxCustomerNumber || '—'}`, W - pad, y);
    y += 22;
  }
  // نفس تفصيل الفاتورة: المرتجعات سطر مستقل، والصافي = الإجمالي − المرتجعات، والباقي = الصافي − المدفوع
  if (Number(data.returned) > 0) {
    ctx.font = font(17); ctx.fillStyle = '#5b6f6e';
    ctx.fillText('المرتجعات', W - pad, y); ctx.fillText(egp(-Math.abs(Number(data.returned))), W - pad - 260, y); y += 24;
    ctx.fillStyle = '#16302f'; ctx.font = font(18, true);
    ctx.fillText('الصافي', W - pad, y); ctx.fillText(egp(data.net != null ? data.net : data.total), W - pad - 260, y); y += 24;
  }
  ctx.font = font(17); ctx.fillStyle = '#5b6f6e';
  if (data.paid != null) { ctx.fillText(`المدفوع ${egp(data.paid)} · الباقي ${egp(data.remaining)}`, W - pad, y); y += 24; }
  if (data.deposit) { ctx.fillText(`العربون ${egp(data.deposit)} · الباقي ${egp(data.total - data.deposit)}`, W - pad, y); }
  ctx.font = font(14); ctx.fillStyle = '#8a9a99';
  ctx.fillText('الأرقام محسوبة من مقاسات الشغل — راجعها قبل التنفيذ', W - pad, cv.height - pad + 8);

  return cv;
}

async function ready(cv) {
  const ctx = digitsOn(cv.getContext('2d'));
  if (ctx.__sceneImg) {
    const img = ctx.__sceneImg;
    if (!img.complete) await new Promise((r) => { img.onload = r; img.onerror = r; });
    try { ctx.drawImage(img, 34, ctx.__sceneAt.y - 10, cv.width - 68, ctx.__sceneAt.h - 20); } catch (e) {}
  }
  return cv;
}

/** بيشارك صورة الفاتورة، ولو المشاركة مش متاحة بينزّلها. */
export async function shareInvoiceImage(data, settings) {
  const cv = buildShareCanvas(data, settings);
  await ready(cv);
  const blob = await new Promise((r) => cv.toBlob(r, 'image/png'));
  if (!blob) throw new Error('مش قادر يعمل الصورة');
  const name = `فاتورة-${(data.title || 'مقايسة').replace(/\s+/g, '-')}.png`;
  const file = new File([blob], name, { type: 'image/png' });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    await navigator.share({ files: [file], title: data.title || 'مقايسة' });
    return 'shared';
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  return 'downloaded';
}
