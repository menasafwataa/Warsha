// رسم مستند (فاتورة/عرض سعر/ورقة) على صفحات A4 في canvas — عشان يطلع ملف PDF حقيقي.
//
// ليه canvas مش HTML: العربي في canvas بيتشكّل صح من غير أي مكتبة، وبنفس الكود
// اللي بيرسم الورقة الحرارية. اللي بيترسم هنا صورة، فالمقاسات والأرقام بتترسم
// LTR بعزل اتجاهي (زي باقي المستندات) عشان ما تتقلبش.

const PAGE = { w: 1240, h: 1754 }; // A4 بـ150 نقطة/بوصة
const PAD = 64;
const LINE = 34;

const FONT = (px, bold) => `${bold ? '700 ' : ''}${px}px "Segoe UI", Tahoma, "Noto Naskh Arabic", "Arial", sans-serif`;

/** كاشف اتجاه: نص فيه حروف عربية بيتكتب RTL، والأرقام والمقاسات LTR معزولة. */
const hasArabic = (s) => /[\u0600-\u06FF]/.test(String(s || ''));

// كل نص بيترسم بيتسجّل هنا كمان: (النص، مكانه، حجمه). الطبقة اللي بتتحوّل لملف
// بتستخدم السجل ده عشان تحط **نص حقيقي** تحت الرسم — نص يتحدد ويتنسخ ويتدوّر عليه.
let currentPage = null;

function newPage() {
  const cv = document.createElement('canvas');
  cv.width = PAGE.w;
  cv.height = PAGE.h;
  const ctx = cv.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, PAGE.w, PAGE.h);
  ctx.fillStyle = '#111111';
  const page = { cv, ctx, texts: [] };
  cv.__texts = page.texts;
  currentPage = page;
  return page;
}

/** تسجيل نص للطبقة النصية (مش للرسم). */
function rec(ctx, s, x, y, size, align) {
  const txt = String(s == null ? '' : s);
  if (!txt.trim() || !currentPage) return;
  const w = ctx.measureText(txt).width || 0;
  const left = align === 'right' ? x - w : x;
  currentPage.texts.push({ text: txt, x: left, y: y - size * 0.78, w, size, align: align === 'right' ? 'right' : 'left' });
}

/** نص في خانة: العربي RTL من اليمين، والأرقام/المقاسات LTR من الشمال. */
function cellText(ctx, text, xRight, xLeft, y, { bold = false, size = 22, numeric = false, maxWidth = null } = {}) {
  const s = String(text == null ? '' : text);
  ctx.font = FONT(size, bold);
  if (numeric) {
    ctx.direction = 'ltr';
    ctx.textAlign = 'left';
    ctx.fillText(s, xLeft, y, maxWidth || undefined);
    rec(ctx, s, xLeft, y, size, 'left');
    return;
  }
  ctx.direction = hasArabic(s) ? 'rtl' : 'ltr';
  ctx.textAlign = 'right';
  ctx.fillText(s, xRight, y, maxWidth || undefined);
  rec(ctx, s, xRight, y, size, 'right');
}

/** قص النص على عرض الخانة (بالكلمات) — بدل ما يطلع بره الجدول. */
function fitText(ctx, text, maxWidth, size, bold) {
  const s = String(text == null ? '' : text);
  ctx.font = FONT(size, bold);
  if (ctx.measureText(s).width <= maxWidth) return s;
  let out = s;
  while (out.length > 1 && ctx.measureText(`${out}…`).width > maxWidth) out = out.slice(0, -1);
  return `${out}…`;
}

/**
 * يبني صفحات المستند.
 * @param {{title?: string, workshop?: string, workshopLine?: string, meta?: {label:string,value:string}[],
 *          head?: string[], rows?: (string|number)[][], totals?: {label:string,value:string,big?:boolean}[],
 *          note?: string, footer?: string, dir?: 'rtl'|'ltr'}} doc
 * @returns {HTMLCanvasElement[]}
 */
export function docPages(doc = {}) {
  const pages = [];
  const head = doc.head || [];
  const rows = doc.rows || [];
  const totals = doc.totals || [];
  const meta = (doc.meta || []).filter((m) => m && m.value != null && m.value !== '');
  const colCount = Math.max(1, head.length || (rows[0] || []).length || 1);
  const tableW = PAGE.w - PAD * 2;
  // أول عمود (البند) بياخد الباقي. الأعمدة الرقمية أوسع عشان «11,576.25 ج.م» ما تتقصّش.
  const numericW = colCount >= 6 ? 168 : 150;
  const colW = new Array(colCount).fill(numericW);
  // العمود العريض: البند في المستندات العادية، وفي كشف الحساب الحركة (مش التاريخ) —
  // التاريخ عمود قصير، والحركة هي اللي بيتكتب فيها كلام طويل.
  const wide = Number.isInteger(doc.wideCol) && doc.wideCol >= 0 && doc.wideCol < colCount ? doc.wideCol : 0;
  colW[wide] = Math.max(220, tableW - numericW * (colCount - 1));
  // عرض أدنى لعمود معيّن: عمود التاريخ في كشف الحساب لازم يشيل «19 December 2026»
  // كامل — كان ١٥٠px فبيطلع «19 December …».
  if (doc.colMin && typeof doc.colMin === 'object') {
    for (const k of Object.keys(doc.colMin)) {
      const i = Number(k);
      const v = Number(doc.colMin[k]);
      if (Number.isInteger(i) && i >= 0 && i < colCount && v > 0) colW[i] = Math.max(colW[i], v);
    }
    // لو الأعمدة الأدنى خدت مساحة أكبر من الجدول، البند العريض بيتقلّ عشان ما يطلعش بره
    const sum = colW.reduce((a, b) => a + b, 0);
    if (sum > tableW && colW[wide] > 220) colW[wide] = Math.max(220, colW[wide] - (sum - tableW));
  }

  let page = newPage();
  let y = PAD;

  const header = () => {
    const { ctx } = page;
    // ارتفاع الشريط بيتمدد مع عدد سطور البيانات: قبل كده كان ثابت ١٢٠، فلما بقى فيه
    // ٣ سطور (العميل · التليفون · التاريخ) التالت كان بيتكتب أبيض على أبيض — مش ظاهر
    // خالص على الورق، مع إنه موجود في طبقة النص. بيانات بتزيد = بلوك بيتمدد.
    const bandH = 96 + Math.max(0, meta.length) * 24;
    ctx.fillStyle = '#23282e';
    ctx.fillRect(0, 0, PAGE.w, bandH);
    ctx.fillStyle = '#ffffff';
    cellText(ctx, doc.workshop || '', PAGE.w - PAD, PAD, 52, { bold: true, size: 30 });
    cellText(ctx, doc.workshopLine || '', PAGE.w - PAD, PAD, 92, { size: 20 });
    // العنوان والميتا على الشمال: محاذاة يسار من الهامش (اليمين كان بيطلّع النص بره الورقة)
    ctx.direction = hasArabic(doc.title) ? 'rtl' : 'ltr';
    ctx.textAlign = 'left';
    ctx.font = FONT(28, true);
    ctx.fillText(String(doc.title || ''), PAD, 52);
    rec(ctx, doc.title || '', PAD, 52, 28, 'left');
    ctx.font = FONT(18, false);
    let my = 92;
    for (const m of meta.slice(0, 4)) {
      const line = `${m.label}: ${m.value}`;
      ctx.direction = hasArabic(line) ? 'rtl' : 'ltr';
      ctx.fillText(line, PAD, my);
      rec(ctx, line, PAD, my, 18, 'left');
      my += 24;
    }
    ctx.fillStyle = '#111111';
    y = bandH + 50;
  };

  const tableHead = () => {
    const { ctx } = page;
    ctx.fillStyle = '#f2efe8';
    ctx.fillRect(PAD, y - 26, tableW, 38);
    ctx.fillStyle = '#111111';
    let x = PAGE.w - PAD;
    head.forEach((h, i) => {
      const w = colW[i] || numericW;
      const label = String(h || '');
      ctx.font = FONT(18, true);
      if (ctx.measureText(label).width > w - 10 && label.includes(' ')) {
        // سطرين: «العرض × الارتفاع» / «(سم)»
        const parts = label.split(' ');
        const half = Math.ceil(parts.length / 2);
        cellText(ctx, parts.slice(0, half).join(' '), x - 6, x - w + 6, y - 8, { bold: true, size: 17 });
        cellText(ctx, parts.slice(half).join(' '), x - 6, x - w + 6, y + 14, { bold: true, size: 17 });
      } else {
        cellText(ctx, fitText(ctx, label, w - 10, 18, true), x - 6, x - w + 6, y, { bold: true, size: 18 });
      }
      x -= w;
    });
    y += 40;
  };

  const ensure = (need) => {
    if (y + need < PAGE.h - PAD - 40) return;
    pages.push(page);
    page = newPage();
    header();
    tableHead();
  };

  header();
  if (head.length) tableHead();

  for (const row of rows) {
    ensure(LINE + 6);
    const { ctx } = page;
    let x = PAGE.w - PAD;
    for (let i = 0; i < colCount; i += 1) {
      const w = colW[i] || narrowW;
      const raw = row[i] == null ? '' : String(row[i]);
      const numeric = i > 0 && /^[\d.,\s×²\/-]+$/.test(raw) && /\d/.test(raw);
      cellText(ctx, fitText(ctx, raw, w - 10, 19, false), x - 6, x - w + 6, y, { size: 19, numeric });
      x -= w;
    }
    ctx.strokeStyle = '#dddddd';
    ctx.beginPath();
    ctx.moveTo(PAD, y + 10);
    ctx.lineTo(PAGE.w - PAD, y + 10);
    ctx.stroke();
    y += LINE;
  }

  if (totals.length) {
    ensure(totals.length * 40 + 30);
    const { ctx } = page;
    y += 12;
    for (const t of totals) {
      const big = !!t.big;
      cellText(ctx, t.label, PAGE.w - PAD, PAD, y, { bold: big, size: big ? 26 : 21 });
      // القيمة جنب الليبل مباشرةً: المسافة بتتحسب من عرض الليبل نفسه، مش رقم ثابت.
      // الرقم الثابت (٢٥٠) كان بيخلي «12,276.25 EGP» يتراكب على «Total invoices».
      ctx.font = FONT(big ? 26 : 21, big);
      const labelW = ctx.measureText(String(t.label || '')).width;
      const valueW = ctx.measureText(String(t.value == null ? '' : t.value)).width;
      // القيمة بتترسم LTR من الشمال، فبدايتها = نهاية التسمية − الفراغ − عرض القيمة.
      // (من غير طرح عرض القيمة، الرقم كان بيرجع فوق التسمية.)
      const valueX = Math.max(PAD, PAGE.w - PAD - labelW - (big ? 28 : 24) - valueW);
      ctx.direction = 'ltr';
      ctx.textAlign = 'left';
      ctx.fillText(String(t.value == null ? '' : t.value), valueX, y);
      rec(ctx, t.value, valueX, y, big ? 26 : 21, 'left');
      y += big ? 44 : 34;
    }
  }

  if (doc.note) {
    ensure(90);
    const { ctx } = page;
    ctx.font = FONT(17, false);
    ctx.fillStyle = '#444444';
    ctx.direction = hasArabic(doc.note) ? 'rtl' : 'ltr';
    ctx.textAlign = 'right';
    const words = String(doc.note).split(/\s+/);
    let line = '';
    for (const w of words) {
      const test = line ? `${line} ${w}` : w;
      if (ctx.measureText(test).width > tableW) {
        ctx.fillText(line, PAGE.w - PAD, y);
        rec(ctx, line, PAGE.w - PAD, y, 17, 'right');
        y += 24;
        line = w;
      } else line = test;
    }
    if (line) { ctx.fillText(line, PAGE.w - PAD, y); rec(ctx, line, PAGE.w - PAD, y, 17, 'right'); y += 24; }
    ctx.fillStyle = '#111111';
  }

  pages.push(page);
  return pages.map((p) => p.cv);
}
