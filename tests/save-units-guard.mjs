// حارس ضياع الوحدات: ممنوع «تم حفظ الأمر» على أمر ناقص.
// العلّة: الشاشة بتقول «عندك ٤ وحدة» والحفظ بيكتب واحدة، لأن مقاسات بعض الوحدات
// لسه في الخانات مش في المسودة.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

let pass = 0;
const ok = (n, f) => { f(); pass += 1; console.log('  ✓ ' + n); };
const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');

ok('قبل الكتابة: إعادة قراءة الشاشة + منع الحفظ الناقص', () => {
  const i = app.indexOf('const fullUnits = (draft.units || [])');
  assert.ok(i > 0, 'مفيش مكان فلترة الوحدات');
  const body = app.slice(i, i + 1400);
  assert.ok(/refreshEditor/.test(body), 'مفيش إعادة قراءة للشاشة قبل الحفظ');
  assert.ok(/finalUnits/.test(body), 'مفيش تحقق بعد إعادة القراءة');
  assert.ok(/blockSave\(saveAnchor, t\('ord\.unitsIncomplete'/.test(body), 'الحفظ الناقص مش بيقول السبب');
  assert.ok(/return;/.test(body), 'الحفظ بيكمّل رغم النقص');
});

ok('الرسالة بتقول العدد الناقص', () => {
  const i18n = readFileSync(new URL('../i18n.js', import.meta.url), 'utf8');
  assert.ok(/'ord\.unitsIncomplete': '[^']*\{n\}[^']*\{total\}/.test(i18n), 'الرسالة مش بتقول كام وحدة ناقصة');
});

ok('الفلترة بتشيل الوحدات من غير مقاس بس', () => {
  const i = app.indexOf('const fullUnits = (draft.units || [])');
  const line = app.slice(i, app.indexOf('\n', i));
  assert.ok(/widthCm\) > 0 && Number\(u\.heightCm\) > 0/.test(line), 'الفلترة مش على المقاس');
});

ok('أي إعادة رسم بعد الإضافة بتقرا الشاشة الأول', () => {
  const i = app.indexOf("if (tot.id === 'addUnit')");
  const body = app.slice(i, i + 1600);
  const syncAt = body.indexOf('syncFromDom()');
  const renderAt = body.indexOf('renderUnits();', body.indexOf('root.dataset.focus'));
  assert.ok(syncAt > 0, 'مفيش syncFromDom في مسار الإضافة');
  assert.ok(renderAt === -1 || syncAt < renderAt, 'إعادة الرسم بتحصل قبل قراءة الشاشة — بتمسح اللي اتكتب');
});

console.log(`\n✓ ${pass} اختبار ناجح (حارس الوحدات)`);
