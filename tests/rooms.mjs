// المسقط: أشكال الأوضة، أطوال الحيطان والزوايا، والفتحات على الحيطة.
import { newRoom, ROOM_SHAPES, wallLengthCm, wallAngleDeg, dimensionChain, roomPerimeterCm, roomAreaM2, setWallLength, setCornerAngle, addOpening, moveOpening, openingsToUnits } from '../rooms.js';

let pass = 0; const fails = [];
const ok = (n, c, x = '') => { c ? pass++ : fails.push(n + (x ? ' — ' + x : '')); };

// ١) الأشكال
for (const s of ROOM_SHAPES) {
  const room = newRoom({ shape: s.key, widthCm: 400, heightCm: 300 });
  ok(`شكل ${s.name}: عدد حيطان ${s.corners}`, room.walls.length === s.corners, String(room.walls.length));
  ok(`شكل ${s.name}: كل حيطة لها طول موجب`, room.walls.every((w) => wallLengthCm(w) > 0));
}

// ٢) المستطيل ٤٠٠×٣٠٠
const rect = newRoom({ shape: 'rect', widthCm: 400, heightCm: 300 });
ok('محيط المستطيل ١٤٠٠ سم', roomPerimeterCm(rect) === 1400, String(roomPerimeterCm(rect)));
ok('مساحة المستطيل ١٢ م²', roomAreaM2(rect) === 12, String(roomAreaM2(rect)));
ok('زوايا المستطيل ٩٠/٠', ['0', '90', '180', '270'].every((a, i) => String(dimensionChain(rect)[i].angleDeg) === a), JSON.stringify(dimensionChain(rect).map((d) => d.angleDeg)));

// ٣) تغيير طول حيطة بيحرّك الطرف المشترك
const longer = setWallLength(rect, rect.walls[0].id, 500);
ok('الحيطة بقت ٥٠٠', wallLengthCm(longer.walls[0]) === 500, String(wallLengthCm(longer.walls[0])));
ok('الحيطة اللي بعدها بدأت من نفس النقطة', Number(longer.walls[1].ax) === Number(longer.walls[0].bx), `${longer.walls[1].ax} vs ${longer.walls[0].bx}`);

// ٤) الزاوية
const angled = setCornerAngle(rect, rect.walls[0].id, 60);
ok('الزاوية اتغيرت لـ ٦٠', Math.abs(wallAngleDeg(angled.walls[0]) - 60) < 0.2, String(wallAngleDeg(angled.walls[0])));
ok('الطول ما اتغيرش مع الزاوية', wallLengthCm(angled.walls[0]) === 400, String(wallLengthCm(angled.walls[0])));

// ٥) الفتحات
const w0 = rect.walls[0];
const added = addOpening(w0, { kind: 'window', widthCm: 120, heightCm: 140, sillCm: 90, offsetCm: 50 });
ok('فتحة شباك اتضافت', added.ok && added.wall.openings.length === 1, JSON.stringify(added.error || ''));
const tooBig = addOpening(w0, { kind: 'window', widthCm: 500 });
ok('فتحة أوسع من الحيطة بتترفض', !tooBig.ok && /أكبر من الحيطة/.test(tooBig.error), tooBig.error);
const clash = addOpening(added.wall, { kind: 'door', widthCm: 100, heightCm: 210, offsetCm: 100 });
ok('فتحة بتزحم فتحة تانية بتترفض', !clash.ok && /مزدحمة|بتزحم/.test(clash.error), clash.error);
const far = addOpening(added.wall, { kind: 'door', widthCm: 100, heightCm: 210, offsetCm: 300 });
ok('فتحة بعيدة اتقبلت', far.ok, far.error || '');
const moved = moveOpening(far.wall, far.opening.id, 9999);
ok('التحريك بيتحدد بآخر الحيطة', Number(moved.openings.find((o) => o.id === far.opening.id).offsetCm) === 300, String(moved.openings.find((o) => o.id === far.opening.id).offsetCm));

// ٦) الفتحات بقت بنود
const units = openingsToUnits({ walls: [moved] });
ok('الفتحتين اتحولوا بنود', units.length === 2, String(units.length));
ok('الشباك بنظام سحّاب', (units.find((u) => u.kind === 'window') || {}).system === 'sliding');
ok('الباب بنظام باب', (units.find((u) => u.kind === 'door') || {}).system === 'door');

console.log(`${pass} نجح${fails.length ? `\n✗ ${fails.length} فشل\n  - ` + fails.join('\n  - ') : ''}`);
if (fails.length) process.exit(1);
