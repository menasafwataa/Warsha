// ===== الخطوات الأربعة لأمر الشغل =====
// أمر الشغل بيتعمل خطوة خطوة: السلسلة → الشكل → المقاس → الزجاج واللون.
// كل خطوة بتقول اللي ناقص فيها بلغته، وبتقول السعر اللي وصل له الأمر بعد اختياراتها.
// مفيش خطوة بتتخطى من غير ما تقول ليه، ومفيش رقم بيتحسب من غير ما يكون متسجل.

import { computeOrder, unitSizeState } from './model.js';
import { buildItem } from './geometry.js';
import { checkUnit } from './units.js';

/**
 * مقاسات الدرفة والحلق بالملليمتر من نفس محرك القص — عشان حدود الإعدادات
 * (أقل/أكبر عرض وارتفاع وحلق وعدد درف) تتفحص في شاشة الأمر مش تتحفظ وخلاص.
 */
function limitsOf(unit, S) {
  try {
    const b = buildItem({
      system: unit.system, widthCm: Number(unit.widthCm), heightCm: Number(unit.heightCm),
      leaves: unit.leaves, profileSystem: unit.profileSystem, glass: unit.glass,
      color: unit.color, sashes: unit.sashes, count: 1
    }, S);
    const leaf = (b.leaves || [])[0] || {};
    const psKey = b.profileSystem && b.profileSystem.id;
    const ps = (S.profileSystems || {})[psKey] || {};
    return {
      sashWMm: leaf.wCm != null ? Number(leaf.wCm) * 10 : null,
      sashHMm: leaf.hCm != null ? Number(leaf.hCm) * 10 : null,
      frameMm: ps.frameMm != null ? Number(ps.frameMm) : null,
      leaves: Number(unit.leaves) || 1
    };
  } catch (e) { return null; }
}

/**
 * وسم السلسلة التقديرية: طول ما الورشة ما أكدتش سلاسلها، أي رقم خارج منها تقديري.
 * بعد التأكيد بيرجع null ويختفي لوحده.
 */
const AR_D = '٠١٢٣٤٥٦٧٨٩';
const arNum = (n) => String(Math.round(Number(n) * 10) / 10); // v729: لاتيني دايماً

export function profileEstimateTag(settings) {
  const S = settings || {};
  if (S.profileChoicesConfirmed === true) return null;
  return 'تقديري — السلسلة دي مش متأكدة. أكد سلاسل ورشتك.';
}

/**
 * وسم السعر التقديري: بيتولد من الحساب نفسه (مش نص ثابت)، وبيختفي أول ما سعر المتر يتسجل.
 * الشاشة والفاتورة والطبع بيقروا منه، فمستحيل رقم تقديري يطلع من غير وسم.
 */
export function priceEstimateTag(computed) {
  const e = computed && computed.priceEstimate;
  if (!e) return null;
  const pct = Number(e.pct) || 0;
  const amount = Number(e.amount) || 0;
  const bits = [];
  if (pct > 0) bits.push(`${pct}٪`);
  if (amount > 0) bits.push(`${amount} ج`);
  const base = `مقترح — التكلفة + ${bits.join(' + ') || '٠'}`;
  // تكلفة ناقصة = الرقم مبني على أسعار ناقصة، ولازم يتقال
  if (e.costKnown === false && Number(e.costMissing) > 0) return `${base} · التكلفة ناقصة ${e.costMissing} سعر`;
  return base;
}

/**
 * نفس الوسم لكن للورق: كلمة واحدة بس. الورقة اللي بتطلع للعميل ما تقولش إزاي السعر
 * اتحدد ولا الهامش كام — التفسير الكامل لصاحب الورشة على الشاشة بس.
 */
export function priceEstimateShort(computed) {
  return (computed && computed.priceEstimate) ? 'مقترح' : null;
}

export const ORDER_STEPS = [
  { key: 'system', label: 'السلسلة' },
  { key: 'shape', label: 'الشكل' },
  { key: 'size', label: 'المقاس' },
  { key: 'finish', label: 'الزجاج واللون' }
];

export function stepIndex(key) {
  const i = ORDER_STEPS.findIndex((s) => s.key === key);
  return i < 0 ? 0 : i;
}

const realUnits = (draft) => ((draft && draft.units) || []).filter((u) => u && !u.applianceGap);

/** الوحدة الأساسية اللي الخطوات بتمشي عليها — أول وحدة في الأمر. */
export function firstUnit(draft) {
  return realUnits(draft)[0] || null;
}

/**
 * اللي ناقص في خطوة معيّنة. مصفوفة فاضية = الخطوة تمام.
 * السبب مكتوب بالعربي زي ما هيظهر للورشة، ومعه مكان الإصلاح.
 */
export function stepMissing(draft, key, settings) {
  const d = draft || {};
  const u = firstUnit(d);
  const S = settings || {};
  const systems = S.systems || {};
  if (key === 'system') {
    if (!d.material) return [{ why: 'الخامة مش متحددة', fix: 'material' }];
    if (!u) return [{ why: 'مفيش وحدة في الأمر', fix: 'addUnit' }];
    if (!u.system || !systems[u.system]) return [{ why: 'نوع الوحدة (سكّان / مفصلي / باب) مش متحدد', fix: 'unitSystem' }];
    // الأنظمة اللي بتتحسب بالألواح (سقف معلق، جبسون، كلادينج، تاندة) ملهاش جدول تخصيم — مش محتاجة قطاع.
    if ((systems[u.system] || {}).calc === 'sheets') return [];
    if (!u.profileSystem) return [{ why: 'السلسلة (القطاع) مش متحددة', fix: 'profileSystem' }];
    const ps = (S.profileSystems || {})[u.profileSystem];
    if (!ps) return [{ why: 'السلسلة مش متسجلة للورشة — سجّلها في الإعدادات الأول', fix: 'profileSetup' }];
    // السلسلة متسجلة بس الورشة لسه ما أكدتهاش: الخطوة مش «تمام»، هي «تقديري — مش متأكد».
    // مابنمنعش الشغل (blocking:false)، بس العلامة تبقى ! وتتحول ✓ لوحدها بعد التأكيد.
    if (S.profileChoicesConfirmed !== true) {
      return [{ why: 'السلسلة تقديرية — مش متأكد منها. أكد سلاسل ورشتك.', fix: 'profileSetup', blocking: false, estimated: true }];
    }
    return [];
  }
  if (key === 'shape') {
    if (!u) return [{ why: 'مفيش وحدة في الأمر', fix: 'addUnit' }];
    // الشكل مش إجباري: الوحدة العادية (سكّان/مفصلي) ليها شكلها الافتراضي.
    // لكن لو النوع محتاج شكل (شباك ثابت مثلاً) ومفيش شكل، الخطوة بتقول كده.
    if (u.shapeId) return [];
    if (u.system === 'fixed') return [{ why: 'الشكل مش متحدد — الشباك الثابت لازم شكل', fix: 'shape' }];
    return [];
  }
  if (key === 'size') {
    if (!u) return [{ why: 'مفيش وحدة في الأمر', fix: 'addUnit' }];
    const st = unitSizeState(u);
    if (st === 'empty') return [{ why: 'العرض والارتفاع مش متسجلين', fix: 'size' }];
    if (st === 'partial') return [{ why: 'ناحية من المقاس متسجلة والتانية لأ', fix: 'size' }];
    if (!(Number(u.widthCm) >= 20) || !(Number(u.heightCm) >= 20)) return [{ why: 'المقاس أقل من ٢٠ سم', fix: 'size' }];
    const w = Number(u.widthCm), h = Number(u.heightCm);
    if (Number(u.count) > 0 && !Number.isInteger(Number(u.count))) return [{ why: 'العدد لازم يكون صحيح', fix: 'size' }];
    const lim = S.limits || {};
    if (lim.maxSashWidthMm > 0 && w * 10 > Number(lim.maxSashWidthMm)) return [{ why: 'العرض عدّى أقصى حد للسلسلة', fix: 'size' }];
    if (lim.maxSashHeightMm > 0 && h * 10 > Number(lim.maxSashHeightMm)) return [{ why: 'الارتفاع عدّى أقصى حد للسلسلة', fix: 'size' }];
    // الحدود المسجلة في الإعدادات (أقل عرض/ارتفاع، أقل حلق، أقصى عدد درف) — كانت بتتحفظ ومحدش بيقراها
    const facts = limitsOf(u, S);
    if (facts) {
      const chk = checkUnit({ ...facts, name: u.name }, S);
      if (chk.failures && chk.failures.length) {
        return chk.failures.map((f) => ({
          why: `${f.label}: ${arNum(f.value)} مقابل الحد ${arNum(f.limit)}`,
          fix: 'size', blocking: false
        }));
      }
    }
    return [];
  }
  if (key === 'finish') {
    if (!u) return [{ why: 'مفيش وحدة في الأمر', fix: 'addUnit' }];
    // مفيش لون أو زجاج متسجل؟ بنمشي بالافتراضي وبنقول كده — الشاشة ما تقفش عشان الورشة لسه ما سجلتش
    const out = [];
    if (!u.color) out.push({ why: 'اللون مش متحدد — بنحسب بالأبيض لحد ما تختار', fix: 'color', blocking: false });
    if (!u.glass) out.push({ why: 'نوع الزجاج مش متحدد — بنحسب بالزجاج الافتراضي', fix: 'glass', blocking: false });
    const glass = u.glass ? (S.glass || {})[u.glass] : null;
    if (u.glass && !glass) out.push({ why: 'الزجاج المختار مش متسجل للورشة — محسوب بالزجاج الأساسي', fix: 'glass', blocking: false });
    else if (glass && !(Number(glass.pricePerM2) > 0)) out.push({ why: 'سعر الزجاج مش متسجل — محسوب بسعر الزجاج الأساسي', fix: 'glassPrice', blocking: false });
    return out;
  }
  return [];
}

/** الخطوة تمام ولا لأ. البنود اللي blocking:false مابتوقفش «التالي»، بس بتظهر كتحذير. */
export function stepDone(draft, key, settings) {
  return stepMissing(draft, key, settings).every((m) => m.blocking === false);
}

/** أول خطوة ناقصة — الشاشة بتفتح عليها. */
export function firstOpenStep(draft, settings) {
  for (const s of ORDER_STEPS) if (!stepDone(draft, s.key, settings)) return s.key;
  return 'finish';
}

/**
 * السعر بعد اختيارات كل خطوة: الخطوات اللي بعدها لسه مش موجودة، فالسعر
 * بيبان «لسه مش محسوب» بدل ما يطلع صفر.
 */
export function stepPrice(draft, settings, uptoKey) {
  const c = computeOrder(draft || {}, settings || {});
  const systemReady = stepDone(draft, 'system', settings);
  const sizeReady = stepDone(draft, 'size', settings);
  if (!systemReady) return { total: null, reason: 'السلسلة لسه', computed: c, upto: uptoKey };
  if (!sizeReady) return { total: null, reason: 'المقاس لسه', computed: c, upto: uptoKey };
  if (c.error) return { total: null, reason: c.error, computed: c, upto: uptoKey };
  if (c.total == null) return { total: null, reason: 'السعر مش متسجل', computed: c, upto: uptoKey };
  return { total: c.total, reason: null, computed: c, upto: uptoKey };
}

/** هل الخطوة دي اتعدّت في الترتيب؟ (عشان الشاشة تمنع القفز لخطوة لسه مش جاهزة) */
export function canGoTo(draft, settings, key) {
  const target = stepIndex(key);
  for (let i = 0; i < target; i++) if (!stepDone(draft, ORDER_STEPS[i].key, settings)) return false;
  return true;
}

/** ملخص لكل الخطوات — للشريط اللي فوق (تم / ناقص / لسه). */
export function stepsSummary(draft, settings) {
  return ORDER_STEPS.map((s, i) => {
    const missing = stepMissing(draft, s.key, settings);
    const blocking = missing.filter((m) => m.blocking !== false);
    return {
      key: s.key, label: s.label, index: i,
      done: blocking.length === 0,
      missing,
      warn: missing.filter((m) => m.blocking === false)
    };
  });
}
