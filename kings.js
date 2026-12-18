// ملتقى ملوك الألوميتال: دليل فنيين وتجار وموردين — محلي، على الجهاز، وبيشتغل أوفلاين.
//
// كل واحد بيضيف نفسه بنفسه من فورم «انضم»، وبيوافق على إن بياناته تظهر لكل اللي
// بيفتح الملتقى. وبيمسح بياناته في أي وقت.
// المسافة تقريبية: من إحداثيات لو اتسجلت، وإلا مفيش مسافة.

export const KING_TYPES = [
  { key: 'tech', name: 'فني' },
  { key: 'trader', name: 'تاجر' },
  { key: 'supplier', name: 'مورد' }
];

export const KING_DEFAULT = {
  name: '', workshop: '', phone: '', type: 'tech', specialty: '', region: '', note: '', lat: null, lon: null
};

const num = (v) => (Number.isFinite(Number(v)) ? Number(v) : null);

/** سطر جديد في الملتقى — بيرجع null لو الاسم أو الرقم ناقص (الاثنين إجباريين). */
export function kingEntry(fields = {}) {
  const name = String(fields.name || '').trim();
  const phone = String(fields.phone || '').trim();
  if (!name) return { ok: false, reason: 'الاسم مطلوب' };
  if (!phone) return { ok: false, reason: 'الرقم مطلوب' };
  const type = KING_TYPES.some((t) => t.key === fields.type) ? fields.type : 'tech';
  const lat = num(fields.lat);
  const lon = num(fields.lon);
  return {
    ok: true,
    entry: {
      id: fields.id || `king-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      name,
      workshop: String(fields.workshop || '').trim(),
      phone,
      type,
      specialty: String(fields.specialty || '').trim(),
      region: String(fields.region || '').trim(),
      note: String(fields.note || '').trim(),
      lat: lat != null ? lat : null,
      lon: lon != null ? lon : null,
      createdAt: fields.createdAt || new Date().toISOString()
    }
  };
}

/** المسافة بالكيلومتر بين نقطتين (هافرسين). null لو أي إحداثي ناقص. */
export function distanceKm(a, b) {
  if (!a || !b) return null;
  const la1 = num(a.lat); const lo1 = num(a.lon); const la2 = num(b.lat); const lo2 = num(b.lon);
  if (la1 == null || lo1 == null || la2 == null || lo2 == null) return null;
  // صفر إحداثي مش موقع صالح — بنقول «مفيش مسافة» بدل رقم غلط
  if (la1 === 0 && lo1 === 0) return null;
  if (la2 === 0 && lo2 === 0) return null;
  const R = 6371;
  const dLa = ((la2 - la1) * Math.PI) / 180;
  const dLo = ((lo2 - lo1) * Math.PI) / 180;
  const h = Math.sin(dLa / 2) ** 2 + Math.cos((la1 * Math.PI) / 180) * Math.cos((la2 * Math.PI) / 180) * Math.sin(dLo / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.sqrt(h)) * 10) / 10;
}

/** فلترة القايمة: بالنوع والتخصص والمنطقة، وترتيب بالأقرب لو فيه موقع. */
export function filterKings(list = [], { type = '', specialty = '', region = '', from = null } = {}) {
  const out = [];
  for (const k of list) {
    if (type && k.type !== type) continue;
    if (specialty && String(k.specialty || '') !== specialty) continue;
    if (region && String(k.region || '') !== region) continue;
    out.push({ ...k, distanceKm: from ? distanceKm(from, k) : null });
  }
  out.sort((a, b) => {
    if (a.distanceKm != null && b.distanceKm != null) return a.distanceKm - b.distanceKm;
    if (a.distanceKm != null) return -1;
    if (b.distanceKm != null) return 1;
    return String(b.createdAt || '').localeCompare(String(a.createdAt || ''));
  });
  return out;
}

/** القيم المتاحة للفلاتر من القايمة نفسها. */
export function kingOptions(list = []) {
  const uniq = (key) => [...new Set(list.map((x) => String(x[key] || '').trim()).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'ar'));
  return { specialties: uniq('specialty'), regions: uniq('region') };
}
