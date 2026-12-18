// «+ وحدة» في المعالج: الأوضة لازم تكون موجودة وقت الضغط، مش وقت الرسم بس
import assert from 'node:assert/strict';
import { ensureDesignRoom } from '../designs.js';
import { newRoom, addOpening } from '../rooms.js';

let pass = 0;
const t = (n, f) => { f(); pass++; console.log('  ✓ ' + n); };

t('تصميم من غير أوضة = أوضة بمقاسات الستايل وفيها حيطان', () => {
  const r = ensureDesignRoom({ kitchen: {} }, { lengthCm: 320, secondCm: 200 }, 'أوضة');
  assert.ok(r.room && Array.isArray(r.room.walls) && r.room.walls.length >= 4);
  assert.equal(r.design.room, r.room, 'الأوضة اتكتبت على التصميم');
  assert.equal(r.room.name, 'أوضة');
});

t('أوضة فاضية (من غير فتحات) بتتبني من جديد — عشان الضغط يلاقي حيطة', () => {
  const empty = newRoom({ shape: 'rect', widthCm: 300, depthCm: 220, heightCm: 260 });
  const r = ensureDesignRoom({ room: empty }, { lengthCm: 300 }, '');
  assert.ok(r.room.walls.length >= 4);
});

t('أوضة فيها فتحة ما تتلمسش (المقاسات اللي المستخدم حطها تفضل)', () => {
  const room = newRoom({ shape: 'rect', widthCm: 500, depthCm: 260, heightCm: 260 });
  const res = addOpening(room.walls[0], { kind: 'door', widthCm: 100, heightCm: 210 });
  const used = { ...room, walls: room.walls.map((w, i) => (i === 0 ? res.wall : w)) };
  const r = ensureDesignRoom({ room: used }, { lengthCm: 300 }, '');
  assert.equal(r.room, used, 'نفس الأوضة بالحرف');
  assert.equal(r.room.walls.length, used.walls.length);
});

t('أوضة فيها وحدة محطوطة ما تتلمسش', () => {
  const room = newRoom({ shape: 'rect', widthCm: 400, depthCm: 220, heightCm: 260 });
  const placed = { ...room, walls: room.walls.map((w, i) => (i === 0 ? { ...w, placed: [{ id: 'p1', widthCm: 90 }] } : w)) };
  const r = ensureDesignRoom({ room: placed }, { lengthCm: 300 }, '');
  assert.equal(r.room, placed);
});

t('تصميم null ما يكسرش', () => {
  const r = ensureDesignRoom(null, {}, '');
  assert.ok(r.room.walls.length >= 4);
  assert.ok(r.design.room === r.room);
});

console.log(`\n✓ ${pass} اختبار ناجح (أوضة المعالج قبل «+ وحدة»)`);
