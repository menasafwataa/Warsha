// البراند والمستندات المطبوعة: لوجو الورشة، بياناتها، وقالب لكل مستند.
//
// كل مستند بيطلع بترويسة واحدة: اسم الورشة، التليفون، العنوان، واللوجو لو مرفوع.
// اللوجو بيتحول لصورة مدمجة (data URL) وبيتخزن في الإعدادات — مفيش سيرفر ولا رفع خارجي،
// فالطباعة بتشتغل أوف لاين.
//
// القوالب: 'classic' (ترويسة كبيرة ولوجو) و'compact' (ترويسة صغيرة ومساحة أكبر للبنود).
// لكل نوع مستند قالب افتراضي، والورشة تغيّره.
//
// أنواع المستندات: quote عرض سعر · workorder أمر تشغيل · invoice فاتورة · statement كشف حساب.

const num = (v, d = 0) => (Number.isFinite(Number(v)) ? Number(v) : d);

export const DOC_KINDS = [
  { key: 'quote', name: 'عرض سعر' },
  { key: 'workorder', name: 'أمر تشغيل' },
  { key: 'invoice', name: 'فاتورة' },
  { key: 'statement', name: 'كشف حساب' }
];

export const TEMPLATES = [
  { key: 'classic', name: 'كلاسيك (ترويسة كبيرة)' },
  { key: 'compact', name: 'مختصر (مساحة أكبر للبنود)' }
];

/** فحص ملف اللوجو قبل قراءته: نوع وصورة وحجم. */
export function checkLogoFile(file = {}, opts = {}) {
  const maxKb = num(opts.maxKb, 300);
  const type = String(file.type || '');
  const size = num(file.size);
  if (!/^image\/(png|jpeg|jpg|webp|svg\+xml)$/i.test(type)) return { ok: false, reason: 'اللوجو لازم يكون صورة (PNG أو JPG أو WEBP)' };
  if (size > maxKb * 1024) return { ok: false, reason: `حجم اللوجو أكبر من ${maxKb} كيلوبايت` };
  return { ok: true };
}

/** ترويسة المستند من إعدادات الورشة. */
export function brandHeader(settings = {}, lang = 'ar') {
  const w = settings.workshop || {};
  const b = settings.branding || {};
  return {
    // الاسم الناقص بيتكتب بلغة المستند — ورقة إنجليزي مش فيها كلمة عربي
    name: String(w.name || (lang === 'en' ? 'Workshop' : 'الورشة')),
    phone: String(w.phone || ''),
    address: String(w.address || b.address || ''),
    logo: b.logo || null,
    footer: String(b.footer || '')
  };
}

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;
const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';
const arNum = (s) => String(s == null ? '' : s); // v729: لاتيني دايماً
const DOC_MONTHS_AR = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
const DOC_MONTHS_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/**
 * تاريخ المستند بنفس صيغة الشاشات: «26 ديسمبر 2026» / «26 December 2026».
 * كان بيرجّع dd/mm/yyyy، فالشاشة تقول «٢٦ ديسمبر ٢٠٢٦» والورقة المطبوعة اللي في إيد
 * العميل تقول «26/12/2026» — نفس اليوم بشكلين في نفس المستند.
 */
export function docDate(value, lang = 'ar') {
  const m = ISO_DATE.exec(String(value == null ? '' : value).trim());
  if (!m) return String(value == null ? '' : value);
  const name = (lang === 'en' ? DOC_MONTHS_EN : DOC_MONTHS_AR)[Number(m[2]) - 1];
  if (!name) return String(value == null ? '' : value);
  return `${Number(m[3])} ${name} ${m[1]}`;
}

const toLatinDigits = (v) => String(v == null ? '' : v).replace(/[٠-٩]/g, (d) => String(AR_DIGITS.indexOf(d)));

/** تاريخ المستند بشكل واحد مهما جاله مُنسّق من برّه.
 *  الورقة كانت بتطلع وفيها تاريخين بشكلين: الرأس «١٩/١٢/٢٠٢٦» والفوتر «19/12/2026»
 *  (أو العكس) — لأن اللي بيكتب الرأس بيسلّم تاريخ جاهز والفوتر بيتنسّق لوحده. */
export function docDateAny(value, lang = 'ar') {
  const raw = String(value == null ? '' : value).trim();
  if (!raw) return '';
  if (ISO_DATE.test(raw)) return docDate(raw, lang);
  const m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(toLatinDigits(raw));
  if (m) return docDate(`${m[3]}-${String(m[2]).padStart(2, '0')}-${String(m[1]).padStart(2, '0')}`, lang);
  // تاريخ متنسّق بالعربي جاي جاهز من الشاشة («26 ديسمبر 2026» أو «٢٦ ديسمبر ٢٠٢٦»):
  // في مستند إنجليزي بيتكتب إنجليزي. كان بيطلع «Date: 26 ديسمبر 2026» جوه ورقة إنجليزية.
  if (lang === 'en') {
    const d = /^(\d{1,2})\s+([\u0621-\u064A]+)\s+(\d{4})$/.exec(toLatinDigits(raw));
    const i = d ? DOC_MONTHS_AR.indexOf(d[2]) : -1;
    if (i >= 0) return `${Number(d[1])} ${DOC_MONTHS_EN[i]} ${d[3]}`;
  }
  return raw;
}

export function templateFor(settings = {}, kind = 'quote') {
  const t = (settings.branding || {}).templates || {};
  const key = t[kind] || 'classic';
  return TEMPLATES.find((x) => x.key === key) || TEMPLATES[0];
}

const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/**
 * مستند مطبوع كـ HTML (A4). بيرجع { title, html } — الشاشة بتعرضه وتطبع.
 * rows: [{ cells: [...] }] وأعمدة head: [..]
 */
/** عنوان قصير للحراري (٨٠/٥٨ مم): بنشيل الأقواس والوحدات وبنقصّر المتعارف عليه. */
const SHORT_LABEL = {
  'سعر المتر المربع': 'السعر', 'سعر المتر': 'السعر', 'العرض × الارتفاع': 'المقاس', 'الارتفاع × العرض': 'المقاس',
  'الكمية': 'العدد', 'الإجمالي': 'الإجمالي', 'البند': 'البند', 'م²': 'م²',
  'Price per m²': 'Price', 'Width × Height': 'Size', 'Qty': 'Qty', 'Total': 'Total', 'Item': 'Item', 'm²': 'm²'
};
const shortLabel = (label) => {
  const base = String(label || '').replace(/\s*\([^)]*\)\s*/g, ' ').replace(/\s+/g, ' ').trim();
  return SHORT_LABEL[base] || base;
};
export function printDocument({ kind = 'quote', settings = {}, title, meta = [], head = [], rows = [], totals = [], note = '', images = [], lang = 'ar' } = {}) {
  const h = brandHeader(settings, lang);
  const tpl = templateFor(settings, kind);
  const big = tpl.key === 'classic';
  const kindName = (DOC_KINDS.find((d) => d.key === kind) || {}).name || '';
  const logo = h.logo ? `<img src="${esc(h.logo)}" alt="logo" style="height:${big ? 64 : 40}px;object-fit:contain">` : '';
  // التاريخ في المستند بيتكتب بلغة المستند: كان بيفضل 2026-12-19 في الورقة الإنجليزية
  // والفوتر جنبه 19/12/2026 — تاريخين بشكلين على ورقة واحدة.
  const metaHtml = meta.filter((m) => m && m.value != null && m.value !== '').map((m) => `<div style="font-size:12px">${esc(m.label)}: <b>${esc(docDateAny(m.value, lang))}</b></div>`).join('');
  // الرأس جوه <thead>: المتصفح بيكرّره لوحده في أول كل صفحة مطبوعة. قبل كده كان
  // <tr> عادي، فالصنايعي في الصفحة التانية كان بيشوف أرقام من غير عناوين أعمدة.
  const headHtml = head.length ? `<thead><tr>${head.map((c) => `<th style="text-align:right;padding:6px 4px;border-bottom:2px solid #333;font-size:12px">${esc(c)}</th>`).join('')}</tr></thead>` : '';
  const rowsHtml = `<tbody>${rows.map((r, i) => `<tr style="background:${i % 2 ? '#fafafa' : '#fff'}">${(r.cells || r).map((c, ci) => `<td class="c${ci}" data-label="${esc(head[ci] || '')}" data-rlabel="${esc(shortLabel(head[ci] || ''))}" style="padding:5px 4px;border-bottom:1px solid #ddd;font-size:12px">${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody>`;
  // class="sum" مقصود: مولّد الـPDF بيقرا الإجماليات من نفس الكلاس اللي في ورقة العميل
  const totalsHtml = totals.filter((t) => t && t.value != null).map((t) => `<div class="sum doc-total" style="display:flex;justify-content:space-between;padding:4px 0;border-top:1px solid #ddd;font-size:13px"><span>${esc(t.label)}</span><b>${esc(t.value)}</b></div>`).join('');
  const dir = lang === 'en' ? 'ltr' : 'rtl';
  const html = `<div class="doc-print" dir="${dir}" style="font-family:inherit;color:#111;max-width:190mm;margin:0 auto">
    <div style="display:flex;align-items:center;gap:12px;border-bottom:${big ? '3px' : '1px'} solid #23282e;padding-bottom:${big ? 12 : 6}px;margin-bottom:12px">
      ${logo}
      <div style="flex:1">
        <div style="font-size:${big ? 22 : 17}px;font-weight:700">${esc(h.name)}</div>
        <div style="font-size:12px;color:#444">${esc([h.phone, h.address].filter(Boolean).join(' · '))}</div>
      </div>
      <div style="text-align:${dir === 'rtl' ? 'left' : 'right'}">
        <div style="font-size:${big ? 16 : 14}px;font-weight:700">${esc(title || kindName)}</div>
        ${metaHtml}
      </div>
    </div>
    ${head.length ? `<table style="width:100%;border-collapse:collapse;margin-bottom:10px">${headHtml}${rowsHtml}</table>` : ''}
    ${(images || []).filter((im) => im && im.src).map((im) => `<div style="margin:10px 0;text-align:center">
      <img src="${im.src}" alt="${esc(im.caption || '')}" style="max-width:100%;max-height:${num(im.maxHeightMm, 95)}mm;object-fit:contain;border:1px solid #ddd;border-radius:4px">
      ${im.caption ? `<div style="font-size:11.5px;color:#333;margin-top:4px">${esc(im.caption)}</div>` : ''}
    </div>`).join('')}
    ${totalsHtml ? `<div style="margin-top:10px;margin-inline-start:auto;max-width:70mm">${totalsHtml}</div>` : ''}
    ${note ? `<div style="margin-top:12px;font-size:12px;color:#333;border-top:1px dashed #bbb;padding-top:8px">${esc(note)}</div>` : ''}
    <div style="margin-top:18px;display:flex;justify-content:space-between;font-size:11px;color:#555">
      <div>${esc(h.footer || '')}</div>
      <div>${esc(docDateAny(new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10), lang))}</div>
    </div>
  </div>`;
  // meta بترجع مع المستند: مولّد الـPDF بياخدها من هنا عشان بيانات العميل
  // (الاسم/التليفون/التاريخ) توصل للملف زي ما هي على الشاشة بالحرف.
  return { title: title || kindName, html, template: tpl.key, lang, dir, meta };
}

/** صفوف أمر التشغيل: كل قطعة برقمها وطولها وزاويتها للصنايعي. */
export function workOrderRows(cutRows = [], opts = {}) {
  return cutRows.map((r, i) => ({
    cells: [
      r.seq != null ? r.seq : i + 1,
      r.bar != null ? r.bar : '',
      r.barGroup || opts.group || '',
      r.lengthCm != null ? r.lengthCm : '',
      r.cutCm != null ? r.cutCm : '',
      // مفيش زاوية مسجلة = «—» مش ٩٠ مخترعة
      r.angle != null ? `${r.angle}°` : (opts.angle || '—'),
      r.color || ''
    ]
  }));
}

export const WORK_ORDER_HEAD = ['#', 'عود', 'القطاع', 'الصافي سم', 'القص سم', 'الزاوية', 'اللون'];
// نفس الأعمدة بالإنجليزي: أمر التشغيل كان بيطلع بعنوان إنجليزي وجدول عربي بالكامل
export const WORK_ORDER_HEAD_EN = ['#', 'Bar', 'Profile', 'Net cm', 'Cut cm', 'Angle', 'Colour'];
