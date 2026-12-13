// صورة التصميم للورق: المسقط بيتحسب صح، والوحدات في مكانها، والمقاسات بالطول الحقيقي.
import assert from 'node:assert/strict';
import { planLayout } from '../design-print.js';
import { newDesign, syncDesignUnits } from '../designs.js';
import { placeUnit } from '../rooms.js';
import { DEFAULT_SETTINGS } from '../settings.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('  ✓', name); };
const S = DEFAULT_SETTINGS;

const d = newDesign({ name: 'مطبخ', widthCm: 400, heightCm: 300 });
const w0 = d.room.walls[0];
const p = placeUnit(w0, { kind: 'base', widthCm: 60, offsetCm: 20 });
d.room.walls = d.room.walls.map((w) => (w.id === w0.id ? p.wall : w));
d.units = syncDesignUnits(d, S);

const L = planLayout(d, { width: 900, height: 640 });
t('المسقط اتحسب', () => assert.equal(L.ok, true));
t('كل حيطة ليها خط', () => assert.equal(L.walls.length, d.room.walls.length));
t('طول الحيطة بالمقاس الحقيقي', () => assert.ok(L.walls.some((w) => w.lenCm === 400) && L.walls.some((w) => w.lenCm === 300), L.walls.map((w) => w.lenCm).join(',')));
t('الوحدة اترسمت بمقاسها', () => assert.equal(L.units.length, 1));
t('عرض الوحدة ٦٠', () => assert.equal(L.units[0].widthCm, 60));
t('الوحدة جوه الكادر', () => {
  for (const pt of L.units[0].pts) {
    assert.ok(pt.x >= 0 && pt.x <= 900 && pt.y >= 0 && pt.y <= 640, `${pt.x},${pt.y}`);
  }
});
t('كل حيطة ليها مقاس مكتوب', () => assert.equal(L.labels.length, d.room.walls.length));
t('المقاسات كلها أرقام', () => assert.ok(L.labels.every((x) => /^\d+$/.test(x.text))));

// أوضة L: ٦ حيطان
const L2 = planLayout({ room: { walls: [
  { ax: 0, ay: 0, bx: 400, by: 0 }, { ax: 400, ay: 0, bx: 400, by: 200 },
  { ax: 400, ay: 200, bx: 200, by: 200 }, { ax: 200, ay: 200, bx: 200, by: 400 },
  { ax: 200, ay: 400, bx: 0, by: 400 }, { ax: 0, ay: 400, bx: 0, by: 0 }
] } }, { width: 800, height: 800 });
t('أوضة L بتترسم كاملة', () => assert.equal(L2.walls.length, 6));

// تصميم من غير حيطان
t('من غير حيطان مفيش مسقط', () => assert.equal(planLayout({ room: { walls: [] } }).ok, false));

console.log(`${pass} اختبار ناجح (صورة التصميم للورق)`);
