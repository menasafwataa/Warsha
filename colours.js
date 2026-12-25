// الألوان/التشطيبات: سعر ومخزون منفصل لكل لون جوه نفس القطاع.
//
// السعر: كل لون ليه زيادة على سعر المتر (أو خصم، بزيادة سالبة). الزيادة بيانات في الإعدادات
// (settings.colors) — لون أبيض سادة زيادة صفر، لون خشبي زيادة ١٥٠ ج/م²... ورشة تقدر تزوّد
// أو تعدّل. الزيادة ممكن تختلف من قطاع لقطاع (settings.colorPrices مفتاحه "قطاع|لون").
//
//   سعر المتر للون = سعر القطاع + زيادة اللون (الخاصة بالقطاع لو موجودة، وإلا العامة)
//   ولو اللون مالوش سعر متسجل، بنرجّع سعر القطاع نفسه وبقول على الشاشة إن اللون مش متسجل.
//
// المخزون: الأعواد متسجلة بالقطاع + الجزء + اللون من التوريد، فكل لون ليه رصيده لوحده.
// البرنامج ما بيجمعش لونين في رقم واحد عشان ما يبقاش فيه «متاح» وهو مش متاح.

const num = (v, d = 0) => (Number.isFinite(Number(v)) ? Number(v) : d);
const r2 = (n) => Math.round(n * 100) / 100;

export function colourKey(name) {
  return String(name == null ? '' : name).replace(/\s+/g, ' ').trim();
}

/** جدول الألوان من الإعدادات (لو مش موجود، الأبيض بس بزيادة صفر). */
export function colourTable(settings = {}) {
  const list = Array.isArray(settings.colors) ? settings.colors : [];
  const rows = list.map((c) => ({
    key: colourKey(c.key || c.name),
    name: colourKey(c.name || c.key),
    extraPerM2: num(c.extraPerM2)
  })).filter((c) => c.key);
  if (!rows.length) rows.push({ key: 'أبيض', name: 'أبيض', extraPerM2: 0 });
  return rows;
}

/** زيادة سعر اللون لقطاع معيّن (الخاصة بالقطاع بتغلب العامة). */
export function colourExtra(settings = {}, profileSystem, colour) {
  const c = colourKey(colour);
  const map = settings.colorPrices || {};
  const own = map[`${profileSystem}|${c}`];
  if (own != null && own !== '') return { extraPerM2: num(own), source: 'زيادة القطاع للون' };
  const row = colourTable(settings).find((x) => x.key === c);
  if (row) return { extraPerM2: row.extraPerM2, source: 'جدول الألوان' };
  return { extraPerM2: 0, source: 'اللون مش متسجل' };
}

/** سعر المتر للقطاع باللون. */
export function colourPrice(settings = {}, profileSystem, colour, basePrice) {
  // سعر القطاع متسجل في pricePerM — قبل كده كان بيقرا pricePerM2 فماكانش بيلاقيه،
  // فسعر اللون يطلع null وزيادة اللون تضيع خالص.
  const ps = (settings.profileSystems || {})[profileSystem] || {};
  const stored = ps.pricePerM != null && ps.pricePerM !== '' ? ps.pricePerM : ps.pricePerM2;
  const base = num(basePrice != null ? basePrice : stored);
  const ex = colourExtra(settings, profileSystem, colour);
  const price = base > 0 ? r2(base + ex.extraPerM2) : null;
  return {
    profileSystem, colour: colourKey(colour),
    base: base > 0 ? r2(base) : null,
    extraPerM2: ex.extraPerM2,
    pricePerM2: price,
    source: base > 0 ? ex.source : 'سعر القطاع مش متسجل',
    missing: price == null
  };
}

/**
 * يملأ سعر اللون على بنود العرض قبل حساب التكلفة، لو البند ليه لون وسعره مش متسجل.
 * البند اللي عليه سعر مكتوب بإيد الورشة ما بيتلمسش.
 */
export function applyColourPrices(draft = {}, settings = {}) {
  // المسودة بتحفظ الوحدات في units — كان بيقرا items فبيرجع زي ما هو
  // وزيادة اللون ما كانتش بتوصل لا لسعر العميل ولا للتكلفة
  const items = Array.isArray(draft.units) && draft.units.length
    ? draft.units
    : (Array.isArray(draft.items) ? draft.items : []);
  if (!items.length) return draft;
  const next = items.map((it) => {
    const colour = colourKey(it.color || it.colour || it.finish || '');
    if (!colour) return it;
    if (Number(it.finishPricePerM2) > 0) return it;
    const ps = it.profileSystem || it.psId || draft.profileSystem;
    if (!ps) return it;
    const p = colourPrice(settings, ps, colour);
    if (p.pricePerM2 == null) return it;
    return { ...it, finishPricePerM2: p.pricePerM2, finishSource: p.source };
  });
  return { ...draft, ...(Array.isArray(draft.units) ? { units: next } : { items: next }) };
}

/** مخزون كل لون لوحده: صف لكل قطاع/جزء/لون. */
export function stockByColour(balances = []) {
  const rows = balances.map((b) => ({
    profileSystem: b.profileSystem, role: b.role, colour: colourKey(b.color || ''),
    barsLeft: num(b.barsLeft), barsIn: num(b.barsIn), barsOut: num(b.barsOut),
    offcutMmLeft: num(b.offcutMmLeft), min: b.min != null ? num(b.min) : null
  }));
  const byColour = new Map();
  for (const r of rows) {
    const k = `${r.profileSystem}|${r.colour}`;
    const cur = byColour.get(k) || { profileSystem: r.profileSystem, colour: r.colour, barsLeft: 0, bars: 0, roles: new Set() };
    cur.barsLeft += r.barsLeft;
    cur.bars += 1;
    cur.roles.add(r.role);
    byColour.set(k, cur);
  }
  return {
    rows,
    byColour: [...byColour.values()].map((c) => ({ ...c, roles: [...c.roles] })),
    colours: [...new Set(rows.map((r) => r.colour))].filter(Boolean)
  };
}

/** مصفوفة الشاشة: لكل قطاع وكل لون — السعر والرصيد. */
export function colourMatrix(settings = {}, balances = []) {
  const stock = stockByColour(balances);
  const used = new Set(stock.colours);
  for (const c of colourTable(settings)) used.add(c.key);
  for (const k of Object.keys(settings.colorPrices || {})) used.add(k.split('|')[1]);
  const colours = [...used].filter(Boolean).sort((a, b) => a.localeCompare(b, 'ar'));
  const systems = Object.entries(settings.profileSystems || {});
  const rows = [];
  for (const [psKey, ps] of systems) {
    for (const colour of colours) {
      const price = colourPrice(settings, psKey, colour, ps.pricePerM != null && ps.pricePerM !== '' ? ps.pricePerM : ps.pricePerM2);
      const barRows = stock.rows.filter((r) => r.profileSystem === psKey && r.colour === colour);
      rows.push({
        profileSystem: psKey, profileName: ps.name || psKey, colour,
        pricePerM2: price.pricePerM2, base: price.base, extraPerM2: price.extraPerM2,
        source: price.source, missing: price.missing,
        barsLeft: barRows.reduce((a, r) => a + r.barsLeft, 0),
        hasStock: barRows.some((r) => r.barsLeft > 0)
      });
    }
  }
  return { rows, colours, systems: systems.map(([k, v]) => ({ key: k, name: v.name || k })) };
}

/** تحديث زيادة لون (عام أو لقطاع). بيرجّع إعدادات جديدة، مفيش تحويل على الأصل. */
export function setColourExtra(settings = {}, colour, extraPerM2, profileSystem = null) {
  const next = JSON.parse(JSON.stringify(settings));
  const key = colourKey(colour);
  if (!key) return next;
  if (profileSystem) {
    next.colorPrices = next.colorPrices || {};
    next.colorPrices[`${profileSystem}|${key}`] = num(extraPerM2);
    return next;
  }
  next.colors = Array.isArray(next.colors) ? next.colors : [];
  const row = next.colors.find((c) => colourKey(c.key || c.name) === key);
  if (row) row.extraPerM2 = num(extraPerM2);
  else next.colors.push({ key, name: key, extraPerM2: num(extraPerM2) });
  return next;
}

// ===== كتالوج الألوان (قطاع / حلو / كلادينج) =====
// الكتالوج بيانات ثابتة في colour-catalogue.js، منقولة من منشورات المصنّعين. الاختيار بيتخزن على
// البند نسخة كاملة (نوع + ماركة + كود + اسم)، فتعديل الكتالوج بعدين مش بيغيّر عرض متفق عليه ولا رسمة مطبوعة.
import { CATALOGUE, COLOUR_TYPES, CATALOGUE_CHECKED, CATALOGUE_NOTE, catalogueEntries } from './colour-catalogue.js';
export { CATALOGUE, COLOUR_TYPES, CATALOGUE_CHECKED, CATALOGUE_NOTE, catalogueEntries };

/** القماش مش قطاع: نوع لون لوحده، ومادته في sheetMaterials. */
export const FABRIC_MATERIAL = 'قماش تندة';

/** الوحدة مادتها قماش؟ (النوع بيقول، أو المادة اللي على الوحدة، أو خامة الورشة). */
export function isFabricUnit(unit = {}, settings = {}) {
  const isFabricMat = (key) => {
    if (!key) return false;
    if (key === FABRIC_MATERIAL) return true;
    return String((((settings.sheetMaterials || {})[key]) || {}).name || '').includes('قماش');
  };
  if (isFabricMat(String(unit.material || ''))) return true;
  const sys = (settings.systems || {})[unit.system];
  if (sys) return isFabricMat(String(sys.material || ''));
  for (const m of Object.values(settings.materials || {})) {
    const s2 = (m.systems || {})[unit.system];
    if (s2 && isFabricMat(String(s2.material || ''))) return true;
  }
  return false;
}

/** الألوان الخمسة القديمة — لازم تفضل شغالة لكل اللي محفوظ قبل الكتالوج. */
export const LEGACY_COLOUR_NAMES = ['أبيض', 'رصاصي', 'أسود', 'خشبي', 'ذهبي'];
export const isLegacyColour = (name) => LEGACY_COLOUR_NAMES.includes(colourKey(name));

/** ماركات نوع معيّن (قطاع / حلو / كلادينج). */
export function makersOf(type) {
  return Array.isArray(CATALOGUE[type]) ? CATALOGUE[type] : [];
}

/** لون واحد بالكود جوه ماركة. */
export function catalogueColour(type, maker, code) {
  for (const m of makersOf(type)) {
    if (m.maker !== maker) continue;
    for (const g of m.groups || []) for (const it of g.items || []) {
      if ((it.code || '') === (code || '')) {
        return { type, maker, group: g.label, code: it.code || '', name: it.name || '', noCode: !!it.noCode };
      }
    }
  }
  return null;
}

/** نص الاختيار: «الماركة · الكود — الاسم»، ومن غير كود لو المصنّع مش ناشر كود. */
export function colourChoiceLabel(choice = {}) {
  const head = [String(choice.maker || '').trim(), String(choice.code || '').trim()].filter(Boolean).join(' · ');
  const name = String(choice.name || '').trim();
  if (head && name) return `${head} — ${name}`;
  return head || name;
}

/** اختيار جاهز للتخزين: نسخة مستقلة (مش مرجع على الكتالوج). */
export function colourChoice(entry = {}) {
  const code = String(entry.code || '').trim();
  const name = String(entry.name || '').trim();
  const maker = String(entry.maker || '').trim();
  const type = String(entry.type || '').trim();
  if (!code && !name) throw new Error('اللون من غير كود ولا اسم');
  const noCode = !code || entry.noCode === true;
  const snap = { type, maker, code: noCode ? '' : code, name, noCode };
  snap.label = colourChoiceLabel(snap);
  return snap;
}

/** يحفظ الاختيار على البند: الاسم في color (عشان أسعار الألوان القديمة تفضل شغالة) والنسخة في colourRef. */
export function applyColourChoice(unit = {}, entry = {}) {
  const snap = colourChoice(entry);
  return { ...unit, color: snap.name || snap.code, colourRef: snap };
}

/** اللي بيتعرض للبند: نسخة الكتالوج لو موجودة، وإلا اللون المحفوظ القديم. */
export function unitColourLabel(unit = {}) {
  const ref = unit && unit.colourRef;
  if (ref && (ref.code || ref.name || ref.maker)) return colourChoiceLabel(ref);
  return colourKey(unit && unit.color);
}

/** بحث في كل الأنواع بالكود أو الاسم أو الماركة. */
/**
 * ماركات ليها صفحة عند المصنّع بس مفيش كتالوج ألوان منشور (زي السلام وAlumil) — بتظهر في البحث
 * بالاسم عشان تتلاقى زي أي ماركة تانية، من غير ما نخترع لها ألوان أو أكواد.
 */
export function searchMakers(query, limit = 8) {
  const q = colourKey(query).toLowerCase();
  if (!q) return [];
  const out = [];
  for (const [type, makers] of Object.entries(CATALOGUE)) {
    if (!Array.isArray(makers)) continue;
    for (const m of makers) {
      const hasColours = (m.groups || []).some((g) => (g.items || []).length);
      if (hasColours) continue;
      const names = [m.maker, ...(m.aliases || [])].map((x) => colourKey(String(x || '')).toLowerCase());
      if (!names.some((n) => n && n.includes(q))) continue;
      out.push({ type, maker: m.maker, country: m.country || '', notes: m.notes || [], source: m.source || '' });
    }
  }
  return out.slice(0, limit);
}

export function searchColours(query, limit = 60) {
  const q = colourKey(query).toLowerCase();
  const rows = catalogueEntries();
  if (!q) return rows.slice(0, limit);
  return rows
    .filter((r) => `${r.code} ${r.name} ${r.maker} ${r.group}`.toLowerCase().includes(q))
    .slice(0, limit);
}
