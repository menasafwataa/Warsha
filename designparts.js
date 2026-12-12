// اختيارات الورشة فقط. مفيش منتجات أو أسعار افتراضية جديدة.
export const INTEGRATED_HANDLE = 'profile';
const mapKey = { panel: 'panels', handle: 'handles' };
export function designParts(settings = {}, type) {
  const list = settings.kitchen?.[mapKey[type]];
  return Array.isArray(list) ? list.filter(p => p && p.id && p.name) : [];
}
export function selectedPart(settings, type, id) {
  return designParts(settings, type).find(p => p.id === id) || null;
}
export const isLegacyHandle = key => /^مقبض(?:\s|$)/.test(String(key || '').trim());
export function handleAccessories(rows, choice) {
  if (!choice) return rows;
  return rows.filter(row => !isLegacyHandle(row.key) && !String(row.key || '').startsWith('design-handle:'));
}
export function partPrice(value) {
  return value != null && value !== '' && Number.isFinite(Number(value)) && Number(value) >= 0 ? Number(value) : null;
}
