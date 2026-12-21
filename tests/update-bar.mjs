// شريط «فيه نسخة جديدة — اضغط تحديث»: كان التحديث بيحصل صامت (واللي بيكتب بيضيع)،
// أو المستخدم يقعد على نسخة قديمة من غير ما يعرف. الشريط بيظهر بس لما فيه نسخة جديدة فعلًا.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const css = readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
const i18n = readFileSync(new URL('../i18n.js', import.meta.url), 'utf8');

let pass = 0;
const ok = (n, f) => { f(); pass += 1; console.log('  ✓ ' + n); };

const swStart = app.indexOf('function registerSW()');
const sw = app.slice(swStart, app.indexOf('function ', swStart + 30));

ok('النسخة الجديدة بتعرض شريط، مش تحديث صامت', () => {
  assert.ok(/showUpdateBar\(w\)/.test(sw), 'مفيش عرض للشريط');
  assert.ok(!/w\.postMessage\(\{ type: 'SKIP_WAITING' \}\)/.test(sw), 'لسه بيعمل تحديث صامت في updatefound');
});

ok('الضغط بيبعت SKIP_WAITING وبيعمل إعادة تحميل كخطة ب', () => {
  const fnStart = app.indexOf('function showUpdateBar(');
  const fn = app.slice(fnStart, app.indexOf('function registerSW', fnStart));
  assert.ok(/postMessage\(\{ type: 'SKIP_WAITING' \}\)/.test(fn), 'مفيش SKIP_WAITING');
  assert.ok(/location\.reload\(\)/.test(fn), 'مفيش إعادة تحميل');
});

ok('الشريط مايتكررش', () => {
  const fnStart = app.indexOf('function showUpdateBar(');
  const fn = app.slice(fnStart, app.indexOf('function registerSW', fnStart));
  assert.ok(/getElementById\('updateBar'\)/.test(fn), 'مفيش حماية من التكرار');
});

ok('فيه فحص تحديث لما البرنامج يرجع من الخلفية', () => {
  assert.ok(/visibilitychange/.test(sw) && /reg\.update\(\)/.test(sw), 'مفيش فحص عند الرجوع');
});

ok('الشريط متنسّق ومش بيغطي شريط التنقل', () => {
  assert.ok(/\.updatebar\s*\{/.test(css), 'مفيش تنسيق');
  assert.ok(/bottom: calc\(64px/.test(css), 'مش متحرك فوق شريط التنقل');
  assert.ok(/z-index: 60/.test(css), 'مش فوق المحتوى');
});

ok('النص موجود بالعربي والإنجليزي', () => {
  assert.ok(/app\.updateBar/.test(i18n), 'مفيش مفتاح');
  const hits = i18n.split("'app.updateBar'").length - 1;
  assert.equal(hits, 2, 'المفتاح مش في اللغتين');
});

console.log(`\n✓ ${pass} اختبار ناجح (شريط النسخة الجديدة)`);
