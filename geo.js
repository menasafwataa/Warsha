// المواقع: إحداثيات + وصف قصير، وروابط الخرايط. كل حاجة على الجهاز.
//
// القاعدة: الإحداثيات اختيارية. لو المستخدم كتب عنوان بالكلام بس، ده كفاية —
// والزرار بيفتح تطبيق الخرايط بالكلام. مفيش حاجة بتستنى نت عشان تتسجل.

const num = (v) => (Number.isFinite(Number(v)) ? Number(v) : null);

/** الموقع المحفوظ للعميل: إحداثيات (اختياري) + وصف قصير. */
export function locationOf(rec = {}) {
  const lat = num(rec.lat);
  const lon = num(rec.lon);
  const note = String(rec.placeNote || rec.address || '').trim();
  const has = lat != null && lon != null && !(lat === 0 && lon === 0);
  return { lat: has ? lat : null, lon: has ? lon : null, note, has, label: note || (has ? `${lat}, ${lon}` : '') };
}

/** رابط خريطة: بالإحداثيات لو موجودة، وإلا بالكلام. null لو مفيش حاجة أصلًا. */
export function mapLink(rec = {}) {
  const loc = locationOf(rec);
  if (loc.has) return `https://www.google.com/maps/search/?api=1&query=${loc.lat},${loc.lon}`;
  if (loc.note) return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(loc.note)}`;
  return null;
}

/** تحويل إحداثيات لمربّع الخريطة (z/x/y) — حساب معروف، مش تخمين. */
export function lonToTileX(lon, z) { return ((lon + 180) / 360) * Math.pow(2, z); }
export function latToTileY(lat, z) {
  const r = (lat * Math.PI) / 180;
  return ((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2) * Math.pow(2, z);
}
/** العكس: من مربّع + بكسل داخله لإحداثيات. */
export function tileToLon(x, z) { return (x / Math.pow(2, z)) * 360 - 180; }
export function tileToLat(y, z) {
  const n = Math.PI - (2 * Math.PI * y) / Math.pow(2, z);
  return (180 / Math.PI) * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n)));
}

/** رابط مربّع خريطة (OSM) — بيتحمّل وقت الحاجة، ومش بيمنع أي شاشة من الشغل. */
export function tileUrl(x, y, z) { return `https://tile.openstreetmap.org/${z}/${x}/${y}.png`; }
