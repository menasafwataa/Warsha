// مكتبة الوحدات: وضع على الحيطة، تعديل المقاس، والحذف — بحدود الحيطة ومن غير زحم.
import { newRoom, wallLengthCm, placeUnit, resizePlaced, removePlaced, allPlaced, UNIT_LIBRARY, nearestWall, movePlacedToWall } from '../rooms.js';

let pass = 0; const fails = [];
const ok = (n, c, x = '') => { c ? pass++ : fails.push(n + (x ? ' — ' + x : '')); };

const room = newRoom({ shape: 'rect', widthCm: 400, heightCm: 300 });
let wall = room.walls[0];
ok('المكتبة فيها ١٠ أنواع (٦ وحدات + ٤ عناصر مطبخ)', UNIT_LIBRARY.length === 10, String(UNIT_LIBRARY.length));
ok('عناصر المطبخ في المكتبة', ['sink', 'stove', 'oven', 'marble'].every((k) => UNIT_LIBRARY.some((x) => x.key === k)));

const a = placeUnit(wall, { kind: 'base' });
ok('وحدة أرضي اتضعت', a.ok && a.wall.placed.length === 1, a.error || '');
wall = a.wall;
const b = placeUnit(wall, { kind: 'base', widthCm: 80 });
ok('التانية بتلزق جنبها مش فوقها', b.ok && b.placed.offsetCm === 60, JSON.stringify(b.placed && b.placed.offsetCm));
wall = b.wall;
ok('مجموع العروض ١٤٠', wall.placed.reduce((s, p) => s + p.widthCm, 0) === 140, String(wall.placed.reduce((s, p) => s + p.widthCm, 0)));

const tooWide = placeUnit(wall, { kind: 'island', widthCm: 500 });
ok('وحدة أوسع من الحيطة بتترفض', !tooWide.ok && /أكبر من الحيطة/.test(tooWide.error), tooWide.error);
const clash = placeUnit(wall, { kind: 'base', widthCm: 50, offsetCm: 30 });
ok('وحدة فوق وحدة بتترفض', !clash.ok && /واقفة في المكان/.test(clash.error), clash.error);

const resized = resizePlaced(wall, wall.placed[0].id, { widthCm: 40 });
ok('تصغير العرض مقبول', resized.ok, resized.error || '');
const clamped = resizePlaced(resized.wall, resized.wall.placed[0].id, { offsetCm: 380, widthCm: 100 });
ok('التعديل اللي بيخرج عن الحيطة بيتحدد بآخرها', clamped.ok && clamped.wall.placed.find((p) => p.id === resized.wall.placed[0].id).offsetCm === 300,
  JSON.stringify(clamped.ok ? clamped.wall.placed.find((p) => p.id === resized.wall.placed[0].id).offsetCm : clamped.error));

const removed = removePlaced(resized.wall, resized.wall.placed[0].id);
ok('الحذف شالها', removed.placed.length === 1, String(removed.placed.length));

const all = allPlaced({ walls: [removed, ...room.walls.slice(1)] });
ok('الوحدات كلها بتتجمع بالحيطة', all.length === 1 && !!all[0].wallId, JSON.stringify(all.map((p) => p.wallId)));

// ===== سحب الوحدة: نفس الحيطة، حيطة تانية، ومنع الزحمة =====
const dragRoom = newRoom({ shape: 'rect', widthCm: 400, heightCm: 300 });
const w0 = dragRoom.walls[0], w1 = dragRoom.walls[1];
const put = placeUnit(w0, { kind: 'base' });
dragRoom.walls = dragRoom.walls.map((w) => (w.id === w0.id ? put.wall : w));
const pid = put.placed.id;

const near = nearestWall(dragRoom, 0, -20);
ok('أقرب حيطة لسنتيمتر', near && near.wallId === w0.id, JSON.stringify(near));

const moved = movePlacedToWall(dragRoom, pid, w0.id, 190);
ok('الوحدة اتحركت على نفس الحيطة', moved.ok && moved.placed.offsetCm === 190, JSON.stringify(moved.placed || moved.error));
dragRoom.walls = moved.walls;

const cross = movePlacedToWall(dragRoom, pid, w1.id, 40);
ok('الوحدة انتقلت لحيطة تانية', cross.ok && cross.placed.offsetCm === 40, JSON.stringify(cross.placed || cross.error));
ok('الحيطة القديمة فضيت', (cross.walls.find((w) => w.id === w0.id).placed || []).length === 0);
ok('الحيطة الجديدة فيها الوحدة', (cross.walls.find((w) => w.id === w1.id).placed || []).length === 1);
ok('المقاسات فضلت زي ما هي', cross.placed.widthCm === 60 && cross.placed.depthCm === 60);
dragRoom.walls = cross.walls;

const edge = movePlacedToWall(dragRoom, pid, w1.id, 9999);
ok('المقاس بيتقصّ عند آخر الحيطة', edge.ok && edge.placed.offsetCm === wallLengthCm(w1) - 60, String(edge.placed && edge.placed.offsetCm));

const clashWall = placeUnit(w1, { kind: 'base', widthCm: 60, offsetCm: 0 });
const two = { ...dragRoom, walls: dragRoom.walls.map((w) => (w.id === w1.id ? clashWall.wall : w)) };
const blocked = movePlacedToWall(two, pid, w1.id, 0);
ok('الزحمة ممنوعة', !blocked.ok && !!blocked.error, blocked.error || '');

// سحب العمق
const deeper = resizePlaced(two.walls.find((w) => w.id === w1.id), clashWall.placed.id, { depthCm: 35 });
ok('العمق بيتغيّر لوحده', deeper.ok && deeper.wall.placed.find((p) => p.id === clashWall.placed.id).depthCm === 35);

console.log(`${pass} نجح${fails.length ? `\n✗ ${fails.length} فشل\n  - ` + fails.join('\n  - ') : ''}`);
if (fails.length) process.exit(1);
