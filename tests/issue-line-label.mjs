// سطر الصرف في المخزون ما يعرضش المفتاح الخام: «frame» في واجهة عربية عيب.
// العربي «قايم/حلق» زي جدول المخزون، والإنجليزي «frame/upright» من نفس القاموس.
import { readFileSync } from 'node:fs';
import assert from 'node:assert';
import { partsLabel } from '../en-extra.js';
import { roleAr } from '../stock.js';

const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
assert.ok(/partsLabel\(roleAr\(l\.role\), getLang\(\)\)/.test(app), 'سطر الصرف لسه بيبعت المفتاح الخام للقاموس');
assert.ok(!/partsLabel\(l\.role, getLang\(\)\)/.test(app), 'لسه فيه partsLabel(l.role) — المفتاح الخام بيطلع في العربي');

assert.equal(roleAr('frame'), 'قايم/حلق', 'frame في العربي');
assert.equal(partsLabel(roleAr('frame'), 'ar'), 'قايم/حلق', 'العربي زي جدول المخزون');
assert.equal(partsLabel(roleAr('frame'), 'en'), 'frame/upright', 'الإنجليزي من نفس القاموس');
assert.equal(partsLabel(roleAr('sash'), 'ar'), 'درفة', 'الدرفة بالعربي');
assert.equal(partsLabel(roleAr('kick'), 'en'), 'kick rail', 'الكعب بالإنجليزي');
// مفتاح مش معروف ما يضيعش: العربي بيرجع زي ما هو، ومفيش كراش
assert.equal(roleAr('weird'), 'weird', 'مفتاح مش معروف زي ما هو');
console.log('✓ 7 اختبار ناجح (اسم الجزء في سطر الصرف)');
