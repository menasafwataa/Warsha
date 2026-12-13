// الشكل غير المستطيل لازم يتحاسب بمساحته وطوله المفرود، مش بالمستطيل.
import { shapeOf, isShaped, archLengthMm, adjustPiecesForShape, shapeAreaCm2, glassScaleOf } from '../shapeadjust.js';

let pass = 0, fail = 0;
const eq = (name, a, b, tol = 0.01) => {
  const ok = Math.abs(Number(a) - Number(b)) <= tol;
  ok ? pass++ : fail++;
  if (!ok) console.log('FAIL', name, 'got', a, 'want', b);
};

// مستطيل عادي: مفيش أي تغيير
eq('rect not shaped', isShaped({ shape: { type: 'rect' } }), 0);
eq('no shape not shaped', isShaped({}), 0);
eq('rect area', shapeAreaCm2({ widthCm: 100, heightCm: 200 }), 20000);
eq('rect glass scale', glassScaleOf({ widthCm: 100, heightCm: 200 }), 1);

// قوس: عرض 100، ارتفاع 200، rise 50
// r = (100²/4 + 50²)/(2×50) = (2500+2500)/100 = 50 سم → θ = 2·asin(100/(2·50)) = 2·asin(1) = π
// طول القوس = 50×π = 157.08 سم = 1570.8 مم
const arch = { widthCm: 100, heightCm: 200, shape: { type: 'arch', rise: 50 } };
eq('arch shaped', isShaped(arch), 1);
eq('arch length mm', archLengthMm(100, 50), 1570.8, 0.2);
eq('arch area', shapeAreaCm2(arch), 100 * 150 + Math.PI * 50 * 50 / 2, 0.5);
const adj = adjustPiecesForShape([
  { role: 'frame', lengthMm: 1000, count: 1 },
  { role: 'sashV', lengthMm: 1900, count: 2 }
], arch);
eq('arch head = arc length', adj.pieces[0].lengthMm, 1570.8, 0.2);
eq('arch vertical shortened', adj.pieces[1].lengthMm, 1400);
eq('arch notes', adj.notes.length > 0, 1);
eq('arch glass scale < 1', glassScaleOf(arch) < 1, 1);

// دائري: مساحة القطع الناقص
const round = { widthCm: 100, heightCm: 100, shape: { type: 'round' } };
eq('round area', shapeAreaCm2(round), Math.PI * 50 * 50, 0.5);
eq('round glass scale', glassScaleOf(round), Math.PI / 4, 0.01);

// شكل حر: مربع كامل النقاط = 100% مساحة
const poly = { widthCm: 100, heightCm: 100, shape: { type: 'poly', points: [{ x: 0, y: 0 }, { x: 100, y: 0 }, { x: 100, y: 100 }, { x: 0, y: 100 }] } };
eq('poly full square', glassScaleOf(poly), 1);

// القوس المستدير (نصف دايرة): rise = W/2 → القوس = نصف دايرة
eq('semicircle arc', archLengthMm(100, 50), 1570.8, 0.2);

console.log(`\n${pass} passed, ${fail} failed`);
if (fail) process.exit(1);
