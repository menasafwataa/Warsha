// تقسيم الألواح: أقل هالك، مفيش تراكب، وكل قطعة موجودة، والهالك بالسنتيمتر المربع.
import { nestSheets } from '../sheets.js';

let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log('✗ ' + m); } };

const sheet = { wMm: 2440, hMm: 1220, kerfMm: 4, grain: 'none' };
const pieces = [
  { wMm: 600, hMm: 720, label: 'جنب' }, { wMm: 600, hMm: 720, label: 'جنب' },
  { wMm: 560, hMm: 300, label: 'رف' }, { wMm: 560, hMm: 300, label: 'رف' },
  { wMm: 600, hMm: 360, label: 'درفة' }, { wMm: 600, hMm: 360, label: 'درفة' }
];
const res = nestSheets(pieces, sheet);
ok(res.sheetCount >= 1, 'فيه لوح واحد على الأقل');
ok(res.wastePct >= 0 && res.wastePct < 100, 'الهالك نسبة معقولة');

const placed = res.sheets.flatMap((s) => s.pieces || []);
ok(placed.length === pieces.length, 'كل القطع اترصّت (مفيش قطعة ضايعة)');
ok(placed.every((p) => p.x >= 0 && p.y >= 0 && p.x + p.wMm <= sheet.wMm + 0.5 && p.y + p.hMm <= sheet.hMm + 0.5),
  'مفيش قطعة طالعة بره اللوح');

// مفيش تراكب بين قطع نفس اللوح
let overlap = false;
for (const s of res.sheets) {
  const ps = s.pieces || [];
  for (let i = 0; i < ps.length; i++) for (let j = i + 1; j < ps.length; j++) {
    const a = ps[i], b = ps[j];
    const sep = a.x + a.wMm <= b.x + 0.01 || b.x + b.wMm <= a.x + 0.01
      || a.y + a.hMm <= b.y + 0.01 || b.y + b.hMm <= a.y + 0.01;
    if (!sep) overlap = true;
  }
}
ok(!overlap, 'مفيش قطع متراكبة على نفس اللوح');

// مساحة الهالك = مساحة الألواح − مساحة القطع
const wasteMm2 = res.sheetAreaMm2 - res.usedAreaMm2;
ok(wasteMm2 >= 0, 'الهالك مساحته موجبة');
ok(Math.round(wasteMm2 / 100) === Math.round((sheet.wMm * sheet.hMm * res.sheetCount - pieces.reduce((a, p) => a + p.wMm * p.hMm, 0)) / 100),
  'الهالك بالسنتيمتر المربع = مساحة الألواح − مساحة القطع');

// اتجاه العرق بيمنع القلب: قطعة طويلة بتمشي على طول اللوح بس
const grain = nestSheets([{ wMm: 500, hMm: 1200, label: 'شريحة' }], { ...sheet, grain: 'h' });
ok(grain.sheets.every((s) => (s.pieces || []).every((p) => p.hMm === 1200)), 'اتجاه العرق بيمنع تدوير القطعة');

// قطعة أكبر من اللوح = خطأ واضح مش لوح فاضي
let threw = false;
try { nestSheets([{ wMm: 3000, hMm: 500, label: 'كبيرة' }], sheet); } catch (e) { threw = /أكبر من اللوح/.test(e.message); }
ok(threw, 'قطعة أكبر من اللوح بتطلع خطأ مفهوم');

console.log(fail ? `✗ ${fail} فشل من ${pass + fail}` : `✓ ${pass} اختبار ناجح`);
process.exit(fail ? 1 : 0);
