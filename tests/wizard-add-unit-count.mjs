// «+ وحدة» في المعالج: العدد يزيد ١ والسعر يتغير
import assert from 'node:assert/strict';
import { mergeOpeningUnits, syncDesignUnits } from '../designs.js';
import { newRoom, addOpening } from '../rooms.js';
import { DEFAULT_SETTINGS } from '../settings.js';

let pass = 0;
const t = (n, f) => { f(); pass++; console.log('  ✓ ' + n); };
const S = JSON.parse(JSON.stringify(DEFAULT_SETTINGS));

const layoutUnits = Array.from({ length: 8 }, (_, i) => ({ id: `L${i}`, widthCm: 90, heightCm: 85, system: 'kitchen' }));

t('من غير فتحات: العدد زي ما هو', () => {
  assert.equal(mergeOpeningUnits(layoutUnits, []).length, 8);
});

t('فتحة واحدة = وحدة زيادة', () => {
  const room = newRoom({ shape: 'rect', widthCm: 300, depthCm: 220, heightCm: 260 });
  const res = addOpening(room.walls[0], { kind: 'door', widthCm: 100, heightCm: 210 });
  const room2 = { ...room, walls: room.walls.map((w, i) => (i === 0 ? res.wall : w)) };
  const roomUnits = syncDesignUnits({ room: room2, units: [] }, S);
  assert.equal(roomUnits.filter((u) => u.openingId).length, 1, 'الفتحة بقت وحدة');
  const merged = mergeOpeningUnits(layoutUnits, roomUnits);
  assert.equal(merged.length, 9);
});

t('نفس الوحدة ما تتكررش', () => {
  const room = newRoom({ shape: 'rect', widthCm: 300, depthCm: 220, heightCm: 260 });
  const res = addOpening(room.walls[0], { kind: 'door', widthCm: 100, heightCm: 210 });
  const room2 = { ...room, walls: room.walls.map((w, i) => (i === 0 ? res.wall : w)) };
  const roomUnits = syncDesignUnits({ room: room2, units: [] }, S);
  const once = mergeOpeningUnits(layoutUnits, roomUnits);
  const twice = mergeOpeningUnits(once, roomUnits);
  assert.equal(twice.length, once.length);
});

console.log(`\n✓ ${pass} اختبار ناجح (وحدة إضافية في المعالج)`);
