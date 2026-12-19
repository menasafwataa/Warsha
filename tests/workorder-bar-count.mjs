// سطر «الأعواد: N» في أمر التشغيل المطبوع — كان بيطبع 0 والمخزن فيه ٨
import assert from 'node:assert/strict';
import { numberedCutList } from '../labels.js';
import { cutMap } from '../stock.js';

const report = {
  barGroups: [
    { label: 'سوناتا ٤٥', roleName: 'حلق', color: 'أبيض', barLengthMm: 6000,
      pieces: [{ cutMm: 1200, count: 4, angleDeg: 90 }, { cutMm: 2400, count: 2, angleDeg: 90 }] },
    { label: 'جامبو ١٠٠', roleName: 'درفة', color: '', barLengthMm: 6000,
      pieces: [{ cutMm: 1800, count: 4, angleDeg: 90 }] }
  ]
};
const cm = cutMap(report, {});
const cut = numberedCutList(cm.bars, { trimMm: 0 });

assert.ok(cm.count > 0, 'فيه أعواد');
assert.equal(cut.byBar.length, cm.count, 'عدد الأعواد في السطر = عدد الأعواد في الرسمة');
assert.ok(cut.rows.length > 0, 'فيه قطع');
// الناتج مفيهوش حقل bars — ده كان سبب الصفر
assert.equal(cut.bars, undefined, 'numberedCutList مش بيرجّع bars (السبب الأصلي)');
// مجموع الأعواد لكل مجموعة = الإجمالي
const perGroup = cut.byBar.reduce((a, b) => a + 1, 0);
assert.equal(perGroup, cm.count);

console.log('\n✓ 5 اختبار ناجح (عدد الأعواد على أمر التشغيل)\n');
