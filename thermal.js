// طباعة على طابعة بلوتوث حرارية (ESC/POS) من غير نت ومن غير سيرفر.
// الفاتورة بتترسم على canvas (عشان العربي يتشكّل صح) وبتتحول صورة نقطية،
// وبتتبعت للطابعة كصورة — كده مش بنعتمد على كود بيج ولا على تشكيل حروف جوه الطابعة.
// لو الجهاز أو المتصفح مابيدعمش Web Bluetooth، بنقول للمستخدم يطبع من الطباعة العادية.

const WIDTHS = { 58: 384, 80: 576 };
import { arDate, arDigitsKeepingPhones, arDatesInText, egpIn, egpMinusIn, moneyCurrency, unitSize } from './model.js';
import { workshopCurrency } from './currencies.js';

/** كل نص بيترسم على الكانفس بيعدي من هنا: أرقام عربية زي الشاشة والورق.
 *  في الورقة الإنجليزية الأرقام لاتينية زي A4 — فمفيش تحويل. */
const digitsOn = (ctx, lang) => {
  if (String(lang || 'ar').toLowerCase().startsWith('en')) return ctx;
  const raw = ctx.fillText.bind(ctx);
  ctx.fillText = (text, x, y, maxWidth) => raw(arDigitsKeepingPhones(arDatesInText(text)), x, y, maxWidth);
  return ctx;
};

// ===== لغة الورقة الحرارية =====
// الورق الحراري بيتبع لغة المستند زي A4: ورشة إنجليزية كل ورقها إنجليزي.
// العربي هو الافتراضي وبيطلع بالحرف زي الأول (نفس التسميات ونفس الترتيب).
const EN_MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const isEn = (lang) => String(lang || 'ar').toLowerCase().startsWith('en');
const dateIn = (iso, lang) => {
  if (!isEn(lang)) return arDate(iso);
  const m = String(iso || '').match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!m) return String(iso || '');
  const name = EN_MONTHS[Number(m[2]) - 1];
  if (!name) return String(iso || '');
  return `${Number(m[3])} ${name} ${m[1]}`;
};

/** كل تسمية على الورقة الحرارية: العربي زي ما كان بالحرف، والإنجليزي ترجمته. */
export const THERMAL_LABELS = {
  workshop: { ar: 'الورشة', en: 'Workshop' },
  invoice: { ar: 'فاتورة', en: 'Invoice' },
  workOrder: { ar: 'أمر شغل', en: 'Work order' },
  customer: { ar: 'العميل', en: 'Customer' },
  qty: { ar: 'عدد', en: 'Qty' },
  stage: { ar: 'المرحلة', en: 'Stage' },
  colour: { ar: 'اللون', en: 'Colour' },
  area: { ar: 'مساحة', en: 'Area' },
  m2: { ar: 'م²', en: 'm²' },
  tax: { ar: 'ضريبة', en: 'Tax' },
  beforeDiscount: { ar: 'الشغل قبل الخصم', en: 'Work before discount' },
  beforeDiscountShort: { ar: 'قبل الخصم', en: 'Before discount' },
  discount: { ar: 'الخصم', en: 'Discount' },
  total: { ar: 'الإجمالي', en: 'Total' },
  totalWithTax: { ar: 'الإجمالي شامل الضريبة', en: 'Total incl. tax' },
  wsTaxNo: { ar: 'رقم ضريبي للورشة', en: 'Workshop tax no.' },
  custTaxNo: { ar: 'رقم ضريبي للعميل', en: 'Customer tax no.' },
  custTaxMissing: { ar: 'الرقم الضريبي للعميل مش متسجل', en: 'Customer tax number not recorded' },
  returns: { ar: 'المرتجعات', en: 'Returns' },
  net: { ar: 'الصافي', en: 'Net' },
  paid: { ar: 'المدفوع', en: 'Paid' },
  due: { ar: 'الباقي', en: 'Due' },
  deposit: { ar: 'المقدم', en: 'Deposit' },
  cashBack: { ar: 'كاش اترد للعميل', en: 'cash refunded' },
  incl: { ar: 'منها', en: 'incl.' },
  vatNote: { ar: 'غير شامل ضريبة القيمة المضافة {r}٪ تُضاف على الفاتورة', en: 'VAT {r}% not included — added on the invoice' },
  delivery: { ar: 'التسليم', en: 'Delivery' },
  note: { ar: 'ملاحظة', en: 'Note' }
};

export function thermalLabel(key, lang = 'ar') {
  const row = THERMAL_LABELS[key];
  if (!row) return key;
  const v = isEn(lang) ? row.en : row.ar;
  return v == null ? key : v;
}

const STAGE_AR = { new: 'مقاس', making: 'تصنيع', installing: 'تركيب', done: 'تم', measure: 'مقاس', fabricate: 'تصنيع', install: 'تركيب' };
const STAGE_EN = { new: 'Measure', making: 'Making', installing: 'Installation', done: 'Done', measure: 'Measure', fabricate: 'Making', install: 'Installation' };
const stageIn = (stage, lang) => {
  const map = isEn(lang) ? STAGE_EN : STAGE_AR;
  return map[stage] || stage;
};

export function receiptCanvas(inv, settings, dots = 576, lang = 'ar') {
  const L = (k) => thermalLabel(k, lang);
  // كل المقاسات محسوبة على عرض الورقة: ٥٧٦ نقطة = ٨٠ مم، ٣٨٤ = ٥٨ مم.
  // قبل كده الخطوط والمسافات كانت ثابتة على مقاس ٨٠، فالورقة ٥٨ كانت بترسم
  // نص أعرض من الورقة والمبالغ بتتقص («,000 ج.م»).
  const k = dots / 576;
  const sc = (v) => Math.max(8, Math.round(v * k));
  const pad = Math.round(dots * 0.04);
  const font = (px, bold) => `${bold ? '700 ' : ''}${sc(px)}px "Segoe UI", Tahoma, "Noto Naskh Arabic", sans-serif`;
  const rows = (inv.lines || []).length + (inv.extras || []).length;
  const h = sc(60) + rows * sc(26) + sc(190) + (Number(inv.returned) > 0 ? sc(44) : 0) + (Number(inv.discountAmount) > 0 ? sc(44) : 0) + sc(30);
  const cv = document.createElement('canvas');
  cv.width = dots; cv.height = h;
  const ctx = digitsOn(cv.getContext('2d'), lang);
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, dots, h);
  ctx.fillStyle = '#000'; ctx.direction = isEn(lang) ? 'ltr' : 'rtl'; ctx.textAlign = 'right';
  // المبالغ على الشمال: بنحاذيها يسار عند pad، وإلا بتترسم خارج الورقة من ناحية الشمال
  const moneyW = (txt) => ctx.measureText(txt).width;
  const money = (txt, yy) => { ctx.textAlign = 'left'; ctx.fillText(txt, pad, yy, dots - 2 * pad); ctx.textAlign = 'right'; return moneyW(txt); };
  // سطر «عنوان … مبلغ»: العنوان بيتقصّر أو بيتضغط على قد المساحة الفاضية — مايخرجش برّه الورقة أبدًا
  const row = (label, amount, yy, gapPx) => {
    const w = moneyW(amount);
    const room = dots - 2 * pad - w - (gapPx == null ? sc(10) : gapPx);
    ctx.textAlign = 'right';
    ctx.fillText(label, dots - pad, yy, Math.max(sc(30), room));
    money(amount, yy);
  };
  let y = sc(26);
  ctx.font = font(24, true);
  ctx.fillText(settings.workshop.name || L('workshop'), dots - pad, y, dots - 2 * pad); y += sc(26);
  ctx.font = font(15);
  if (settings.workshop.phone) { ctx.fillText(settings.workshop.phone, dots - pad, y, dots - 2 * pad); y += sc(20); }
  ctx.fillText(`${L('invoice')} ${inv.number} · ${dateIn(inv.date, lang)}`, dots - pad, y, dots - 2 * pad); y += sc(20);
  ctx.fillText(`${L('customer')}: ${(inv.customer || {}).name || ''}`, dots - pad, y, dots - 2 * pad); y += sc(18);
  ctx.fillRect(pad, y, dots - 2 * pad, 1); y += sc(18);
  ctx.font = font(15);
  for (const l of inv.lines || []) {
    // نفس القالب على أي عرض: البند والمقاس والعدد. العرض الضيق بيصغّر الخط
    // وبيقصّر النص على قد المساحة — مش بيغيّر السطور.
    row(`${l.name} ${l.size}${l.count > 1 ? ' · ' + L('qty') + ' ' + l.count : ''}`, egpIn(inv, l.total, lang), y);
    y += sc(24);
  }
  for (const e of inv.extras || []) {
    row(e.name, egpIn(inv, e.amount, lang), y);
    y += sc(24);
  }
  ctx.fillRect(pad, y, dots - 2 * pad, 1); y += sc(24);
  if (Number(inv.taxAmount) > 0) {
    ctx.font = font(17);
    row(`${L('tax')} ${inv.taxRate}${isEn(lang) ? '%' : '٪'}`, egpIn(inv, inv.taxAmount, lang), y); y += sc(22);
  }
  // الخصم سطر ظاهر: قبل كده العميل كان بيجمع البنود ويطلع له فرق مش مكتوب على الورقة
  const discount = Number(inv.discountAmount) > 0 ? Number(inv.discountAmount) : 0;
  if (discount > 0) {
    ctx.font = font(16);
    // الخصم بيتحسب قبل الضريبة، فـ«قبل الخصم» = الأساس + الخصم (كان ناقص ١٤٠ ج في الفاتورة اللي عليها ضريبة)
    // نفس حساب الـA4 بالحرف: الأساس (صافي، قبل الخصم) ← الخصم ← الضريبة ← الإجمالي.
    // قبل كده كان بيكتب «قبل الخصم» شامل ضريبة الأساس القديم (١٬١٤٠) جنب ضريبة ١٢٦
    // وإجمالي ١٬٠٢٦ — يعني ١٤ ج فرق وسطرين ضريبة على نفس الورقة.
    const rate = Number(inv.taxRate) > 0 ? Number(inv.taxRate) : 0;
    const base = inv.taxBase != null ? Number(inv.taxBase) : (rate > 0 ? Number(inv.total) / (1 + rate / 100) : Number(inv.total));
    const netBefore = Math.round((base + discount) * 100) / 100;
    row(L('beforeDiscount'), egpIn(inv, netBefore, lang), y); y += sc(22);
    row(L('discount'), egpMinusIn(inv, discount, lang), y); y += sc(22);
  }
  ctx.font = font(22, true);
  row(Number(inv.taxAmount) > 0 ? L('totalWithTax') : L('total'), egpIn(inv, inv.total, lang), y);
  y += sc(26);
  if (Number(inv.taxAmount) > 0 && (inv.taxWorkshopNumber || inv.taxCustomerNumber)) {
    // «ضريبي: 123 / —» كانت بتطلع غامضة على الرول: السطر بقى يقول الرقم لمين،
    // والعميل اللي رقمه مش متسجل بيبان بالكلام مش بشرطة ساكتة.
    ctx.font = font(14);
    if (inv.taxWorkshopNumber) { ctx.fillText(`${L('wsTaxNo')}: ${inv.taxWorkshopNumber}`, dots - pad, y, dots - 2 * pad); y += sc(19); }
    ctx.fillText(inv.taxCustomerNumber ? `${L('custTaxNo')}: ${inv.taxCustomerNumber}` : L('custTaxMissing'), dots - pad, y, dots - 2 * pad);
    y += sc(20);
  }
  ctx.font = font(15);
  // نفس تفصيل الفاتورة بالحرف من invoiceMoneyLines (بقت في inv.money):
  // الإجمالي − المرتجعات = الصافي، والمدفوع صافي بعد كاش المرتجع، والباقي = الصافي − المدفوع.
  const M = inv.money || null;
  const returned = M ? Number(M.returned) || 0 : Number(inv.returned) || 0;
  const cashBack = M ? Number(M.cashBack) || 0 : 0;
  const net = M ? Number(M.net) || 0 : Number(inv.net != null ? inv.net : inv.total) || 0;
  const paid = M ? Number(M.paidNet) || 0 : Number(inv.paid) || 0;
  const remaining = M ? Number(M.remaining) || 0 : Number(inv.remaining) || 0;
  if (returned > 0) {
    row(L('returns'), egpMinusIn(inv, returned, lang), y); y += sc(20);
    row(L('net'), egpIn(inv, net, lang), y); y += sc(20);
  }
  ctx.fillText(`${L('paid')} ${egpIn(inv, paid, lang)} · ${L('due')} ${egpIn(inv, remaining, lang)}`, dots - pad, y, dots - 2 * pad);
  // كاش المرتجع سطر كلام تحت المدفوع — مش سطر في عمود الجمع
  if (cashBack > 0) {
    y += sc(20);
    ctx.font = font(14);
    ctx.fillText(M && M.cashNote ? String(M.cashNote) : `${L('incl')} ${egpIn(inv, cashBack, lang)} ${L('cashBack')}`, dots - pad, y, dots - 2 * pad);
  }
  // سطر الحالة: «مدفوعة» / «مرتجعة بالكامل» / «زيادة دفع» — نفس كلمة الشاشة
  if (inv.statusLabel) {
    y += sc(22);
    ctx.font = font(15, true);
    ctx.textAlign = 'center';
    ctx.fillText(String(inv.statusLabel), dots / 2, y, dots - 2 * pad);
    ctx.textAlign = 'right';
  }
  return cv;
}

/** تحويل canvas لصورة ١ بت مرصوصة بالطريقة اللي ESC/POS بيقراها. */
export function toRaster(canvas) {
  const w = canvas.width;
  const h = canvas.height;
  const data = canvas.getContext('2d').getImageData(0, 0, w, h).data;
  const bytesPerRow = Math.ceil(w / 8);
  const out = new Uint8Array(bytesPerRow * h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      const lum = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
      if (lum < 128) out[y * bytesPerRow + (x >> 3)] |= 0x80 >> (x & 7);
    }
  }
  return { bytes: out, bytesPerRow, height: h };
}

export function escposFromRaster({ bytes, bytesPerRow, height }) {
  const header = [0x1b, 0x40];                     // init
  const raster = [0x1d, 0x76, 0x30, 0x00, bytesPerRow & 0xff, (bytesPerRow >> 8) & 0xff,
    height & 0xff, (height >> 8) & 0xff];
  const tail = [0x1b, 0x64, 0x03, 0x1d, 0x56, 0x42, 0x00];  // feed + cut
  const out = new Uint8Array(header.length + raster.length + bytes.length + tail.length);
  out.set(header, 0);
  out.set(raster, header.length);
  out.set(bytes, header.length + raster.length);
  out.set(tail, header.length + raster.length + bytes.length);
  return out;
}

const SERVICES = [0x18f0, 0xff00, 0xffe0, 0xfff0, 0x1105];

/** عرض الورق المسجل في الإعدادات (٥٨ أو ٨٠ مم) — الافتراضي ٨٠ زي المندوب. */
export function paperMmOf(settings = {}) {
  const mm = Number((settings.print || {}).paperMm);
  return WIDTHS[mm] ? mm : 80;
}

export const PAPER_WIDTHS = [58, 80];

/**
 * رسالة واضحة لكل حالة: المتصفح مش بيدعم، المستخدم لغى الاختيار، الطابعة مقفولة أو بعيدة،
 * أو الطابعة مش بتقبل الكتابة. مش بنسيب رسالة النظام الإنجليزي تطلع للورشة.
 */
export function printerError(err) {
  const name = String((err && (err.name || err.code)) || '');
  const raw = String((err && err.message) || '');
  if (name === 'NotFoundError' || /No device selected|User cancelled|cancel/i.test(raw)) {
    return 'مفيش طابعة مختارة — شغّل الطابعة وفعّل البلوتوث وجرّب تاني.';
  }
  if (name === 'NetworkError' || /connect|GATT|gatt/i.test(raw)) {
    return 'الطابعة مش شغالة أو بعيدة — شغّلها وقرّبها من الموبايل وجرّب تاني.';
  }
  if (name === 'SecurityError' || name === 'NotAllowedError') {
    return 'المتصفح رفض استخدام البلوتوث — اسمح للموقع بالبلوتوث من إعدادات المتصفح.';
  }
  if (name === 'NotSupportedError' || /bluetooth|بلوتوث/i.test(raw)) {
    return 'المتصفح ده مابيدعمش البلوتوث — استخدم «طباعة / PDF» أو شارك صورة.';
  }
  if (/مش بتقبل الكتابة/.test(raw)) return raw;
  return 'الطباعة ما تمّتش — اتأكد إن الطابعة شغالة ومتصلة، وجرّب تاني.';
}

/** يبعت كانفس جاهز للطابعة: اختيار الجهاز، الاتصال، الكتابة على أول خاصية بتقبل كتابة. */
export async function sendCanvas(cv, opts = {}) {
  if (typeof navigator === 'undefined' || !('bluetooth' in navigator)) {
    throw new Error('المتصفح ده مابيدعمش البلوتوث — استخدم «طباعة / PDF» أو شارك صورة.');
  }
  const stream = escposFromRaster(toRaster(cv));
  const device = await navigator.bluetooth.requestDevice({
    acceptAllDevices: true, optionalServices: SERVICES
  });
  const server = await device.gatt.connect();
  try {
    const services = await server.getPrimaryServices();
    let ch = null;
    for (const svc of services) {
      const chars = await svc.getCharacteristics();
      for (const c of chars) {
        if (c.properties.write || c.properties.writeWithoutResponse) { ch = c; break; }
      }
      if (ch) break;
    }
    if (!ch) throw new Error('الطابعة مش بتقبل الكتابة — جرّب تطبيق الطابعة.');
    const chunk = 180;
    for (let i = 0; i < stream.length; i += chunk) {
      const part = stream.slice(i, i + chunk);
      if (ch.properties.writeWithoutResponse) await ch.writeValueWithoutResponse(part);
      else await ch.writeValueWithResponse(part);
    }
  } finally {
    try { server.disconnect(); } catch (e) { void e; }
  }
  return true;
}

export async function printThermal(inv, settings, opts = {}) {
  const dots = WIDTHS[opts.paperMm || paperMmOf(settings)] || 576;
  const cv = receiptCanvas(inv, settings, dots, opts.lang || 'ar');
  return sendCanvas(cv, opts);
}

/**
 * سطور أمر الشغل كبيانات (نص + محاذاة + حجم + عريض): بتترسم على الكانفس، وبتتختبر من غير شاشة.
 * الأرقام اللي مش متسجلة بتظهر «—» مش صفر.
 */
export function workOrderRows(order = {}, settings = {}, lang = 'ar') {
  const L = (k) => thermalLabel(k, lang);
  const ws = settings.workshop || {};
  // بالقرش زي الشاشة والفاتورة — التقريب للجنيه كان بيخلي الحرارية أقل من الورقة بـ25 قرش
  // v748: الرمز من تعريف العملة نفسه (ج.م) مش حرف «ج» مكتوب جوه كود الطباعة —
  // الشاشة كانت «ج.م» والورقة الحراري «ج».
  // نفس تنسيق الشاشة بالحرف: من غير منزلتين على الرقم الصحيح (كان الرول بيطلع 800.00 والشاشة 800)
  // رمز العملة من الأمر نفسه مش من عملة الورشة الحالية: أمر بالدولار كان بيطبع «ج.م»
  const curDef = workshopCurrency((order && order.currency) || moneyCurrency().code);
  const curSym = isEn(lang) ? curDef.en : curDef.ar;
  const egpNum = (n) => (n == null || n === '' || !Number.isFinite(Number(n)) ? '—' : `${Number(n).toLocaleString('en-US', { maximumFractionDigits: 2 })} ${curSym}`);
  const rows = [];
  rows.push({ text: ws.name || L('workshop'), size: 24, bold: true, align: 'right' });
  if (ws.phone) rows.push({ text: ws.phone, size: 15 });
  // رقم الأمر زي الورقة بالظبط — مش آخر ٦ حروف من الـid («-vdnqo»)
  const docNo = (order.number != null && String(order.number).trim() !== '')
    ? String(order.number)
    : (order.code || (order.id ? (String(order.id).includes('-') ? String(order.id).split('-').pop() : String(order.id)) : ''));
  rows.push({ text: `${L('workOrder')} ${docNo} · ${dateIn(order.date || '', lang)}`, size: 15 });
  const stage = String(order.stage || order.status || '');
  if (stage) rows.push({ text: `${L('stage')}: ${stageIn(stage, lang)}`, size: 15 });
  rows.push({ text: `${L('customer')}: ${(order.customer || {}).name || '—'}`, size: 15 });
  if ((order.customer || {}).phone) rows.push({ text: (order.customer || {}).phone, size: 15 });
  if ((order.customer || {}).address) rows.push({ text: (order.customer || {}).address, size: 14 });
  rows.push({ rule: true });
  for (const l of order.lines || []) {
    // المقاس من الوحدة نفسها: السطر المحفوظ ممكن يكون فيه نص مقاس قديم (بترتيب مقلوب)
    // من نسخة سابقة — الحراري بيطبع اللي الصنايعي بيشتغل بيه، فلازم ياخده من المصدر.
    const u = (order.units || []).find((x) => x && x.id === l.unitId);
    const sizeText = u ? unitSize(u) : (l.size || '');
    const colour = l.colourRef && (l.colourRef.code || l.colourRef.name)
      ? `${l.colourRef.code ? l.colourRef.code + ' ' : ''}${l.colourRef.name || ''}`.trim()
      : (l.color || '');
    rows.push({ text: `${l.name || ''} ${sizeText}${Number(l.count) > 1 ? ' · ' + L('qty') + ' ' + l.count : ''}`, size: 15, bold: true });
    if (colour) rows.push({ text: `${L('colour')}: ${colour}`, size: 14 });
    rows.push({ text: `${L('area')} ${l.areaM2 == null ? '—' : l.areaM2 + ' ' + L('m2')} · ${egpNum(l.total)}`, size: 14 });
  }
  if ((order.extraLines || []).length) {
    rows.push({ rule: true });
    // البنود الإضافية بمبالغها: العميل كان بيجمع الورقة ويطلع له فرق مش مكتوب
    for (const e of order.extraLines) {
      rows.push({ text: `${e.name || ''}${e.qty > 1 ? ' ×' + e.qty : ''}`, size: 14, amount: egpNum(e.amount != null ? e.amount : e.sale) });
    }
  }
  rows.push({ rule: true });
  // الخصم سطر ظاهر — نفس قاعدة الإيصال الحراري
  const disc = Number(order.discountAmount) > 0 ? Number(order.discountAmount) : 0;
  if (disc > 0) {
    rows.push({ text: L('beforeDiscountShort'), size: 15, amount: egpNum(Number(order.total) + disc) });
    // علامة السالب قبل الرقم: egpNum(-x) كانت بتطلع «50-» على الورق (نفس مشكلة الاتجاه في الشاشة)
    // بعملة الأمر نفسه — egpMinus كانت بتحط رمز عملة الورشة على أمر بعملة تانية
    rows.push({ text: L('discount'), size: 15, amount: egpMinusIn(order, disc, lang) });
  }
  rows.push({ text: L('total'), size: 20, bold: true, amount: egpNum(order.total) });
  if (order.deposit != null && order.deposit !== '') {
    rows.push({ text: L('deposit'), size: 15, amount: egpNum(order.deposit) });
    // الباقي أهم رقم عند التسليم — الورشة على الورق مش شايفاه
    // الباقي بس لما الإجمالي محسوب فعلًا — وإلا بيطبع «—» أو سالب
    const left = Number(order.total) - Number(order.deposit);
    if (Number(order.total) > 0 && Number.isFinite(left)) rows.push({ text: L('due'), size: 17, bold: true, amount: egpNum(left) });
  }
  // السعر قبل الضريبة — نفس سطر ورقة عرض السعر، وإلا العميل يشوف رقمين
  if (Number(order.taxRate) > 0) rows.push({ text: L('vatNote').replace('{r}', String(order.taxRate)), size: 13 });
  // التاريخ: في العربي بيتكتب زي ما هو والكانفس بيحوّله لتاريخ عربي وقت الرسم (زي الأول بالحرف)،
  // وفي الإنجليزي بيتكتب «30 December 2026» — الـISO الخام مش تاريخ على ورقة عميل
  if (order.deliveryDate) rows.push({ text: `${L('delivery')}: ${isEn(lang) ? dateIn(order.deliveryDate, lang) : order.deliveryDate}${order.deliveryTime ? ' ' + order.deliveryTime : ''}`, size: 14 });
  if (order.note) rows.push({ text: `${L('note')}: ${order.note}`, size: 14 });
  return rows;
}

/** رسم أمر الشغل على كانفس بنفس مقاس الورق (٥٧٦ نقطة لعرض ٨٠ مم، ٣٨٤ لعرض ٥٨ مم). */
export function workOrderCanvas(order, settings, dots = 576, lang = 'ar') {
  const pad = Math.round(dots * 0.04);
  const rows = workOrderRows(order, settings, lang);
  const lineH = (r) => (r.size || 15) + 9;
  const h = rows.reduce((a, r) => a + (r.rule ? 12 : lineH(r)), 40) + 40;
  const cv = document.createElement('canvas');
  cv.width = dots;
  cv.height = h;
  const ctx = digitsOn(cv.getContext('2d'), lang);
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, dots, h);
  ctx.fillStyle = '#000';
  ctx.direction = isEn(lang) ? 'ltr' : 'rtl';
  let y = 26;
  for (const r of rows) {
    if (r.rule) {
      ctx.fillRect(pad, y - 4, dots - 2 * pad, 1);
      y += 12;
      continue;
    }
    ctx.textAlign = r.align === 'center' ? 'center' : 'right';
    ctx.font = `${r.bold ? '700 ' : ''}${r.size || 15}px "Segoe UI", Tahoma, "Noto Naskh Arabic", sans-serif`;
    const x = r.align === 'center' ? dots / 2 : dots - pad;
    ctx.fillText(r.text || '', x, y);
    if (r.amount) {
      ctx.textAlign = 'left';
      ctx.fillText(r.amount, pad, y);
    }
    y += lineH(r);
  }
  return cv;
}

/** طباعة أمر الشغل على الطابعة الحرارية. */
/** معاينة الورقة الحرارية كصورة — عشان الورشة تشوف الورقة قبل الطباعة،
 *  ولما المتصفح مايدعمش البلوتوث يبقى فيه مخرج بدل زرار بيسكت. */
export function workOrderPreview(order, settings, opts = {}) {
  const dots = WIDTHS[opts.paperMm || paperMmOf(settings)] || 576;
  const cv = workOrderCanvas(order, settings, dots, opts.lang || 'ar');
  try { return cv.toDataURL('image/png'); } catch (e) { void e; return ''; }
}

export async function printWorkOrderThermal(order, settings, opts = {}) {
  const dots = WIDTHS[opts.paperMm || paperMmOf(settings)] || 576;
  return sendCanvas(workOrderCanvas(order, settings, dots, opts.lang || 'ar'), opts);
}
