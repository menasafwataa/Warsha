// سعر المتر مش متسجل: أمر جديد يوقف ويقول، مش يحسب صفر في السكوت
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const css = readFileSync(new URL('../styles.css', import.meta.url), 'utf8');

// ١. كارت تنبيه فوق شاشة الأمر الجديد
assert.ok(/id="noPriceCard"/.test(app), 'مفيش كارت تنبيه للسعر الناقص');
assert.ok(/حدّد سعر المتر الأول/.test(app), 'الكارت مش بيقول حدّد سعر المتر الأول');
assert.ok(/const noPrice = \(\(\) => \{[\s\S]{0,260}priceLocked/.test(app), 'التنبيه مش مبني على السعر الناقص');
assert.ok(/if \(existing\) return false;/.test(app.slice(app.indexOf('const noPrice'), app.indexOf('const noPrice') + 300)), 'التنبيه لازم يكون للأمر الجديد بس');

// ٢. الحفظ بيقول السبب وبيقف
const saveFn = app.slice(app.indexOf('async function saveDraftInner'), app.indexOf('async function saveDraftInner') + 6000);
assert.ok(/if \(!known && c\.priceLocked && !\(Number\(c\.sale\) > 0\)\)/.test(saveFn), 'الحفظ مش واقف على السعر الناقص');
assert.ok(/blockSave\(saveAnchor, 'مفيش سعر — حدّد سعر المتر الأول في الإعدادات'\)/.test(saveFn), 'الحفظ مش بيقول السبب');
assert.ok(/saveMark\('no-price'\)/.test(saveFn), 'الحفظ مش بيسجّل سبب الوقفة في التشخيص');

// ٣. الشريطين الثابتين ما ياكلوش آخر الشاشة
assert.ok(/#view\[data-focus\] \{ padding-bottom: calc\(200px \+ env\(safe-area-inset-bottom\)\); \}/.test(css), 'مساحة سفلية تحت شريط الحفظ لازم تكون 200px + مساحة الأمان (safe-area) عشان الآيفون');
assert.ok(/html \{ scroll-padding-top: 72px; scroll-padding-bottom: calc\(210px \+ env\(safe-area-inset-bottom\)\); \}/.test(css), 'مساحة التمرير تحت لازم تشمل مساحة الأمان');
console.log('\n✓ 8 اختبار ناجح (حماية السعر الناقص)\n');
