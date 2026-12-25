// الصور على الجهاز: صورة اللون أو صنف الكتالوج أو صورة المعرض بتتصغّر لـ~٨٠٠px
// وبتتخزن في IndexedDB لوحدها، والسجل (اللون، الصنف، المعرض) بيشيل معرّفها بس —
// عشان نسخة الإعدادات والنسخة الاحتياطية تفضل صغيرة، والصور تفضل شغالة من غير نت.
import { put, get, del } from './db.js';

export const MEDIA_STORE = 'media';
export const PHOTO_MAX_SIDE = 800;
export const PHOTO_QUALITY = 0.72;

const urls = new Map();          // معرّف → objectURL (مرة واحدة، وكل الشاشات بتستخدمها)

export const mediaId = (prefix = 'img') => `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;

/** يفكّ الصورة من ملف الكاميرا أو المعرض. */
async function decode(file) {
  if (typeof createImageBitmap === 'function') {
    try { return await createImageBitmap(file); } catch (e) { void e; }
  }
  const url = URL.createObjectURL(file);
  try {
    return await new Promise((res, rej) => {
      const img = new Image();
      img.onload = () => res(img);
      img.onerror = () => rej(new Error('الصورة مش مقروءة'));
      img.src = url;
    });
  } finally { setTimeout(() => URL.revokeObjectURL(url), 2000); }
}

/** بيصغّر الصورة لأقصى ضلع ٨٠٠px ويرجّع Blob JPEG خفيف. */
export async function shrinkPhoto(file, { maxSide = PHOTO_MAX_SIDE, quality = PHOTO_QUALITY } = {}) {
  const src = await decode(file);
  const sw = src.width || src.naturalWidth || 0;
  const sh = src.height || src.naturalHeight || 0;
  if (!(sw > 0 && sh > 0)) return null;
  const k = Math.min(1, maxSide / Math.max(sw, sh));
  const w = Math.max(1, Math.round(sw * k));
  const h = Math.max(1, Math.round(sh * k));
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  const c = cv.getContext('2d');
  c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h);      // الشفافية تبقى أبيض مش أسود في JPEG
  c.drawImage(src, 0, 0, w, h);
  if (src.close) src.close();
  const blob = await new Promise((res) => cv.toBlob(res, 'image/jpeg', quality));
  return blob ? { blob, w, h } : null;
}

/** يحفظ صورة من ملف (بيصغّرها الأول) ويرجّع معرّفها. */
export async function savePhotoFile(file, { id = mediaId('img'), maxSide, quality } = {}) {
  const small = await shrinkPhoto(file, { maxSide, quality });
  if (!small) throw new Error('الصورة مش مقروءة');
  return putPhoto(id, small.blob, { w: small.w, h: small.h });
}

/** يحفظ Blob جاهز (لقطة شاشة مثلًا) ويرجّع معرّفها. */
export async function putPhoto(id, blob, extra = {}) {
  await put(MEDIA_STORE, { id, blob, at: new Date().toISOString(), ...extra });
  urls.delete(id);
  return id;
}

export const getPhoto = (id) => (id ? get(MEDIA_STORE, id) : Promise.resolve(null));

export async function photoBlob(id) {
  const row = await getPhoto(id);
  return row && row.blob ? row.blob : null;
}

/** رابط الصورة للعرض — بيتعمل مرة ويفضل في الذاكرة. */
export async function photoUrl(id) {
  if (!id) return null;
  if (urls.has(id)) return urls.get(id);
  const blob = await photoBlob(id);
  if (!blob) return null;
  const url = URL.createObjectURL(blob);
  urls.set(id, url);
  return url;
}

/** الصورة كـelement جاهز (للـ3D). */
export async function photoImage(id) {
  const url = await photoUrl(id);
  if (!url) return null;
  return new Promise((res) => {
    const img = new Image();
    img.onload = () => res(img);
    img.onerror = () => res(null);
    img.src = url;
  });
}

export async function dropPhoto(id) {
  if (!id) return;
  const url = urls.get(id);
  if (url) { URL.revokeObjectURL(url); urls.delete(id); }
  try { await del(MEDIA_STORE, id); } catch (e) { void e; }
}

/**
 * بيلوّن الصور اللي في الشاشة: أي عنصر عليه data-photo="معرّف" بياخد صورته.
 * اللي معرّفه فاضي أو مش موجود بيتشال عشان ما يفضلش مربع مكسور.
 */
export async function hydratePhotos(root = document) {
  const els = [...root.querySelectorAll('[data-photo]')];
  for (const el of els) {
    const id = el.getAttribute('data-photo');
    const url = id ? await photoUrl(id) : null;
    if (!url) {
      el.removeAttribute('src');
      el.style.backgroundImage = '';
      el.classList.add('noimg');
      continue;
    }
    el.classList.remove('noimg');
    if (el.tagName === 'IMG') el.src = url;
    else el.style.backgroundImage = `url("${url}")`;
  }
  return els.length;
}

/** ملف جاهز للمشاركة من صورة محفوظة. */
export async function photoFile(id, name = 'صورة.jpg') {
  const blob = await photoBlob(id);
  return blob ? new File([blob], name, { type: blob.type || 'image/jpeg' }) : null;
}
