// معالج التصميم: ٧ خطوات، زرار واضح على الأمر، معاينة 3D في كل خطوة، والوضع المتقدم موجود
import { readFileSync } from 'node:fs';
import assert from 'node:assert';

let n = 0;
const ok = (m) => { n += 1; console.log('✓ ' + m); };
const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');

const wiz = app.slice(app.indexOf('async function viewDesignWizard('), app.indexOf('function dwControlsHTML('));
const order = app.slice(app.indexOf('function viewOrder(id) {'), app.indexOf('function viewOrder(id) {') + 12000);

assert.ok(/\/\^\\\/order\\\/\(\[\^\/\]\+\)\\\/design\\\/wizard\$/.test(app), 'مفيش مسار للمعالج');
ok('مسار #/order/<id>/design/wizard موجود');

assert.ok(/const DW_STEPS = \[[^\]]{20,}\]/.test(app), 'مفيش خطوات معرّفة');
const steps = (app.match(/'dw\.s\d'/g) || []).length;
assert.ok(steps >= 7, `الخطوات ${steps}`);
ok(`٧ خطوات معرّفة (${steps})`);

assert.ok(/id="dwStart"[^>]*design\/wizard/.test(order), 'مفيش زرار «صمّم 3D» على شاشة الأمر');
ok('زرار «صمّم 3D» على شاشة الأمر');

assert.ok(/mountDesign\(root/.test(wiz), 'المعالج مش بيحمّل الـ3D');
assert.ok(/api\.setMode\('3d'\)/.test(wiz), 'المعالج مش بيفتح وضع 3D');
assert.ok(/rebuild\(\)/.test(wiz), 'مفيش إعادة بناء مع كل خطوة');
ok('معاينة 3D حية في المعالج');

assert.ok(/id="dwNext"/.test(wiz) && /id="dwBack"/.test(wiz), 'مفيش أزرار التالي/رجوع');
assert.ok(/dw\.of/.test(wiz), 'مفيش شريط تقدّم');
ok('زرار التالي/رجوع وشريط «خطوة ن من م»');

assert.ok(/advanced/.test(wiz), 'مفيش طريق للوضع المتقدم');
assert.ok(/#\/order\/\$\{esc\(orderId\)\}\/design"/.test(wiz), 'رابط الوضع المتقدم مش صح');
ok('الوضع المتقدم متاح من المعالج');

console.log(`\n✓ ${n} اختبار ناجح (معالج التصميم)`);
