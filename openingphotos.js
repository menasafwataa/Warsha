// صور الفتحات: صورة (أو أكتر) لكل فتحة/وحدة في أمر الشغل.
//
// الورشة بتصوّر الفتحة على الطبيعة قبل التصنيع، والصورة بتتربط بالبند نفسه (الوحدة)،
// فالصنايعي على البنش يشوف الفتحة الحقيقية مش المقاس على الورق بس.
//
// الصورة نفسها بتتخزن في مخزن الصور (media.js) بعد ما تتصغّر، وسجل الأمر بيشيل معرّفاتها
// بس — عشان النسخة الاحتياطية تفضل خفيفة والصور تفضل على الجهاز من غير نت.

import { savePhotoFile, photoUrl, getPhoto, shrinkPhoto, putPhoto } from './media.js';
import { getAll, del } from './db.js';

export const MAX_PHOTOS_PER_OPENING = 6;

/** مفتاح الفتحة جوه الأمر: معرّف الوحدة، ولو مش موجود رقمها. */
export function openingKey(unit, index = 0) {
  if (unit && unit.id) return String(unit.id);
  return `u${Number(index) + 1}`;
}

/** صور فتحة واحدة من خريطة الأمر (شكلها { [openingKey]: [photoId] }). */
export function photosOf(photos, key) {
  const list = photos && photos[key];
  return Array.isArray(list) ? list.filter(Boolean) : [];
}

/** هل نقدر نضيف صورة كمان للفتحة دي؟ */
export function canAddPhoto(photos, key, max = MAX_PHOTOS_PER_OPENING) {
  return photosOf(photos, key).length < max;
}

/** إضافة معرّف صورة لخريطة الصور (بترجع خريطة جديدة، مش بتعدّل الأصل). */
export function withPhoto(photos, key, photoId, max = MAX_PHOTOS_PER_OPENING) {
  const next = { ...(photos || {}) };
  const list = photosOf(next, key);
  if (!photoId || list.includes(photoId) || list.length >= max) return next;
  next[key] = [...list, photoId];
  return next;
}

/** شيل صورة من فتحة. */
export function withoutPhoto(photos, key, photoId) {
  const next = { ...(photos || {}) };
  const list = photosOf(next, key).filter((id) => id !== photoId);
  if (list.length) next[key] = list;
  else delete next[key];
  return next;
}

/** عدد صور الأمر كله. */
export function photoCount(photos) {
  return Object.values(photos || {}).reduce((a, l) => a + (Array.isArray(l) ? l.length : 0), 0);
}

/** الفتحات اللي لسه من غير صورة — للتذكير قبل التصنيع. */
export function openingsWithoutPhoto(units = [], photos = {}) {
  return units.filter((u, i) => photosOf(photos, openingKey(u, i)).length === 0);
}

/** حفظ صورة من كاميرا/ملف وربطها بالفتحة. بيرجع {photos, id}. */
export async function attachOpeningPhoto(photos, key, file, max = MAX_PHOTOS_PER_OPENING) {
  if (!file) return { photos: photos || {}, id: null, error: 'مفيش صورة' };
  if (!canAddPhoto(photos, key, max)) return { photos: photos || {}, id: null, error: `الحد ${max} صور للفتحة` };
  if (file.size && file.size > 12 * 1024 * 1024) return { photos: photos || {}, id: null, error: 'الصورة كبيرة (أكتر من ١٢ ميجا)' };
  const id = await savePhotoFile(file, { id: `op-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}` });
  return { photos: withPhoto(photos, key, id, max), id, error: null };
}

/** روابط العرض لصور فتحة. */
export async function openingPhotoUrls(photos, key) {
  const ids = photosOf(photos, key);
  const out = [];
  for (const id of ids) {
    const url = await photoUrl(id);
    if (url) out.push({ id, url });
  }
  return out;
}

/** موجودة فعلًا على الجهاز؟ (بعد استرجاع نسخة قديمة ممكن المعرّف يبقى بلا صورة) */
export async function photoExists(id) {
  const row = await getPhoto(id);
  return !!(row && row.blob);
}

// ===== نسخة مربوطة بأمر شغل (من غير تغيير شكل سجل الأمر) =====
// الصورة بتتحفظ في مخزن الصور ومعاها orderId + openingId، والقراءة بفلترة المخزن.
// كده النسخة الاحتياطية والأوامر القديمة مش بتتأثر، ومفيش هجرة بيانات.

/** يحفظ صورة فتحة لأمر معيّن. بيرجع معرّف الصورة. */
export async function attachOrderPhoto({ orderId, key, file, max = MAX_PHOTOS_PER_OPENING }) {
  if (!file) throw new Error('مفيش صورة');
  if (!orderId || !key) throw new Error('الأمر أو الفتحة مش محددة');
  const existing = await listOrderPhotos(orderId);
  if (existing.filter((r) => r.openingId === key).length >= max) throw new Error(`الحد ${max} صور للفتحة`);
  const small = await shrinkPhoto(file);
  if (!small) throw new Error('الصورة مش مقروءة');
  const id = `op-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  await putPhoto(id, small.blob, { w: small.w, h: small.h, orderId, openingId: key, kind: 'opening' });
  return id;
}

/** كل صور أمر، مرتّبة بالفتحة. */
export async function listOrderPhotos(orderId) {
  const all = await getAll('media');
  return (all || [])
    .filter((r) => r && r.orderId === orderId && r.kind === 'opening')
    .sort((a, b) => String(a.at).localeCompare(String(b.at)));
}

/** يجمّعهم على شكل { [openingKey]: [{id, at}] } */
export function groupByOpening(rows = []) {
  const out = {};
  for (const r of rows) {
    if (!out[r.openingId]) out[r.openingId] = [];
    out[r.openingId].push({ id: r.id, at: r.at });
  }
  return out;
}

/** حذف صورة فتحة. */
export async function deleteOrderPhoto(id) {
  await del('media', id);
  return true;
}
