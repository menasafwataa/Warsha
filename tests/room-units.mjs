// مكتبة الوحدات: وضع على الحيطة، تعديل المقاس، والحذف — بحدود الحيطة ومن غير زحم.
import { newRoom, wallLengthCm, placeUnit, resizePlaced, removePlaced, allPlaced, UNIT_LIBRARY } from '../rooms.js';

let pass = 0; const fails = [];
const ok = (n, c, x = '') => { c ? pass++ : fails.push(n + (x ? ' — ' + x : '')); };

const room = newRoom({ shape: 'rect', widthCm: 400, heightCm: 300 });
let wall = room.walls[0];
ok('المكتبة فيها ٦ أنواع', UNIT_LIBRARY.length === 6, String(UNIT_LIBRARY.length));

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

console.log(`${pass} نجح${fails.length ? `\n✗ ${fails.length} فشل\n  - ` + fails.join('\n  - ') : ''}`);
if (fails.length) process.exit(1);
