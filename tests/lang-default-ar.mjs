// ورشة جديدة تفتح عربي: الإنجليزي اختيار مش افتراضي
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const i18n = readFileSync(new URL('../i18n.js', import.meta.url), 'utf8');
assert.ok(/setLang\(\(state\.settings && state\.settings\.lang\) \|\| 'ar'\)/.test(app), 'البوت مش بيرجع للعربي لما مفيش لغة محفوظة');
assert.ok(/let current = 'ar';/.test(i18n), 'اللغة الافتراضية في القاموس مش عربي');
assert.ok(!/lang: *'en'/.test(app), 'فيه مكان بيحط الإنجليزي كافتراضي');
assert.ok(/if \(s == null\) s = \(DICT\.ar\[key\]/.test(i18n), 'النص الناقص مش بيرجع للعربي');
// التغيير لازم يتحفظ فعلاً، وإلا الورشة تفتح إنجليزي كل مرة
assert.ok(/state\.settings\.lang = el\.value;/.test(app), 'تغيير اللغة مش بيتكتب في إعدادات الورشة');
const langHandler = app.slice(app.indexOf("state.settings.lang = el.value;"), app.indexOf("state.settings.lang = el.value;") + 400);
assert.ok(/await saveGlass\(\);/.test(langHandler), 'تغيير اللغة مش بيتحفظ في التخزين');
assert.ok(/await db\.saveSettings\(state\.settings\)/.test(app), 'الإعدادات مش بتتحفظ كاملة بعد تغيير اللغة');
// البوت بيقرا نفس المفتاح اللي التغيير بيكتبه — نفس الاسم، مش مفتاحين
assert.ok(/state\.settings\.lang/.test(app.slice(app.indexOf("setLang((state.settings"), app.indexOf("setLang((state.settings") + 60)), 'البوت مش بيقرا نفس مفتاح اللغة');
console.log('\n✓ 8 اختبار ناجح (العربي الافتراضي والحفظ)\n');
