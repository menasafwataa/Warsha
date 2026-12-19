// ملصق لكل وحدة + قايمة قص مرقّمة للصنايعي.
//
// الملصق: ورقة صغيرة على كل وحدة فيها العميل، نوع الوحدة، المقاس، اللون، القطاع، ورقم الأمر،
// ومعاها باركود Code 39 بيرجّع نفس الكود. الباركود بيتولد SVG محلي (مفيش مكتبة ولا نت)،
// فأي سكانر عادي بيقراه، والكود نفسه بيبدأ بكود الأمر عشان أي حد يعرف الوحدة بتاعة مين.
//
// قايمة القص المرقّمة: كل قطعة ليه رقم متسلسل ورقم العود اللي بتتقص منه — الصنايعي بيمشي
// بالترتيب، ولو حصل غلط في القص بنعرف رقم القطعة بالظبط.

const CODE39 = {
  '0': 'nnnwwnwnn', '1': 'wnnwnnnnw', '2': 'nnwwnnnnw', '3': 'wnwwnnnnn', '4': 'nnnwwnnnw',
  '5': 'wnnwwnnnn', '6': 'nnwwwnnnn', '7': 'nnnwnnwnw', '8': 'wnnwnnwnn', '9': 'nnwwnnwnn',
  A: 'wnnnnwnnw', B: 'nnwnnwnnw', C: 'wnwnnwnnn', D: 'nnnnwwnnw', E: 'wnnnwwnnn', F: 'nnwnwwnnn',
  G: 'nnnnnwwnw', H: 'wnnnnwwnn', I: 'nnwnnwwnn', J: 'nnnnwwwnn', K: 'wnnnnnnww', L: 'nnwnnnnww',
  M: 'wnwnnnnwn', N: 'nnnnwnnww', O: 'wnnnwnnwn', P: 'nnwnwnnwn', Q: 'nnnnnnwww', R: 'wnnnnnwwn',
  S: 'nnwnnnwwn', T: 'nnnnwnwwn', U: 'wwnnnnnnw', V: 'nwwnnnnnw', W: 'wwwnnnnnn', X: 'nwnnwnnnw',
  Y: 'wwnnwnnnn', Z: 'nwwnwnnnn',
  '-': 'nwnnnnwnw', '.': 'wwnnnnwnn', ' ': 'nwwnnnwnn', $: 'nwnwnwnnn', '/': 'nwnwnnnwn',
  '+': 'nwnnnwnwn', '%': 'nnnwnwnwn', '*': 'nwnnwnwnn'
};

const num = (v, d = 0) => (Number.isFinite(Number(v)) ? Number(v) : d);
const cm = (mm) => Math.round(num(mm) / 10);

/** الكود بيتحول لحروف Code 39 يقبلها: أرقام وحروف كبيرة و(- . مسافة). */
export function barcodeValue(raw) {
  return String(raw == null ? '' : raw).toUpperCase().replace(/[^0-9A-Z\-. ]/g, '-').slice(0, 40);
}

/** نمط Code 39 لكود: بيبدأ وينتهي بـ * وبين الحروف مسافة رفيعة. */
export function code39Pattern(value) {
  const v = barcodeValue(value);
  const chars = `*${v}*`;
  const parts = [];
  for (const ch of chars) {
    const p = CODE39[ch];
    if (!p) continue;
    parts.push(p);
  }
  return parts.join('n'); // 'n' = المسافة الرفيعة بين الحروف
}

/** باركود SVG جاهز للطباعة. widthMm هو عرض الملصق التقريبي. */
export function barcodeSvg(value, opts = {}) {
  const narrow = num(opts.narrow, 2);
  const wide = narrow * num(opts.wideRatio, 3);
  const height = num(opts.height, 48);
  const pattern = code39Pattern(value);
  const bars = [];
  let x = num(opts.pad, 6);
  for (let i = 0; i < pattern.length; i++) {
    const ch = pattern[i];
    const w = ch === 'w' ? wide : narrow;
    const isBar = i % 2 === 0;
    if (isBar) bars.push(`<rect x="${x.toFixed(2)}" y="0" width="${w.toFixed(2)}" height="${height}" fill="#000"/>`);
    x += w;
  }
  const total = x + num(opts.pad, 6);
  // اللي بيتطبع تحت الباركود: كود قصير مقروء (#fx856)، والقيمة الكاملة بتفضل جوه الباركود نفسه
  const label = String(opts.label != null ? opts.label : (value == null ? '' : value));
  return {
    width: Math.round(total),
    height: height + 16,
    // العرض بيقلّ مع الكارت: الباركود كان ثابت ٣٥٠px وبيطلع بره الملصق ويداخل اللي جنبه
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.round(total)}" height="${height + 16}" viewBox="0 0 ${Math.round(total)} ${height + 16}" preserveAspectRatio="xMidYMid meet" style="display:block;max-width:100%;height:auto">`
      + `<rect width="100%" height="100%" fill="#fff"/>${bars.join('')}`
      + `<text x="${(total / 2).toFixed(1)}" y="${height + 12}" font-family="monospace" font-size="11" text-anchor="middle">${label.replace(/[<>&]/g, '')}</text></svg>`
  };
}

/** رقم الأمر اللي على الورق: رقم المستند لو موجود، وإلا آخر جزء من المعرّف. */
export function orderNumber(order = {}) {
  if (order && order.number != null && String(order.number).trim() !== '') return String(order.number).trim();
  const id = String((order && order.id) || '');
  return id.includes('-') ? id.split('-').pop() : id;
}

/**
 * كود الوحدة: رقم الأمر + رقم الوحدة، بحروف يقبلها الباركود.
 * ده اللي بيتطبع تحت الباركود **بالظبط** — اللي بيمسح الباركود لازم يلاقي نفس الرقم
 * اللي على الورقة (قبل كده كان المطبوع آخر ٥ حروف والباركود شايل الكود كامل).
 */
export function unitCode(order, index) {
  const no = orderNumber(typeof order === 'object' && order !== null ? order : { id: order });
  return barcodeValue(`${no}-${String(index + 1).padStart(2, '0')}`);
}

/**
 * ملصق وحدة واحدة.
 * unit = { name, wCm, hCm, colour, profileCode, qty }
 */
export function unitLabel(order = {}, unit = {}, index = 0, settings = {}) {
  const code = unitCode(order, index);
  return {
    code,
    // النص المطبوع تحت الباركود = نفس محتوى الباركود
    codeLabel: code,
    orderId: order.id || '',
    orderLabel: orderNumber(order),
    date: order.date || '',
    customer: (order.customer && order.customer.name) || order.customerName || '',
    customerPhone: (order.customer && order.customer.phone) || '',
    workshop: (settings.workshop && settings.workshop.name) || '',
    unitName: unit.name || '',
    wCm: unit.wCm != null ? num(unit.wCm) : null,
    hCm: unit.hCm != null ? num(unit.hCm) : null,
    colour: unit.colour || '',
    profileCode: unit.profileCode || '',
    qty: num(unit.qty, 1)
  };
}

/** ملصقات كل وحدات الأمر. */
export function orderLabels(order = {}, settings = {}) {
  // الأمر المحفوظ فيه units (وlines) مش items — قبل كده كان بيطلع صفر ملصق لأي أمر حقيقي
  const items = Array.isArray(order.items) && order.items.length
    ? order.items
    : (Array.isArray(order.units) ? order.units : []);
  const out = [];
  items.forEach((it, i) => {
    // الوحدة بتخزّن كميتها في count — كان بيقرا qty، فكان بيطبع ملصق واحد بدل ٥
    const qty = Math.max(1, num(it.count != null ? it.count : it.qty, 1));
    for (let k = 0; k < qty; k++) {
      out.push(unitLabel(order, {
        name: it.name || it.systemName || `وحدة ${i + 1}`,
        wCm: it.widthCm != null ? it.widthCm : it.wCm,
        hCm: it.heightCm != null ? it.heightCm : it.hCm,
        colour: it.color || it.colour || '',
        profileCode: it.profileCode || it.code || '',
        qty: 1
      }, out.length, settings));
    }
  });
  // ترتيب ثابت: بترتيب الوحدات في الأمر، وبعدد الملصقات في كل وحدة — مش بترتيب الإدخال
  return out
    .map((l, i) => ({ ...l, _seq: i }))
    .sort((a, b) => String(a.code).localeCompare(String(b.code)) || a._seq - b._seq)
    .map(({ _seq, ...l }) => l);
}

/**
 * قايمة قص مرقّمة: كل قطعة برقم متسلسل ورقم العود.
 * bars = صفوف خريطة القص [{ index, group, pieces: [mm...] }]
 */
export function numberedCutList(bars = [], opts = {}) {
  const trimMm = num(opts.trimMm, 0);
  const rows = [];
  let seq = 0;
  for (const b of bars) {
    const pieces = (b.pieces || []).map((p) => num(p));
    pieces.forEach((len, i) => {
      seq += 1;
      rows.push({
        seq,
        // اللون على كل قطعة: أمر التشغيل بيطبعه في عمود لوحده
        color: b.color || '',
        // رقم العود المتسلسل على الأمر كله (barNo)، وبعدين رقم المجموعة كاحتياط
        bar: num(b.barNo != null ? b.barNo : b.index),
        barGroup: b.group || '',
        piece: i + 1,
        // بالمليمتر مش بتقريب للسم: ١٠٣٧ مم كانت بتطبع «١٠٤ سم» (الصنايعي يقص ٣ مم زيادة)
        lengthMm: Math.round(num(len)),
        cutMm: Math.round(num(len) + trimMm),
        lengthCm: Math.round(num(len)) / 10,
        cutCm: Math.round(num(len) + trimMm) / 10,
        angle: b.angles ? b.angles[i] : null
      });
    });
  }
  const byBar = [];
  for (const r of rows) {
    let g = byBar.find((x) => x.bar === r.bar);
    if (!g) { g = { bar: r.bar, group: r.barGroup, rows: [] }; byBar.push(g); }
    g.rows.push(r);
  }
  return { rows, byBar, total: rows.length };
}
