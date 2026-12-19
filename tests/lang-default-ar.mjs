// ورشة جديدة تفتح عربي: الإنجليزي اختيار مش افتراضي
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const i18n = readFileSync(new URL('../i18n.js', import.meta.url), 'utf8');
assert.ok(/setLang\(\(state\.settings && state\.settings\.lang\) \|\| 'ar'\)/.test(app), 'البوت مش بيرجع للعربي لما مفيش لغة محفوظة');
assert.ok(/let current = 'ar';/.test(i18n), 'اللغة الافتراضية في القاموس مش عربي');
assert.ok(!/lang: *'en'/.test(app), 'فيه مكان بيحط الإنجليزي كافتراضي');
assert.ok(/if \(s == null\) s = \(DICT\.ar\[key\]/.test(i18n), 'النص الناقص مش بيرجع للعربي');
console.log('\n✓ 4 اختبار ناجح (العربي الافتراضي)\n');
