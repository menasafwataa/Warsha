// مدخلات التصميم: خامة الوحدة ولون التشطيب والرخامة — بتتحفظ على الأوضة وبتوصل للوحدات والمسقط والكوتيشن
import assert from 'node:assert/strict';
import { newRoom, placeUnit, applyRoomFinish } from '../rooms.js';
import { newDesign, syncDesignUnits } from '../designs.js';

let pass = 0;
const t = (n, f) => { f(); pass++; console.log('  ✓', n); };

const room = () => {
  const r = newRoom({ shape: 'rect', widthCm: 400, heightCm: 300 });
  return r;
};
const withUnit = (r, kind = 'base') => {
  const res = placeUnit(r.walls[0], { kind, widthCm: 80, heightCm: 90 });
  assert.ok(res.ok, res.error);
  return { ...r, walls: r.walls.map((w) => (w.id === r.walls[0].id ? res.wall : w)) };
};

t('الوحدة بتتحفظ بخامتها ولونها ورخامتها', () => {
  const res = placeUnit(room().walls[0], { kind: 'base', widthCm: 80, heightCm: 90, material: 'aluminium', color: 'أبيض', marble: 'رخام أسود' });
  assert.ok(res.ok, res.error);
  assert.equal(res.placed.material, 'aluminium');
  assert.equal(res.placed.color, 'أبيض');
  assert.equal(res.placed.marble, 'رخام أسود');
});

t('من غير خامة: بتتحفظ فاضية مش بقيمة مخترعة', () => {
  const res = placeUnit(room().walls[0], { kind: 'base', widthCm: 80, heightCm: 90 });
  assert.ok(res.ok, res.error);
  assert.equal(res.placed.material, '');
  assert.equal(res.placed.color, '');
  assert.equal(res.placed.marble, '');
});

t('التشطيب بيتطبّق على كل حيطان الأوضة', () => {
  const r = applyRoomFinish(room(), { material: 'melamine', color: 'بيج', marble: '' });
  assert.deepEqual(r.finish, { material: 'melamine', color: 'بيج', marble: '' });
  assert.ok(r.walls.length === 4);
});

t('التشطيب الجديد بيغطي كل الوحدات الموضوعة على أي حيطة', () => {
  let r = withUnit(room());
  r = { ...r, walls: r.walls.map((w, i) => (i === 1 ? placeUnit(w, { kind: 'tall', widthCm: 60, heightCm: 210 }).wall : w)) };
  const next = applyRoomFinish(r, { material: 'whitewood', color: 'رمادي', marble: 'رخام أبيض' });
  const all = next.walls.flatMap((w) => w.placed || []);
  assert.equal(all.length, 2);
  for (const p of all) {
    assert.equal(p.material, 'whitewood');
    assert.equal(p.color, 'رمادي');
    assert.equal(p.marble, 'رخام أبيض');
  }
});

t('تغيير حقل واحد بس بيسيب الباقي زي ما هو', () => {
  const r1 = applyRoomFinish(room(), { material: 'aluminium', color: 'أبيض', marble: 'رخام أسود' });
  const r2 = applyRoomFinish(r1, { color: 'بيج' });
  assert.deepEqual(r2.finish, { material: 'aluminium', color: 'بيج', marble: 'رخام أسود' });
});

t('التشطيب ما بيلمسش مقاسات الوحدات ولا مكانها', () => {
  const r = withUnit(room());
  const before = r.walls.flatMap((w) => (w.placed || []).map((p) => [p.widthCm, p.heightCm, p.offsetCm]));
  const after = applyRoomFinish(r, { material: 'aluminium', color: 'أسود', marble: '' });
  const now = after.walls.flatMap((w) => (w.placed || []).map((p) => [p.widthCm, p.heightCm, p.offsetCm]));
  assert.deepEqual(now, before);
});

t('التشطيب بيوصل لوحدات التصميم (المسقط والـ3D والكوتيشن)', () => {
  let r = withUnit(room());
  r = applyRoomFinish(r, { material: 'melamine', color: 'بيج', marble: 'رخام رمادي' });
  const design = { ...newDesign({ name: 'مطبخ تجربة' }), room: r };
  const units = syncDesignUnits(design, {});
  const placed = units.filter((u) => u.fromDesign);
  assert.ok(placed.length === 1, String(placed.length));
  assert.equal(placed[0].material, 'melamine');
  assert.equal(placed[0].color, 'بيج');
  assert.equal(placed[0].marble, 'رخام رمادي');
});

t('وحدة جديدة بتاخد تشطيب الأوضة من غير ما تلمس القديمة', () => {
  let r = withUnit(room());
  r = applyRoomFinish(r, { material: 'aluminium', color: 'أبيض', marble: '' });
  const f = r.finish;
  const added = placeUnit(r.walls[2], { kind: 'base', widthCm: 70, heightCm: 90, material: f.material, color: f.color, marble: f.marble });
  assert.ok(added.ok, added.error);
  assert.equal(added.placed.material, 'aluminium');
  assert.equal(added.placed.color, 'أبيض');
});

console.log(`\n✓ ${pass} اختبار ناجح (مدخلات التصميم)`);
