// كل خانة في شاشة الإعدادات لازم تتقري في الحفظ — خانة بتتعرض وما بتتحفظش = البرنامج بيكدب
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const a = app.indexOf('function viewSettings()');
const view = app.slice(a, app.indexOf("const settingsForm=$('#sf');", a));
const save = app.slice(app.indexOf('const saveSettingsForm=async(leave=false, quiet=false)=>{', a), app.indexOf("settingsForm.addEventListener('submit'", a));
const names = [...new Set([...view.matchAll(/name="([A-Za-z0-9_]+)"/g)].map((m) => m[1]))];
const readStatic = new Set([...save.matchAll(/f\.get\('([A-Za-z0-9_]+)'\)/g)].map((m) => m[1]));
const dyn = new Set([...save.matchAll(/limNum\('([A-Za-z0-9_]+)'\)/g)].map((m) => m[1]));
const skip = (n) => n.startsWith('type_') || n.startsWith('ex_') || n === 'langPick';
const missing = names.filter((n) => !skip(n) && !readStatic.has(n) && !dyn.has(n));
assert.deepEqual(missing, [], 'خانات بتتعرض في الإعدادات وما بتتحفظش: ' + missing.join(', '));
// الخانة اللي كانت ناقصة بالتحديد
assert.ok(/f\.get\('minOffcutCm'\)/.test(save), 'أقل طول باقة مش بيتقري في الحفظ');
assert.ok(/s\.cut\.minOffcutMm = offCm != null && offCm > 0 \? Math\.round\(offCm \* 10\) : null;/.test(save), 'أقل طول باقة مش بيتحفظ بالمليمتر');
console.log('\n✓ اختبارات حفظ حقول الإعدادات ناجحة (' + names.length + ' خانة)\n');

// تغيير العملة: لو الكارت اتقفل، مفيش حفظ ومفيش سكوت
assert.ok(/t\('cur\.changeCancelled'/.test(app), 'إلغاء تغيير العملة بيسكت من غير رسالة');
const i18n = readFileSync(new URL('../i18n.js', import.meta.url), 'utf8');
assert.ok(i18n.includes("'cur.changeCancelled': 'العملة ما اتغيّرتش"), 'رسالة إلغاء تغيير العملة العربي ناقصة');
assert.ok(/باقي الإعدادات اتحفظت/.test(i18n), 'الرسالة لازم تقول إن باقي الحقول اتحفظت');
assert.ok(!/الإعدادات ما اتحفظتش/.test(i18n), 'رسالة قديمة بتقول إن مفيش حاجة اتحفظت — بقت غلط');
assert.ok(i18n.includes("'cur.changeCancelled': 'Currency unchanged"), 'رسالة إلغاء تغيير العملة الإنجليزي ناقصة');

// حقل بيرفض ما يلغيش الحفظ كله: العملة لو اتقفل كارت تغييرها، باقي الحقول بتتحفظ
assert.ok(/keepOldCurrency = true;/.test(app), 'إلغاء تغيير العملة لسه بيوقف الحفظ كله');
assert.ok(!/if \(!okCur\) \{[\s\S]{0,300}return false;/.test(app), 'لسه فيه return false جوه منع تغيير العملة');
assert.ok(/if \(!keepOldCurrency\) s\.currency = newCur;/.test(app), 'العملة بتتغيّر حتى لو المستخدم ما أكدش');
