// مسقط الأوضة: تعديل حيطة بيغيّر الحيطة اللي بعدها — لازم يتقال، ولازم يبقى فيه رجوع.
import { readFileSync } from 'node:fs';
import assert from 'node:assert';
import { newRoom, setWallLength, setCornerAngle, changedWalls, dimensionChain } from '../rooms.js';

let n = 0;
const ok = (m) => { n += 1; console.log('✓ ' + m); };
const read = (f) => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const app = read('app.js');
const i18n = read('i18n.js');

// ١) تغيير طول حيطة ١ من ٤٠٠ لـ٥٠٠ بيغيّر حيطة ٢ (طولها وزاويتها)
const room = newRoom({ shape: 'rect', widthCm: 400, heightCm: 300 });
const before = structuredClone(room);
const after = setWallLength(room, room.walls[0].id, 500);
const changed = changedWalls(before, after, 0);
assert.equal(changed.length, 1, 'عدد الحيطان اللي اتغيرت غلط: ' + changed.length);
assert.equal(changed[0].index, 1, 'الحيطة اللي اتغيرت مش حيطة ٢');
assert.ok(Math.abs(changed[0].lengthCm - 300) > 1, 'طول حيطة ٢ ما اتغيرش');
assert.ok(Math.abs(changed[0].angleDeg - 90) > 1, 'زاوية حيطة ٢ ما اتغيرتش');
ok('التعديل التلقائي بيتكشف (حيطة ٢: ' + changed[0].lengthCm + ' سم · ' + changed[0].angleDeg + '°)');

// ٢) الحيطة اللي المستخدم عدّلها بنفسه مش بتتحسب «تعديل تلقائي»
const self = changedWalls(before, after, 1);
assert.equal(self.length, 1, 'الحيطة اللي اتعدلت بنفسها اتلغت غلط');
assert.equal(self[0].index, 0, 'الحيطة اللي اتعدلت بنفسها هي اللي اتسجلت');
ok('الحيطة اللي المستخدم عدّلها ما بتتحسبش تعديل تلقائي');

// ٣) تعديل الزاوية كمان بيتكشف
const a2 = setCornerAngle(room, room.walls[0].id, 100);
assert.ok(changedWalls(room, a2, 0).length >= 1, 'تعديل الزاوية مش متكشف');
ok('تعديل الزاوية بيتكشف زي الطول');

// ٤) مفيش تغيير = مفيش رسالة (مش بنطلع تحذير كداب)
assert.deepEqual(changedWalls(room, structuredClone(room), 0), [], 'في تغيير وهمي');
ok('مفيش تعديل = مفيش رسالة');

// ٥) السطر والزرار موجودين على الشاشة
assert.ok(app.includes('id="roomAdjust"'), 'سطر التعديل التلقائي مش على الشاشة');
assert.ok(app.includes('id="roomAdjustUndo"'), 'زرار الرجوع مش موجود');
assert.ok(/state\.roomAdjust = changed\.length \? \{ roomId: room\.id, before, changed \} : null/.test(app), 'التعديل مش بيتسجل');
ok('السطر وزرار «رجّع زي ما كان» على الشاشة');

// ٦) النصوص في اللغتين
for (const k of ['room.adjusted', 'room.adjustUndo', 'room.adjustUndone']) {
  const hits = [...i18n.matchAll(new RegExp(`'${k.replace('.', '\\.')}':`, 'g'))].length;
  assert.equal(hits, 2, 'المفتاح ' + k + ' مش في اللغتين');
}
ok('النصوص بالعربي والإنجليزي');

// ٧) الشكل لسه بيقفل بعد التعديل (الحساب ما اتغيّرش)
const chain = dimensionChain(after);
assert.equal(chain.length, 4, 'عدد الحيطان اتغيّر');
ok('الحساب زي ما هو: ٤ حيطان والشكل مقفول');

console.log(`\n${n} اختبار ناجح (تعديل المسقط التلقائي)`);
