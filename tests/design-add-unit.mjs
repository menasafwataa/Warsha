// «+ وحدة» من جوه المجسم — مفيش قفز بين ٤ شاشات
import { readFileSync } from 'node:fs';
import assert from 'node:assert';

let n = 0;
const ok = (m) => { n += 1; console.log('✓ ' + m); };
const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');

assert.ok(/function addDesignUnitSheet\(/.test(app), 'مفيش شيت إضافة وحدة');
ok('شيت إضافة وحدة موجود');

const d3 = app.slice(app.indexOf('function viewDesign3D(id) {'), app.indexOf('function drawDesignScene('));
assert.ok(/id="d3AddUnit"/.test(d3), 'شاشة المجسم مالهاش زرار + وحدة');
assert.ok(/addDesignUnitSheet\(design/.test(d3), 'الزرار مش موصول بالشيت');
ok('زرار «+ وحدة» جوه شاشة المجسم');

const sheet = app.slice(app.indexOf('function addDesignUnitSheet('), app.indexOf('function viewDesign3D(id) {'));
assert.ok(/addOpening\(wall/.test(sheet), 'الشيت مش بيضيف فتحة على الحيطة');
assert.ok(/syncDesignUnits\(design/.test(sheet), 'الوحدات مش بتتزامن بعد الإضافة');
assert.ok(/db\.put\('designs'/.test(sheet) || /save\(design\)/.test(sheet), 'مفيش حفظ بعد الإضافة');
ok('الإضافة بتحفظ وتظهر فورًا');

const wiz = app.slice(app.indexOf('async function viewDesignWizard('), app.indexOf('function dwControlsHTML('));
assert.ok(/data-dwadd/.test(wiz), 'المعالج مالهوش زرار + وحدة');
ok('المعالج كمان فيه + وحدة');

console.log(`\n✓ ${n} اختبار ناجح (إضافة وحدة من المجسم)`);
