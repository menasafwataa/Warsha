// مجسم التصميم: أوضة كاملة (أرضية وحيطان) والوحدات قاعدة عليها بمقاسها الحقيقي.
import { buildRoomScene, designYaw, buildBoxes, colorOf } from '../scene3d.js';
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

console.log(`${pass} نجح${fails.length ? `\n✗ ${fails.length} فشل\n  - ` + fails.join('\n  - ') : ''}`);
if (fails.length) process.exit(1);
