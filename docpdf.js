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

function newPage() {
  const cv = document.createElement('canvas');
  cv.width = PAGE.w;
  cv.height = PAGE.h;
  const ctx = cv.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, PAGE.w, PAGE.h);
  ctx.fillStyle = '#111111';
  return { cv, ctx };
}

/** نص في خانة: العربي RTL من اليمين، والأرقام/المقاسات LTR من الشمال. */
function cellText(ctx, text, xRight, xLeft, y, { bold = false, size = 22, numeric = false, maxWidth = null } = {}) {
  const s = String(text == null ? '' : text);
  ctx.font = FONT(size, bold);
  if (numeric) {
    ctx.direction = 'ltr';
    ctx.textAlign = 'left';
    ctx.fillText(s, xLeft, y, maxWidth || undefined);
    return;
  }
  ctx.direction = hasArabic(s) ? 'rtl' : 'ltr';
  ctx.textAlign = 'right';
  ctx.fillText(s, xRight, y, maxWidth || undefined);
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
  // أول عمود (البند) بياخد الباقي، والباقي أعمدة ضيقة
  const narrowW = Math.min(150, Math.floor((tableW * 0.55) / Math.max(1, colCount - 1)));
  const colW = new Array(colCount).fill(narrowW);
  colW[0] = tableW - narrowW * (colCount - 1);

  let page = newPage();
  let y = PAD;

  const header = () => {
    const { ctx } = page;
    ctx.fillStyle = '#0f3d3a';
    ctx.fillRect(0, 0, PAGE.w, 120);
    ctx.fillStyle = '#ffffff';
    cellText(ctx, doc.workshop || '', PAGE.w - PAD, PAD, 52, { bold: true, size: 30 });
    cellText(ctx, doc.workshopLine || '', PAGE.w - PAD, PAD, 92, { size: 20 });
    cellText(ctx, doc.title || '', PAD, PAD, 52, { bold: true, size: 28 });
    let my = 92;
    for (const m of meta.slice(0, 4)) {
      cellText(ctx, `${m.label}: ${m.value}`, PAD, PAD, my, { size: 18 });
      my += 24;
    }
    ctx.fillStyle = '#111111';
    y = 170;
  };

  const tableHead = () => {
    const { ctx } = page;
    ctx.fillStyle = '#f2efe8';
    ctx.fillRect(PAD, y - 26, tableW, 38);
    ctx.fillStyle = '#111111';
    let x = PAGE.w - PAD;
    head.forEach((h, i) => {
      const w = colW[i] || narrowW;
      cellText(ctx, fitText(ctx, h, w - 12, 19, true), x - 6, x - w + 6, y, { bold: true, size: 19 });
      x -= w;
    });
    y += 34;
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
      cellText(ctx, fitText(ctx, raw, w - 12, 20, false), x - 6, x - w + 6, y, { size: 20, numeric });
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
      cellText(ctx, String(t.value == null ? '' : t.value), PAGE.w - PAD, PAD, y, { bold: big, size: big ? 26 : 21, numeric: true });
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
        y += 24;
        line = w;
      } else line = test;
    }
    if (line) { ctx.fillText(line, PAGE.w - PAD, y); y += 24; }
    ctx.fillStyle = '#111111';
  }

  pages.push(page);
  return pages.map((p) => p.cv);
}
