// اختبارات حاسبة التخصيم: كل رقم مقابل معادلة الملف المرجعي على ١٢٠٠ × ١٠٠٠ مم.
// بتتشغل بـ: node tests/takseem-calc.mjs
import assert from 'node:assert/strict';
import { calcRow, cutListFor, calcKitchen, evalFormula, tableSource, byId, tableFor, MISSING_PROFILES, KITCHEN_CODES } from '../deductions.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('  ✓', name); };

const row = (id, n) => calcRow(id, n, 1200, 1000, { H1: 1000 });
const near = (a, b) => Math.abs(Number(a) - Number(b)) <= 0.11;

// ===== الرسمي (من كتالوج المصنّع) =====
t('تانجو ٦٠ — ٢ ضلفة (رسمي)', () => {
  const r = row('tango60', 2);
  assert.equal(r.source, 'official');
  assert.equal(r.sashW, 595);   // (1200 − 10) / 2
  assert.equal(r.sashH, 926);   // 1000 − 74
  assert.equal(r.glassW, 490);  // (1200 − 220) / 2
  assert.equal(r.glassH, 821);  // 1000 − 179
});

t('تانجو ٦٠ — ٤ ضلفة (رسمي، نموذج ٥)', () => {
  const r = row('tango60', 4);
  assert.equal(r.source, 'official');
  assert.equal(r.sashW, 312.5);  // (1200 + 50) / 4
  assert.equal(r.sashH, 926);
  assert.equal(r.glassW, 207.3); // (1200 − 371) / 4
  assert.equal(r.glassH, 821);
});

t('جامبو ١٠٠ — ٢ ضلفة (رسمي)', () => {
  const r = row('jumbo100', 2);
  assert.equal(r.source, 'official');
  assert.equal(r.sashW, 596.5);  // (1200 − 7) / 2
  assert.equal(r.sashH, 916);    // 1000 − 84
  assert.equal(r.glassW, 452.5); // (1200 − 295) / 2
  assert.equal(r.glassH, 772);   // 1000 − 228
});

t('سوناتا ٤٥ — مفصلي ١ ضلفة (رسمي)', () => {
  const r = row('sonata45', 1);
  assert.equal(r.source, 'official');
  assert.equal(r.sashW, 1158);   // 1200 − 42
  assert.equal(r.sashH, 958);    // 1000 − 42
  assert.equal(r.glassW, 1059);  // 1200 − 141
  assert.equal(r.glassH, 859);   // 1000 − 141
});

t('سوناتا ٤٥ — مفصلي ٢ ضلفة (رسمي)', () => {
  const r = row('sonata45', 2);
  assert.equal(r.sashW, 577);    // (1200 − 46) / 2
  assert.equal(r.sashH, 958);
  assert.equal(r.glassW, 478);   // (1200 − 244) / 2
  assert.equal(r.glassH, 859);
});

// ===== ورشي (بمصدره، ومعلَّم إنه ورشي) =====
t('تانجو ٦٠ — ٣ و٦ ضلفة ورشي', () => {
  const a = row('tango60', 3);
  assert.equal(a.source, 'workshop');
  assert.equal(a.sashW, 418);    // (1200 + 54) / 3
  assert.equal(a.glassW, 313);   // (1200 − 261) / 3
  assert.equal(a.sashH, 926);
  assert.equal(a.glassH, 821);
  const b = row('tango60', 6);
  assert.equal(b.sashW, 229.7);  // (1200 + 178) / 6
  assert.equal(b.glassW, 124.7); // (1200 − 452) / 6
});

t('جامبو ١٠٠ — ٣ و٤ و٦ ضلفة ورشي', () => {
  assert.equal(row('jumbo100', 3).sashW, 423.3);  // (1200 + 70) / 3
  assert.equal(row('jumbo100', 3).glassW, 279.3); // (1200 − 362) / 3
  assert.equal(row('jumbo100', 4).sashW, 315);    // (1200 + 60) / 4
  assert.equal(row('jumbo100', 4).glassW, 171);   // (1200 − 516) / 4
  assert.equal(row('jumbo100', 6).sashW, 235.7);  // (1200 + 214) / 6
  assert.equal(row('jumbo100', 6).glassW, 91.7);  // (1200 − 650) / 6
});

t('PS صغير (6600) — ٢ و٤ ضلفة', () => {
  const a = row('ps_small', 2);
  assert.equal(a.sashW, 600);    // L / 2
  assert.equal(a.sashH, 934);    // H − 66
  assert.equal(a.glassW, 490);   // الضلفة − 110
  assert.equal(a.glassH, 824);
  const b = row('ps_small', 4);
  assert.equal(b.sashW, 314.5);  // (L + 58) / 4
  assert.equal(b.sashH, 935);    // H − 65
  assert.equal(b.glassW, 204.5);
  assert.equal(b.glassH, 825);
});

t('PS كبير (9600) — الزجاج مش موجود', () => {
  const a = row('ps_large', 2);
  assert.equal(a.sashW, 590);    // (L − 20) / 2
  assert.equal(a.sashH, 905);    // H − 95
  assert.equal(a.glassW, null);
  assert.equal(a.glassH, null);
  assert.equal(a.missing.glassW, true);
  assert.equal(row('ps_large', 4).sashW, 306.3); // (L + 25) / 4
});

t('السعد — سحاب ٢ و٤', () => {
  assert.equal(row('saad', 2).sashW, 502.5);  // (L − 195) / 2
  assert.equal(row('saad', 2).sashH, 945);    // H − 55
  assert.equal(row('saad', 2).glassW, 527.5); // الضلفة + 25
  assert.equal(row('saad', 2).glassH, 840);   // H − 160
  assert.equal(row('saad', 4).sashW, 215);    // (L − 340) / 4
});

t('السعد — مفصلي وباب (جديد)', () => {
  const a = row('saad_casement', 1);
  assert.equal(a.sashW, 1212); // L + 12
  assert.equal(a.sashH, 1012); // H + 12
  assert.equal(a.glassW, null);
  assert.equal(row('saad_casement', 2).sashW, 615); // (L + 30) / 2
  const d = row('saad_door', 1);
  assert.equal(d.sashW, 1212);
  assert.equal(d.sashH, 995);  // H − 5
});

t('PS 4800 — باب وشباك بكودات القطاعات (جديد)', () => {
  assert.equal(row('ps4800_door', 2).sashW, 577.5);   // (W − 45) / 2
  assert.equal(row('ps4800_door', 2).sashH, 974);     // H − 26
  assert.equal(row('ps4800_door', 1).sashW, 1158);    // W − 42
  assert.equal(row('ps4800_window', 1).sashH, 958);   // H − 42
  assert.equal(row('ps4800_window', 2).sashW, 577.5);
  assert.equal(row('ps4800_window', 2).glassW, null);
});

t('فالف كبير وميني (جديد)', () => {
  const a = row('valve_large', 2);
  assert.equal(a.sashW, 611);   // (L + 22) / 2
  assert.equal(a.sashH, 940);   // H − 60
  assert.equal(a.glassW, 513);  // الضلفة − 98
  assert.equal(a.glassH, 842);
  assert.equal(row('valve_large', 4).sashW, 322.5); // (L + 90) / 4
  assert.equal(row('valve_mini', 2).sashW, 600);    // L / 2
  assert.equal(row('valve_mini', 2).sashH, 946);    // H − 54
  assert.equal(row('valve_mini', 4).sashW, 311.3);  // (L + 45) / 4
});

// ===== أرقام مينا القديمة ما اتغيّرتش =====
t('أرقام قديمة زي ما هي', () => {
  const j = byId('jumbo100').tables[2];
  assert.deepEqual([j.sashW.offset, j.sashH.offset, j.glassW.offset, j.glassH.offset], [-7, -84, -295, -228]);
  const p2 = byId('ps_small').tables[2];
  assert.deepEqual([p2.sashW.offset, p2.sashW.div, p2.sashH.offset, p2.glassW.offset], [0, 2, -66, -110]);
  const s4 = byId('saad').tables[4];
  assert.deepEqual([s4.sashW.offset, s4.sashW.div, s4.glassH.offset], [-340, 4, -160]);
  assert.equal(byId('sonata45').tables[1].glassW.offset, -141);
});

// ===== جدول القطع =====
t('جدول قطع التانجو ٢ ضلفة', () => {
  const c = cutListFor('tango60', 2, 1200, 1000);
  assert.equal(c.length, 9);
  assert.deepEqual(c.map((x) => x.lengthMm), [1308, 1108, 1340, 1140, 595, 926, 926, 1111, 490]);
  assert.deepEqual(c.map((x) => x.qty), [2, 2, 2, 2, 4, 4, 2, 2, 2]);
  assert.equal(c[8].heightMm, 821);
  assert.equal(c[8].glass, true);
});

t('جدول قطع الجامبو ٢ ضلفة', () => {
  const c = cutListFor('jumbo100', 2, 1200, 1000);
  assert.deepEqual(c.map((x) => x.lengthMm), [1308, 1108, 1340, 1140, 596.5, 916, 916, 1104, 452.5]);
  assert.equal(c[8].heightMm, 772);
});

t('جدول قطع السوناتا ١ ضلفة', () => {
  const c = cutListFor('sonata45', 1, 1200, 1000);
  assert.deepEqual(c.map((x) => x.lengthMm), [1308, 1108, 1158, 958, 1059]);
  assert.equal(c[4].heightMm, 859);
});

t('العدد مش مذكور بيفضل «—» (مش صفر ولا مخترع)', () => {
  const c = cutListFor('ps4800_door', 2, 1200, 1000);
  assert.equal(c[0].qty, null);
  assert.equal(c[4].qty, 4);
  assert.equal(c[0].lengthMm, 1030); // H + 30
});

// ===== محرك الصيغ =====
t('تقييم الصيغ بأولوية العمليات', () => {
  assert.equal(evalFormula('(L - 220) / 2', { L: 1200 }), 490);
  assert.equal(evalFormula('L + 108', { L: 1200 }), 1308);
  assert.equal(evalFormula('2 * (3 + 4)', {}), 14);
  assert.throws(() => evalFormula('L - Z', { L: 10 }), /متغير مش معروف/);
  assert.throws(() => evalFormula('L + ', { L: 10 }));
});

// ===== المطابخ =====
t('المطابخ — من غير ثوابت مفيش حساب', () => {
  const r = calcKitchen({ unit: 'base', wCm: 80, hCm: 80, dCm: 55 }, {});
  assert.equal(r.ok, false);
  assert.equal(r.missing.length, 5);
  assert.deepEqual(r.missing, ['profileDepthMm', 'frameWidthMm', 'grooveMm', 'doorClearMm', 'panelThicknessMm']);
});

t('المطابخ — بالثوابت المسجلة', () => {
  const C = { profileDepthMm: 60, frameWidthMm: 40, grooveMm: 8, doorClearMm: 2, panelThicknessMm: 18 };
  const r = calcKitchen({ unit: 'base', wCm: 80, hCm: 80, dCm: 55, joint: '45' }, C);
  assert.equal(r.ok, true);
  const o = r.legs[0].out;
  assert.equal(o.vertical.length, 80);
  assert.equal(o.horizontal.length, 80);   // وصلة ٤٥° = العرض كامل
  assert.equal(o.filler.w, 73.6);          // (80 − ٨) + ٢ × ٠٫٨
  assert.equal(o.filler.h, 73.6);
  assert.equal(o.door.w, 71.6);            // 72 − ٢ × ٠٫٢
  const st = calcKitchen({ unit: 'base', wCm: 80, hCm: 80, dCm: 55, joint: 'straight' }, C);
  assert.equal(st.legs[0].out.horizontal.length, 72); // 80 − ٢ × ٤
});

t('المطابخ — ركنة محتاجة الضلع التاني', () => {
  const C = { profileDepthMm: 60, frameWidthMm: 40, grooveMm: 8, doorClearMm: 2, panelThicknessMm: 18 };
  const r = calcKitchen({ unit: 'corner', wCm: 120, hCm: 80, dCm: 55 }, C);
  assert.equal(r.ok, false);
  assert.deepEqual(r.missing, ['w2Cm']);
  const ok = calcKitchen({ unit: 'corner', wCm: 120, hCm: 80, dCm: 55, w2Cm: 90 }, C);
  assert.equal(ok.ok, true);
  assert.equal(ok.legs.length, 2);
  assert.equal(ok.legs[1].out.vertical.length, 80);
});

t('أكواد المطابخ ٣٠ كود من غير مقاسات', () => {
  assert.equal(KITCHEN_CODES.items.length, 30);
  assert(KITCHEN_CODES.items.every((i) => /^(IF\d+|KH\d+)$/.test(i.code)));
  assert(KITCHEN_CODES.items.every((i) => !('widthMm' in i) && !('offset' in i)));
});

// ===== القطاعات الناقصة =====
t('القطاعات الناقصة فاضية ومعلمة', () => {
  assert.equal(MISSING_PROFILES.length, 5);
  const ids = MISSING_PROFILES.map((m) => m.id);
  assert(ids.includes('volcano70') && ids.includes('volcano120') && ids.includes('teknal'));
  assert(MISSING_PROFILES.every((m) => m.status === 'missing'));
  assert(MISSING_PROFILES.every((m) => !byId(m.id)));
  assert.equal(calcRow('volcano70', 2, 1200, 1000), null);
});

t('مصدر الجدول بيتقرا من الجدول نفسه', () => {
  assert.equal(tableSource(byId('tango60'), 2).source, 'official');
  assert.equal(tableSource(byId('tango60'), 3).source, 'workshop');
  assert.equal(tableSource(byId('jumbo100'), 4).source, 'workshop');
});

console.log(`\n${pass} اختبار ناجح`);
