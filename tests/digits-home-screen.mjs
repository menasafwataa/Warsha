// الرئيسية: نظام أرقام واحد — لاتيني. كانت «٣ خطوات» عربي-هندي جنب «19 مستهلك» و«45°» لاتيني.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const dict = readFileSync(new URL('../i18n.js', import.meta.url), 'utf8');
const AR = /[\u0660-\u0669]/;
const keys = ['setup.note', 'setup.note1', 'setup.note2', 'setup.noteFew', 'setup.noteMany'];
for (const k of keys) {
  const m = dict.match(new RegExp("'" + k.replace('.', '\\.') + "':\\s*'((?:[^'\\\\]|\\\\.)*)'"));
  assert.ok(m, 'مفتاح مش موجود: ' + k);
  assert.ok(!AR.test(m[1]), 'الرئيسية فيها أرقام عربي-هندي في ' + k + ': ' + m[1]);
}
// نص خطوات التهيئة على الرئيسية
assert.ok(!AR.test(dict.slice(dict.indexOf("'setup.note'"), dict.indexOf("'setup.note'") + 120)), 'setup.note لسه عربي-هندي');
console.log('\n✓ 3 اختبار ناجح (الرئيسية بأرقام لاتينية)\n');
