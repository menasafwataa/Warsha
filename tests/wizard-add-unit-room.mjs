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


// ===== الحيطة الافتراضية والأوضة اللي وحدة 3D بتبعت نسختها =====
import { longestWall } from '../designs.js';
t('أوضة المعالج الافتراضية بتستقبل فتحة ١٢٠ سم على أطول حيطة', () => {
  const r = ensureDesignRoom({}, { lengthCm: 80, secondCm: 60 }, '');
  const w = longestWall(r.room);
  assert.ok(w, 'فيه حيطة');
  const res = addOpening(w, { kind: 'door', widthCm: 120, heightCm: 210 });
  assert.ok(res.ok, res.error);
});
t('أطول حيطة بتتختار من الأوضة نفسها', () => {
  const room = newRoom({ shape: 'rect', widthCm: 400, depthCm: 200, heightCm: 260 });
  const w = longestWall(room);
  assert.equal(Math.round(Math.hypot(w.bx - w.ax, w.by - w.ay)), 400);
});

console.log(`\n✓ ${pass} اختبار ناجح (أوضة المعالج قبل «+ وحدة»)`);

import { widestRunCm } from '../designs.js';
t('عرض الأوضة = أوسع حيطة في الـlayout', () => {
  assert.equal(widestRunCm([{ wallIndex: 0, widthCm: 90 }, { wallIndex: 0, widthCm: 90 }, { wallIndex: 1, widthCm: 120 }]), 180);
  assert.equal(widestRunCm([]), 0);
});
t('الأوضة اللي بتتعمل بمقاس الـlayout بتستقبل الوحدات', () => {
  const need = widestRunCm([{ wallIndex: 0, widthCm: 120 }, { wallIndex: 0, widthCm: 120 }, { wallIndex: 0, widthCm: 120 }]);
  const r = ensureDesignRoom({}, { lengthCm: 300, secondCm: 220 }, '');
  assert.ok(widestRunCm([{ wallIndex: 0, widthCm: 0 }]) === 0);
  const room = ensureDesignRoom({}, { lengthCm: Math.max(300, need), secondCm: 220 }, '').room;
  const w = longestWall(room);
  assert.ok(Math.round(Math.hypot(w.bx - w.ax, w.by - w.ay)) >= need);
});
