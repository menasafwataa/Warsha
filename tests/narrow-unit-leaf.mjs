// الوحدة الضيقة بدرفة واحدة — وال resync ما يرجّعهاش لدرفتين
import assert from 'node:assert/strict';
import { syncDesignUnits } from '../designs.js';
import { newRoom, placeUnit } from '../rooms.js';
import { layoutKitchen } from '../kitchenlayout.js';
import { DEFAULT_SETTINGS } from '../settings.js';

let pass = 0;
const t = (n, f) => { f(); pass++; console.log('  ✓ ' + n); };
const S = JSON.parse(JSON.stringify(DEFAULT_SETTINGS));

const build = (lengthCm) => {
  const room = newRoom({ shape: 'rect', widthCm: lengthCm, depthCm: 220, heightCm: 260, name: 'x' });
  const layout = layoutKitchen({ shape: 'line', lengthCm, secondCm: 220, thirdCm: 220, baseHCm: 85, wallHCm: 70, marbleHCm: 4 });
  let wall = room.walls[0];
  for (const lu of layout.units) {
    const res = placeUnit(wall, { kind: lu.tier === 'wall' ? 'wall' : 'base', widthCm: lu.widthCm, heightCm: lu.heightCm, depthCm: lu.depthCm || 60 });
    if (res && res.ok) wall = res.wall;
  }
  room.walls = room.walls.map((w, i) => (i === 0 ? wall : w));
  return syncDesignUnits({ room, units: [] }, S);
};

t('٣٠٠ سم: كل وحدة أقل من ٤٥ سم ليها درفة واحدة', () => {
  const units = build(300);
  assert.ok(units.length >= 6, `وحدات ${units.length}`);
  for (const u of units) {
    if (Number(u.widthCm) < 45) assert.equal(u.leaves, 1, `عرض ${u.widthCm} ليه ${u.leaves} درفة`);
  }
});

t('وحدة ٩٠ سم بتفضل بدرفتين', () => {
  const units = build(300);
  const wide = units.find((u) => Number(u.widthCm) >= 45);
  assert.ok(wide, 'فيه وحدة واسعة');
  assert.equal(wide.leaves, 2);
});

t('مفيش وحدة درفتها أقل من ٢٠ سم', () => {
  const units = build(300);
  for (const u of units) {
    const per = Number(u.widthCm) / Math.max(1, Number(u.leaves) || 1);
    assert.ok(per >= 20 || u.leaves === 1, `وحدة ${u.widthCm}/${u.leaves} = ${per}`);
  }
});

console.log(`\n✓ ${pass} اختبار ناجح (درفات الوحدة الضيقة)`);
