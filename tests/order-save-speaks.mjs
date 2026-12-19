// «حفظ الأمر» دُس ٤ مرات وما حصلش حاجة. المسارات اللي كانت بترجع في سكوت بقت تقول سببها.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

let pass = 0;
const ok = (n, f) => { f(); pass++; console.log('  ✓ ' + n); };
const src = readFileSync(new URL('../app.js', import.meta.url), 'utf8');

ok('الحفظ المتكرر بيقول إنه شغال مش بيسكت', () => {
  assert.ok(/if \(savingOrder\) \{ blockSave\(anchor, t\('ord\.savingBusy'\)\); return; \}/.test(src), 'الحفظ المتكرر لسه بيسكت');
});

ok('مفيش مسودة بيقول السبب', () => {
  assert.ok(/if \(!draft\) \{ blockSave\(anchor, t\('ord\.noDraft'\)\); return; \}/.test(src), 'مفيش مسودة لسه ساكت');
});

ok('استثناء في الحفظ بيتبلّغ', () => {
  const i = src.indexOf('async function saveDraft(existing, btn = null)');
  const body = src.slice(i, i + 700);
  assert.ok(/catch \(err\) \{[\s\S]*reportFailure\(err\);/.test(body), 'الاستثناء بيروح في الفراغ');
});

ok('رفض التخزين وعدم اختيار العميل بيقولوا السبب', () => {
  assert.ok(/blockSave\(saveAnchor, t\('ord\.noStorage'\)\)/.test(src), 'رفض التخزين ساكت');
  assert.ok(/blockSave\(saveAnchor, t\('ord\.pickCustomer'\)\)/.test(src), 'العميل الناقص ساكت');
});

ok('خطأ الحساب بيظهر جنب الزرار', () => {
  assert.ok(/blockSave\(saveAnchor, c\.error \|\| 'مفيش وحدة كاملة/.test(src), 'خطأ الحساب لسه توست');
});

console.log(`\n✓ ${pass} اختبار ناجح (حفظ الأمر بيقول نتيجته)`);
