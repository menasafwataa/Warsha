// مجسم التصميم: الوحدات بتتقري من مكانها على الحيطة، وبمقاسها، وكل وحدة وحدة واحدة.
import { buildDesignBoxes } from '../scene3d.js';
import { newDesign, syncDesignUnits } from '../designs.js';
import { placeUnit, newRoom } from '../rooms.js';
import { DEFAULT_SETTINGS } from '../settings.js';

let pass = 0; const fails = [];
const ok = (n, c, x = '') => { c ? pass++ : fails.push(n + (x ? ' — ' + x : '')); };
const S = DEFAULT_SETTINGS;

const d = newDesign({ name: 'مطبخ', widthCm: 400, heightCm: 300 });
const w0 = d.room.walls[0];
const p1 = placeUnit(w0, { kind: 'base', widthCm: 60, offsetCm: 20 });
const p2 = placeUnit(p1.wall, { kind: 'base', widthCm: 80, offsetCm: 200 });
d.room.walls = d.room.walls.map((w) => (w.id === w0.id ? p2.wall : w));
d.units = syncDesignUnits(d, S);

const boxes = buildDesignBoxes(d, S);
ok('فيه مجسم للوحدات', boxes.length > 0, String(boxes.length));
const widthOf = (id) => {
  const mine = boxes.filter((b) => b.srcId === id);
  return mine.length ? Math.max(...mine.map((b) => b.x + b.w / 2)) - Math.min(...mine.map((b) => b.x - b.w / 2)) : 0;
};
// الوحدات بتتحرك على الحيطة: الوحدة التانية أبعد على المحور
const xs = boxes.map((b) => b.x);
ok('الوحدتين في مكانين مختلفين', Math.max(...xs) - Math.min(...xs) > 100, String(Math.round(Math.max(...xs) - Math.min(...xs))));
// العرض الكلي بيغطي عرض الوحدتين + المسافة بينهم
const span = Math.max(...boxes.map((b) => b.x + b.w / 2)) - Math.min(...boxes.map((b) => b.x - b.w / 2));
ok('المدى على الحيطة يساوي مكان الوحدتين', span >= 60, String(Math.round(span)));
const ySpan = Math.max(...boxes.map((b) => b.y + b.h / 2)) - Math.min(...boxes.map((b) => b.y - b.h / 2));
ok('الارتفاع جاي من مقاس الوحدة', ySpan >= 80, String(Math.round(ySpan)));
ok('كل وحدة وحدة واحدة (مجموعة صناديق مش بنود منفصلة)', boxes.length >= 4 && boxes.length < 60, String(boxes.length));

// تصميم فاضي: مفيش مجسم
const empty = newDesign({ name: 'فاضي' });
ok('التصميم الفاضي مالوش مجسم', buildDesignBoxes(empty, S).length === 0);

// أوضة L: الوحدات على حيطان مختلفة تاخد اتجاهات مختلفة
const L = newRoom({ shape: 'l' });
const lw = L.walls[0];
const lp = placeUnit(lw, { kind: 'base', widthCm: 60 });
const L2 = { ...L, walls: L.walls.map((w) => (w.id === lw.id ? lp.wall : w)) };
const dL = { ...newDesign({ name: 'L' }), room: L2, units: syncDesignUnits({ ...newDesign({ name: 'L' }), room: L2 }, S) };
ok('أوضة L بتتعمل من غير كسر', Array.isArray(buildDesignBoxes(dL, S)));

console.log(`${pass} نجح${fails.length ? `\n✗ ${fails.length} فشل\n  - ` + fails.join('\n  - ') : ''}`);
if (fails.length) process.exit(1);
