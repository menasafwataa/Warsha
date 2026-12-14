// رقم واحد في مكان واحد: درف التقسيم لازم يساوي درف الوحدة المسجّل، والفرق بيتقال بالأرقام.
import { readFileSync } from 'node:fs';
import assert from 'node:assert';
import { setDivisionRows, leavesGap, divisionRows } from '../divisions.js';

let n = 0;
const ok = (m) => { n += 1; console.log('✓ ' + m); };

// ١) الفرق بيتحسب من الوحدة نفسها
const unit = { id: 'u1', widthCm: 200, heightCm: 120, leaves: 1 };
const rows = [{ share: 70, leaves: 2 }, { share: 30, leaves: 1 }];
const g = leavesGap(unit, rows);
assert.deepEqual(g, { total: 3, recorded: 1, diff: 2 });
ok('leavesGap: التقسيم 3 ودرف الوحدة 1 والفرق 2');

// ٢) الحفظ بيتمنع لما الاتنين مختلفين
const res = setDivisionRows(unit, rows);
assert.ok(res.problems.includes('leavesVsRecorded'), 'الحفظ مش بيتمنع');
assert.deepEqual(res.gap, { total: 3, recorded: 1, diff: 2 });
ok('setDivisionRows بيمنع الحفظ ويقول الفرق');

// ٣) لما يتساووا يعدّي، والدرف على الوحدة = الحوايز
const same = setDivisionRows({ ...unit, leaves: 3 }, rows);
assert.ok(!same.problems.includes('leavesVsRecorded'), 'المنع شغال وهو متساوي');
assert.equal(same.unit.leaves, 3);
ok('لما درف الوحدة تساوي درف التقسيم: يعدّي');

// ٣ب) وحدة قديمة من غير حوايز مسجلة: مفيش تعارض وما بنخترعش رقم
const legacy = setDivisionRows({ id: 'u0' }, rows);
assert.ok(!legacy.problems.includes('leavesVsRecorded'), 'وحدة من غير درف مسجلة اتقفلت');
assert.equal(legacy.gap.recorded, null);
ok('وحدة من غير درف مسجلة: مفيش تعارض ومفيش رقم مخترع');

// ٤) صف ثابت مالوش درف ومش بيتحسب
const withFixed = leavesGap({ leaves: 2 }, [{ share: 60, leaves: 2 }, { share: 40, leaves: 0, fixed: true }]);
assert.equal(withFixed.total, 2);
assert.equal(withFixed.diff, 0);
ok('الصف الثابت مش بيتحسب من الدرف');

// ٥) الشاشة: بتوقف، بتقول الفرق بالأرقام، وبتدي زرار واحد يعدّل الحوايز
const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
assert.ok(/if \(fix\) \{ showSashFix\(fix\); return; \}/.test(app), 'الشاشة مش بتوقف على الفرق');
assert.ok(/t\('div\.leavesGapLine', \{ a: arDigits\(total\), b: arDigits\(recorded\), c: arDigits\(Math\.abs\(diff\)\) \}\)/.test(app), 'الرسالة مش فيها الأرقام');
assert.ok(/fix\.u\.leaves = fix\.gap\.total;/.test(app), 'مفيش زرار يعدّل درف الوحدة');
assert.ok(/id="sashFixCard"/.test(app), 'مفيش مكان للرسالة في الشاشة');
ok('الشاشة: توقف + فرق بالأرقام + زرار واحد يعدّل درف الوحدة');

// ٦) مفيش أي مكان تاني بيحفظ التقسيم من غير الفحص
assert.ok(!/divisionRows\(u\)\.length/.test(app), 'فيه مكان بيعد الدرف لوحده');
ok('الحفظ بيمر من setDivisionRows بس');

console.log(`\n${n} اختبار ناجح (التقسيم مقابل درف الوحدة)`);
