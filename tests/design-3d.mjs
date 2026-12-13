import assert from 'node:assert/strict';
// مجسم التصميم: أوضة كاملة (أرضية وحيطان) والوحدات قاعدة عليها بمقاسها الحقيقي.
import { buildRoomScene, designYaw, buildBoxes, colorOf, leafWidthsOf, glassThicknessCm } from '../scene3d.js';
import { newDesign, syncDesignUnits, orderDraftFromDesign, kitchenItemsExtras } from '../designs.js';
import { placeUnit, newRoom, UNIT_LIBRARY } from '../rooms.js';
import { DEFAULT_SETTINGS } from '../settings.js';
import * as matMod from '../matreport.js';

let pass = 0; const fails = [];
const ok = (n, c, x = '') => { c ? pass++ : fails.push(n + (x ? ' — ' + x : '')); };
const t2 = (n, fn) => { try { fn(); pass++; } catch (e) { fails.push(n + ' — ' + e.message); } };
const S = DEFAULT_SETTINGS;

const d = newDesign({ name: 'مطبخ', widthCm: 400, heightCm: 300 });
const w0 = d.room.walls[0];
const p1 = placeUnit(w0, { kind: 'base', widthCm: 60, offsetCm: 20 });
const p2 = placeUnit(p1.wall, { kind: 'base', widthCm: 80, offsetCm: 200 });
d.room.walls = d.room.walls.map((w) => (w.id === w0.id ? p2.wall : w));
d.units = syncDesignUnits(d, S);

const boxes = buildRoomScene(d, S);
ok('فيه مجسم للتصميم', boxes.length > 0, String(boxes.length));

// الأوضة نفسها: أرضية وحيطان
const floor = boxes.filter((b) => b.kind === 'floor');
const walls = boxes.filter((b) => b.kind === 'wall');
ok('فيه أرضية', floor.length > 0, String(floor.length));
ok('كل حيطة موجودة في المجسم', walls.length === d.room.walls.length, `${walls.length}/${d.room.walls.length}`);
ok('الحيطان أطول من الوحدات', Math.max(...walls.map((b) => b.h)) > 200);

// الوحدات: جسم واحد لكل وحدة بمقاسها الحقيقي
const bodies = boxes.filter((b) => b.kind === 'body');
ok('لكل وحدة جسم واحد', bodies.length === d.units.filter((u) => Number(u.widthCm) > 0).length, String(bodies.length));
ok('عرض الجسم = عرض الوحدة', bodies.some((b) => Math.round(b.w) === 58) && bodies.some((b) => Math.round(b.w) === 78),
  bodies.map((b) => Math.round(b.w)).join(','));
ok('عمق الجسم = عمق المكان على الحيطة', bodies.every((b) => b.d >= 40 && b.d <= 60), bodies.map((b) => Math.round(b.d)).join(','));

// الوحدة قاعدة على الأرضية: أدنى نقطة في المجسم كله = أدنى نقطة في جسم الوحدة
const lowest = Math.min(...bodies.map((b) => b.y - b.h / 2));
ok('الوحدة قاعدة على الأرضية', Math.abs(lowest) < 1.5, String(lowest));

// الوحدتين في مكانين مختلفين على الحيطة
const bx = bodies.map((b) => b.x + b.z);
ok('الوحدتين في مكانين مختلفين', Math.max(...bx) - Math.min(...bx) > 100, String(Math.round(Math.max(...bx) - Math.min(...bx))));

// ظل تحت الوحدة
ok('فيه ظل على الأرضية تحت كل وحدة', boxes.filter((b) => b.kind === 'shadow').length === bodies.length);

// الكاميرا: بتقف قصاد الوحدات، مش جوه الحيطة
const yaw = designYaw(d);
ok('الكاميرا ليها اتجاه محسوب', Number.isFinite(yaw) && Math.abs(yaw) > 0.01, String(yaw.toFixed(3)));
ok('الكاميرا ثابتة على نفس التصميم', Math.abs(designYaw(d) - yaw) < 1e-9);

// تصميم فاضي: مفيش مجسم
const empty = newDesign({ name: 'فاضي' });
ok('التصميم الفاضي مالوش وحدات في المجسم', buildRoomScene(empty, S).filter((b) => b.kind === 'body').length === 0);
ok('التصميم الفاضي مالوش كاميرا', designYaw(empty) === 0);

// أوضة L: الوحدات على حيطان مختلفة تتعامل من غير كسر
const L = newRoom({ shape: 'l' });
const lw = L.walls[0];
const lp = placeUnit(lw, { kind: 'base', widthCm: 60 });
const L2 = { ...L, walls: L.walls.map((w) => (w.id === lw.id ? lp.wall : w)) };
const dL = { ...newDesign({ name: 'L' }), room: L2, units: syncDesignUnits({ ...newDesign({ name: 'L' }), room: L2 }, S) };
ok('أوضة L بتتعمل من غير كسر', Array.isArray(buildRoomScene(dL, S)) && buildRoomScene(dL, S).length > 0);

// وش الوحدة: الدرفة بلون التشطيب من الكتالوج، مش زجاج
const kitchen = { id: 'u1', system: 'kitchen', widthCm: 60, heightCm: 85, leaves: 2, color: 'خشبي', profileSystem: '' };
const kb = buildBoxes(kitchen, S);
ok('وحدة المطبخ ليها درفة بلون التشطيب (مش زجاج)', kb.filter((b) => b.glass).length === 0);
const woodHex = colorOf('خشبي', S);
ok('اللون من الكتالوج مش مخترع', /^#[0-9a-f]{6}$/i.test(woodHex), woodHex);
ok('الدرفة لونها نفس لون الكتالوج', kb.some((b) => String(b.color).toLowerCase() === woodHex.toLowerCase()));
ok('لو الوحدة زجاج بيفضل زجاج', buildBoxes({ ...kitchen, glass: true }, S).some((b) => b.glass));

// اللون بيمشي من الرسم للـ3D
const withColor = { ...d, room: { ...d.room, walls: d.room.walls.map((w) => ({ ...w, placed: (w.placed || []).map((p) => ({ ...p, color: 'أسود' })) })) } };
withColor.units = syncDesignUnits(withColor, S);
ok('لون الوحدة في الرسم بيوصل للـ3D', (() => {
  const hex = colorOf('أسود', S);
  return buildRoomScene(withColor, S).some((b) => String(b.color).toLowerCase() === hex.toLowerCase());
})());

// تفاصيل الوحدة: عدد الدرف وتقسيمتها، الفتح والمفصلة، سماكة الزجاج
t2('تقسيمة الدرف بالتساوي لو مش متسجلة', () => {
  const w = leafWidthsOf({}, 2, 58);
  assert.equal(w.length, 2);
  assert.ok(Math.abs(w[0] - 29) < 0.001 && Math.abs(w[1] - 29) < 0.001, w.join(','));
});
t2('تقسيمة الدرف من التصميم', () => {
  const w = leafWidthsOf({ leafWidthsCm: [40, 20] }, 2, 60);
  assert.ok(Math.abs(w[0] - 40) < 0.001 && Math.abs(w[1] - 20) < 0.001, w.join(','));
});
t2('سماكة الزجاج من نوع الزجاج', () => {
  assert.equal(glassThicknessCm('سنجل 6'), 0.6);
  assert.equal(glassThicknessCm('دوبل 8'), 0.8);
  assert.equal(glassThicknessCm(''), 0.6);
});
t2('الزجاج في الـ3D بياخد سماكته', () => {
  const thin = buildBoxes({ system: 'sliding', widthCm: 120, heightCm: 140, leaves: 2, glass: 'سنجل 4' }, S).filter((b) => b.glass);
  const thick = buildBoxes({ system: 'sliding', widthCm: 120, heightCm: 140, leaves: 2, glass: 'دوبل 10' }, S).filter((b) => b.glass);
  assert.ok(thin.length && thick.length);
  assert.ok(thick[0].d > thin[0].d, `${thin[0].d} → ${thick[0].d}`);
});
t2('عدد الدرف بيغيّر عدد الأوش', () => {
  const two = buildBoxes({ system: 'kitchen', widthCm: 120, heightCm: 85, leaves: 2, color: 'أبيض' }, S);
  const three = buildBoxes({ system: 'kitchen', widthCm: 120, heightCm: 85, leaves: 3, color: 'أبيض' }, S);
  assert.ok(three.length > two.length, `${two.length} → ${three.length}`);
});
t2('اتجاه الفتح بيغيّر مكان المقبض', () => {
  const right = buildBoxes({ system: 'sliding', widthCm: 120, heightCm: 140, leaves: 2, openDir: 'right', hinge: 'right' }, S).find((b) => b.w === 2.6);
  const left = buildBoxes({ system: 'sliding', widthCm: 120, heightCm: 140, leaves: 2, openDir: 'left', hinge: 'left' }, S).find((b) => b.w === 2.6);
  assert.ok(right && left);
  assert.ok(Math.sign(right.x) !== Math.sign(left.x), `${right.x} / ${left.x}`);
});

t2('تفاصيل الوحدة بتوصل لأمر الشغل من غير مراجعة', () => {
  const dd = newDesign({ name: 'مطبخ' });
  const w0 = dd.room.walls[0];
  const pl = placeUnit(w0, { kind: 'base', widthCm: 90 });
  const wall = { ...pl.wall, placed: [{ ...pl.placed, leaves: 3, openDir: 'left', hinge: 'left', glass: 'دوبل 6' }] };
  dd.room.walls = dd.room.walls.map((w) => (w.id === w0.id ? wall : w));
  dd.units = syncDesignUnits(dd, S);
  const draft = orderDraftFromDesign(dd);
  const u = draft.units[0];
  assert.equal(u.leaves, 3);
  assert.equal(u.openDir, 'left');
  assert.equal(u.hinge, 'left');
  assert.equal(u.glass, 'دوبل 6');
});

// عناصر المطبخ كخامات
t2('عناصر المطبخ في المكتبة', () => {
  const keys = UNIT_LIBRARY.map((k) => k.key);
  for (const k of ['sink', 'stove', 'oven', 'marble']) assert.ok(keys.includes(k), k);
});
t2('عنصر المطبخ بيتحط على الحيطة بمقاسه', () => {
  const dd = newDesign({ name: 'مطبخ' });
  const w0 = dd.room.walls[0];
  const pl = placeUnit(w0, { kind: 'sink' });
  assert.ok(pl.ok);
  assert.equal(pl.placed.item, 'sink');
  assert.equal(pl.placed.widthCm, 80);
});
t2('العنصر بيظهر في الـ3D بشكل مختلف عن الوحدة', () => {
  const sink = buildBoxes({ system: 'kitchen', item: 'sink', widthCm: 80, heightCm: 85, leaves: 0 }, S);
  const plain = buildBoxes({ system: 'kitchen', widthCm: 80, heightCm: 85, leaves: 2 }, S);
  assert.ok(sink.length > 0);
  assert.ok(!sink.some((b) => b.glass));
  assert.ok(sink.length !== plain.length || sink.some((b) => b.color === '#9aa3a8'));
});
t2('سعر العنصر من الكتالوج بيدخل الحساب', () => {
  const dd = newDesign({ name: 'مطبخ' });
  const w0 = dd.room.walls[0];
  const pl = placeUnit(w0, { kind: 'sink' });
  dd.room.walls = dd.room.walls.map((w) => (w.id === w0.id ? pl.wall : w));
  dd.units = syncDesignUnits(dd, S);
  const withPrice = { ...S, accessories: { ...(S.accessories || {}), sink: { name: 'حوض', unit: 'قطعة', price: 2500 } } };
  const extras = kitchenItemsExtras(dd, withPrice);
  assert.equal(extras.length, 1);
  assert.equal(extras[0].amount, 2500);
  assert.equal(extras[0].qty, 1);
});
t2('العنصر من غير سعر مايدخلش بحساب', () => {
  const dd = newDesign({ name: 'مطبخ' });
  const w0 = dd.room.walls[0];
  const pl = placeUnit(w0, { kind: 'marble' });
  dd.room.walls = dd.room.walls.map((w) => (w.id === w0.id ? pl.wall : w));
  dd.units = syncDesignUnits(dd, S);
  assert.equal(kitchenItemsExtras(dd, { ...S, accessories: {} }).length, 0);
});

// عدد الحوايز: قايم فاصل في الـ3D، وقطعة زيادة في التقطيع
t2('الحوايز بتزود قايم فاصل في الـ3D', () => {
  const one = buildBoxes({ system: 'sliding', widthCm: 150, heightCm: 140, leaves: 2, sashes: 1 }, S);
  const two = buildBoxes({ system: 'sliding', widthCm: 150, heightCm: 140, leaves: 2, sashes: 2 }, S);
  assert.ok(two.length > one.length, `${one.length} → ${two.length}`);
});
t2('عدد الحوايز بيوصل لأمر الشغل', () => {
  const dd = newDesign({ name: 'شباك' });
  const w0 = dd.room.walls[0];
  const pl = placeUnit(w0, { kind: 'base', widthCm: 150 });
  const wall = { ...pl.wall, placed: [{ ...pl.placed, sashes: 2, glass: 'سنجل 6' }] };
  dd.room.walls = dd.room.walls.map((w) => (w.id === w0.id ? wall : w));
  dd.units = syncDesignUnits(dd, S);
  assert.equal(dd.units[0].sashes, 2);
  const draft = orderDraftFromDesign(dd);
  assert.equal(draft.units[0].sashes, 2);
});
t2('الحوايز بتزود قطعة في التقطيع', () => {
  const base = { material: 'aluminium', customer: { name: '' }, pricePerM2: 5500, priceByType: {}, extras: [] };
  const u1 = { id: 'a', system: 'sliding', widthCm: 150, heightCm: 140, count: 1, leaves: 2, profileSystem: 'mac_jumbo100', sashes: 1 };
  const u2 = { ...u1, id: 'b', sashes: 2 };
  const rep1 = matMod.materialsReport({ ...base, units: [u1] }, S);
  const rep2 = matMod.materialsReport({ ...base, units: [u2] }, S);
  const bars1 = (rep1.groups || []).reduce((a, g) => a + g.bars, 0);
  const bars2 = (rep2.groups || []).reduce((a, g) => a + g.bars, 0);
  assert.ok(bars2 >= bars1, `${bars1} → ${bars2}`);
  const cutOf = (rep) => (rep.units || []).flatMap((u) => (u.groups || []).flatMap((g) => g.pieces || [])).length;
  const cut1 = cutOf(rep1);
  const cut2 = cutOf(rep2);
  assert.ok(cut2 > cut1, `قطع ${cut1} → ${cut2}`);
});

console.log(`${pass} نجح${fails.length ? `\n✗ ${fails.length} فشل\n  - ` + fails.join('\n  - ') : ''}`);
if (fails.length) process.exit(1);
