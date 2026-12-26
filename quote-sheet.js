import { unitColourLabel } from './colours.js';
import { taxApplies } from './tax.js';
import { sizeTextFor } from './model.js';

// بنود ورقة عرض السعر: الورقة بتقرا السعر المحفوظ على الأمر، مش بتخترع رقم.
// الترتيب: إجمالي البند المحفوظ ← سعر المتر المحفوظ × المساحة ← «مش متسجل».
// الإجمالي المطبوع = مجموع البنود بالظبط، وبس لو طابق إجمالي الأمر المحفوظ.
const r2 = (n) => Math.round((Number(n) || 0) * 100) / 100;
const num = (v) => {
  if (v == null || v === '') return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};

// السعر الوحيد اللي بيتعرض للعميل: الشاشة والورق والواتساب والـPDF كلهم بياخدوا من هنا.
// سعر مقترح مش معتمد = مفيش سعر للعميل (null) — مش رقم يتسحب بعد ما اتبعت.
// اسم مصدر السعر اللي بيتعرض للعميل ولصاحب الورشة — «الورشة» وحدها مش كفاية:
// لازم يبان إن الرقم جه من الإعدادات العامة، مش من سعر العميل ولا اللون.
const SOURCE_TEXT = {
  'الورشة': 'سعر الورشة للمتر',
  'نوع الشغل': 'سعر نوع الشغل',
  'اللون': 'سعر اللون',
  'العميل': 'سعر العميل',
  'العميل للنوع': 'سعر العميل لنوع الشغل',
  'أمر الشغل': 'سعر الأمر',
  'أمر الشغل للنوع': 'سعر الأمر لنوع الشغل',
  'البند': 'سعر البند',
  'التكلفة + الهامش': 'التكلفة + الهامش'
};
// نفس المصادر بالإنجليزي — ورقة إنجليزية ما ينفعش يطلع فيها سطر عربي
const SOURCE_TEXT_EN = {
  'الورشة': 'workshop price / m²',
  'نوع الشغل': 'work-type price',
  'اللون': 'colour price',
  'العميل': 'customer price',
  'العميل للنوع': 'customer price for this work type',
  'أمر الشغل': 'order price',
  'أمر الشغل للنوع': 'order price for this work type',
  'البند': 'item price',
  'التكلفة + الهامش': 'cost + margin'
};
export function priceSourceText(src, lang) {
  const k = String(src || '').trim();
  return (lang === 'en' ? SOURCE_TEXT_EN[k] : SOURCE_TEXT[k]) || k || '—';
}

export function quoteTotalForCustomer(order = {}, opts = {}) {
  const o = order || {};
  if (opts.needsPricing) return null;
  if (o.priceEstimate && !o.priceApproved) return null;
  const raw = opts.total != null ? opts.total : o.total;
  if (raw == null || raw === '') return null;
  const n = Number(raw);
  return Number.isFinite(n) && n > 0 ? n : null;
}

export function quoteSheet(order = {}, opts = {}) {
  // اسم البند لازم يظهر في الورقة في كل الحالات — السعر هو اللي بيغيب مش الاسم
  const nameOf = typeof opts.nameOf === 'function' ? opts.nameOf : (u) => (u && u.name) || '';
  // سعر مقترح مش معتمد = مش سعر بيع: الورقة اللي بتتسلّم للعميل ما تطبعش رقمه
  const needsPricing = !!opts.needsPricing;
  const units = Array.isArray(order.units) ? order.units : [];
  const saved = Array.isArray(order.lines) && order.lines.length ? order.lines : null;
  const unitById = new Map(units.map((u) => [u && u.id, u]));
  const rows = saved
    ? saved.map((l) => ({
      name: l.name || '',
      // السطر المحفوظ بيكتب اللون في color مش colour — الورقة كانت بتطلع من غير لون خالص
      colour: l.colour || l.color || '',
      // المقاس من الوحدة نفسها: النص المحفوظ في سطر قديم ممكن يكون مقلوب
      size: sizeTextFor(l.size, unitById.get(l && l.unitId)),
      qty: Number(l.count) || 1,
      pricePerM2: num(l.pricePerM2),
      total: num(l.total),
      source: l.source || null
    }))
    : units.map((u) => {
      const count = Number(u.count) || 1;
      const area = ((Number(u.widthCm) || 0) * (Number(u.heightCm) || 0) / 10000) * count;
      const savedTotal = num(u.total != null ? u.total : (u.lineTotal != null ? u.lineTotal : u.priceTotal));
      const perM2 = num(u.pricePerM2);
      const total = savedTotal != null ? savedTotal : (perM2 != null && area > 0 ? r2(perM2 * area) : null);
      return {
        name: nameOf(u) || '',
        colour: unitColourLabel(u) || '',
        size: u.widthCm && u.heightCm ? `${u.widthCm} × ${u.heightCm}` : '',
        qty: count,
        pricePerM2: perM2,
        total,
        source: u.priceSource || u.source || null
      };
    });
  if (needsPricing) for (const r of rows) { r.pricePerM2 = null; r.total = null; }
  const extras = Array.isArray(order.extraLines) ? order.extraLines : (Array.isArray(order.extras) ? order.extras : []);
  for (const e of extras) {
    rows.push({
      name: e.name || '',
      colour: '',
      size: '',
      qty: Number(e.qty) || 1,
      pricePerM2: null,
      total: num(e.amount != null ? e.amount : (e.sale != null ? e.sale : e.total)),
      extra: true
    });
  }
  const orderTotal = num(order.total);
  // الخصم: البنود بتتجمع قبل الخصم، والإجمالي المحفوظ بعد الخصم — فالمقارنة بعد الخصم
  const discountAmount = Math.max(0, num(order.discountAmount) || 0);
  return finishSheet(order, rows, { orderTotal, discountAmount, needsPricing, opts });
}

/**
 * ورقة عرض السعر بالسعر الحالي وقت الطباعة (قرار مينا ٢٦ ديسمبر).
 * الحساب نفسه بييجي من computeOrder — نفس محرك شاشة الأمر، مفيش حساب موازي.
 * الفرق عن quoteSheet: البنود بتتقرا من الحساب الحي مش من السطور المحفوظة، فالورقة
 * اللي بتطلع للعميل بتطابق اللي على الشاشة. الفاتورة الصادرة مش من هنا ومش بتتأثر.
 */
export function quoteSheetLive(order = {}, live = {}, opts = {}) {
  const needsPricing = !!opts.needsPricing;
  const lines = Array.isArray(live.lines) ? live.lines : [];
  const rows = lines.map((l) => ({
    name: l.name || '',
    colour: l.colour || l.color || '',
    size: l.size || '',
    qty: Number(l.count) || 1,
    pricePerM2: num(l.pricePerM2),
    total: num(l.total),
    source: l.source || null
  }));
  for (const e of (Array.isArray(live.extras) ? live.extras : [])) {
    rows.push({ name: e.name || '', colour: '', size: '', qty: Number(e.qty) || 1, pricePerM2: null, total: num(e.amount), extra: true });
  }
  if (needsPricing) for (const r of rows) { r.pricePerM2 = null; r.total = null; }
  const orderTotal = num(order.total);
  const discountAmount = Math.max(0, num(live.discountAmount) || 0);
  const out = finishSheet(order, rows, { orderTotal, discountAmount, needsPricing, opts, live });
  // أمر فيه بند سعره مش متسجل أو حساب واقع: مفيش إجمالي على الورقة — نفس قاعدة الورقة المحفوظة
  if (live.priceLocked || live.error) out.total = null;
  // الورقة لازم تطابق الشاشة: إجمالي الحساب الحي = مجموع سطور الورقة ناقص الخصم
  const liveTotal = num(live.total);
  if (out.total != null && liveTotal != null && Math.abs(out.total - liveTotal) >= 0.005) {
    out.liveMismatch = { paper: out.total, screen: liveTotal };
  }
  return out;
}

function finishSheet(order, rows, { orderTotal, discountAmount, needsPricing, opts, live }) {
  const unknown = rows.length === 0 || rows.some((r) => r.total == null);
  const sum = r2(rows.reduce((a, r) => a + (r.total || 0), 0));
  const netSum = r2(sum - discountAmount);
  const mismatch = !unknown && orderTotal != null && Math.abs(netSum - orderTotal) >= 0.005;
  // الورقة المحفوظة: مفيش إجمالي لو فيه بند مش متسجل أو البنود − الخصم مش مطابقة لإجمالي الأمر.
  // الورقة بالسعر الحالي: الإجمالي هو مجموع سطورها، والاختلاف مع المحفوظ بيبقى سؤال قبل الطباعة
  // (priceGap في شاشة الطباعة) — مش سبب لورقة من غير رقم.
  const total = unknown ? null : (live ? netSum : (mismatch || orderTotal == null ? null : netSum));
  // الأسعار غير شاملة ض.ق.م — السطر لازم يطلع في كل ورقة (مش في مسار الطباعة بس)
  // السطر بيتطبع على أساس الحساب الحقيقي (taxApplies)، مش على أساس النسبة في الإعدادات:
  // عميل مش مسجل = مفيش ضريبة على فاتورته، فورقته ما توعدوش بحاجة مش هتتحسب.
  const S2 = opts.settings || {};
  const rateCfg = Number(S2.tax && S2.tax.rate != null ? S2.tax.rate : (S2.invoice || {}).taxRate);
  const configuredRate = Number.isFinite(rateCfg) ? rateCfg : (Number(order.taxRate) || 0);
  let taxState = { applies: false, reason: '' };
  // العميل لازم يكون **السجل الكامل** (فيه taxRegistered/taxId) — النسخة المختصرة
  // على الأمر فيها اسم وتليفون وعنوان بس، فكانت بتقول «العميل مش مسجل» لعميل مسجل.
  const custForTax = opts.customer || (typeof opts.customerOf === 'function' ? opts.customerOf(order.customerId) : null) || order.customer || {};
  try { taxState = taxApplies({ customer: custForTax, settings: S2 }); } catch (e) { void e; }
  const taxRate = taxState.applies ? configuredRate : 0;
  const taxNote = taxState.applies && taxRate > 0
    ? `غير شامل ضريبة القيمة المضافة ${taxRate}٪ تُضاف على الفاتورة`
    : (configuredRate > 0 && !taxState.applies && taxState.reason === 'customer-not-registered'
      // وصف العميل بس — مشكلة الورشة الضريبية داخلية ومش بتتطبع على ورقة بتتسلّم للعميل
      ? 'العميل غير مسجل في القيمة المضافة — مفيش ضريبة على الفاتورة'
      : '');
  const sources = [...new Set(rows.map((r) => r.source).filter(Boolean))];
  return { rows, unknown, mismatch, sum, discountAmount, netSum, orderTotal, total, taxRate, taxNote, sources };
}
