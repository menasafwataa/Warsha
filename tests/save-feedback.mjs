// أي حفظ بيفشل لازم يقول سببه — مفيش زرار بيسكت.
// العيب اللي التست بيمنعه: «سجّل التوريد» كان بيضغط ومفيش رسالة نجاح ولا فشل.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

let pass = 0;
const ok = (n, f) => { f(); pass++; console.log('  ✓ ' + n); };
const src = readFileSync(new URL('../app.js', import.meta.url), 'utf8');

ok('فيه شبكة أمان للأخطاء غير الممسوكة', () => {
  assert.ok(/function reportFailure\(/.test(src), 'مفيش دالة تقرير فشل');
  assert.ok(/addEventListener\('unhandledrejection'/.test(src), 'مفيش التقاط لوعود مرفوضة');
  assert.ok(/العملية مكملتش/.test(src), 'مفيش نص واضح للمستخدم');
});

ok('فورم التوريد محاط بـtry/catch بيرفع رسالة', () => {
  const i = src.indexOf("$('#dlvf', root).addEventListener('submit'");
  assert.ok(i > 0, 'فورم التوريد مش موجود');
  const body = src.slice(i, i + 9000);
  assert.ok(/try \{/.test(body), 'مفيش try حولين الحفظ');
  assert.ok(/catch \(err\) \{ reportFailure\(err\); \}/.test(body), 'الفشل مش بيتبلّغ');
});

ok('الحفظ الناجح بيقول إنه نجح', () => {
  assert.ok(/toast\('اتسجل التوريد'|toast\(t\('dlv\.saved'\)/.test(src), 'مفيش رسالة نجاح للتوريد');
});

ok('زرار «سجّل التوريد» بيمنع الآجل من غير مورد ويقول السبب', () => {
  assert.ok(/const dlvSubmit = root\.querySelector\('#dlvf button\[type="submit"\]'\)/.test(src), 'مفيش حارس على زرار التوريد');
  // الرسالة بقت جنب الزرار (blockSave) بدل توست بيطير — نفس النص بالظبط
  assert.ok(/blockSave\([^;]*t\('pur\.supplierRequired'\)\)/.test(src), 'مفيش رسالة للمورد الناقص');
});

console.log(`\n✓ ${pass} اختبار ناجح (نتيجة الحفظ بتظهر للمستخدم)`);
