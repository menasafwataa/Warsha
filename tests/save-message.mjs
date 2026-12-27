// «الزرار بيسكت» — العيب اللي مينا لقاه في «سجّل التوريد» و«حذف الأمر»:
// العملية بتترفض (أو بتنجح) والرسالة كانت توست صغير في آخر الشاشة بيقعد ٢.٢ ثانية،
// وعلى الموبايل الكيبورد بيغطي المكان ده بالظبط — فالمستخدم شاف «مفيش حاجة حصلت».
// التست بيمنع الرجوع لده: رسالة المنع لازم تفضل جنب الزرار + التوست يطلع فوق مع الكيبورد.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

let pass = 0;
const ok = (n, f) => { f(); pass++; console.log('  ✓ ' + n); };
const src = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const css = readFileSync(new URL('../styles.css', import.meta.url), 'utf8');

ok('التوست بياخد مدة، ورسالة المنع بتقعد أطول من العادي', () => {
  assert.ok(/function toast\(msg, ms\)/.test(src), 'التوست مش بياخد مدة');
  const a = Number((src.match(/const TOAST_MS = (\d+);/) || [])[1]);
  const b = Number((src.match(/const TOAST_MS_BLOCK = (\d+);/) || [])[1]);
  assert.ok(a > 0 && b > a, 'مدة رسالة المنع مش أطول: ' + a + ' / ' + b);
});

ok('الكيبورد مفتوح → التوست بيطلع فوق (CSS + مراقبة الشاشة)', () => {
  assert.ok(/html\.kbd #toast\s*\{[^}]*top:/.test(css), 'مفيش قاعدة بتطلّع التوست فوق');
  assert.ok(/visualViewport/.test(src), 'مفيش قياس لطول الشاشة الظاهرة');
  assert.ok(/classList\.toggle\('kbd'/.test(src), 'مفيش تعليم للصفحة إن الكيبورد مفتوح');
});

ok('التوست الطويل ما يتقصّش', () => {
  assert.ok(/max-width:\s*min\(92vw, 520px\)/.test(css), 'التوست لسه بيتقص');
  assert.ok(/white-space:\s*normal/.test(css), 'النص لسه في سطر واحد');
});

ok('blockSave بتكتب السبب جنب الزرار وتنادي توست طويل', () => {
  assert.ok(/function blockSave\(anchor, msg/.test(src), 'مفيش دالة منع موحّدة');
  const i = src.indexOf('function blockSave(anchor, msg');
  const body = src.slice(i, i + 2400);
  assert.ok(/save-msg/.test(body), 'مفيش صندوق رسالة');
  assert.ok(/insertBefore\(box, btn\)/.test(body), 'الصندوق مش بيتحط جنب الزرار');
  assert.ok(/toast\(msg, TOAST_MS_BLOCK\)/.test(body), 'مش بينادي توست طويل');
  assert.ok(/addEventListener\('input', clearSaveMsg\)/.test(src), 'الرسالة مش بتتشال لما يعدّل');
  assert.ok(/\.save-msg\s*\{/.test(css), 'مفيش ستايل للرسالة');
});

ok('توريد آجل من غير مورد: رسالة جنب الزرار مش توست بيطير', () => {
  const i = src.indexOf("$('#dlvf', root).addEventListener('submit'");
  const body = src.slice(i, i + 6000);
  assert.ok(/blockSave\(e\.target, t\('pur\.supplierRequired'\)\)/.test(body), 'شرط المورد لسه توست');
  assert.ok(/blockSave\(e\.target, 'اكتب عدد الأعواد'\)/.test(body), 'شرط الأعواد لسه توست');
  assert.ok(/blockSave\(e\.target, t\('cur\.noRate'\)\)/.test(body), 'شرط سعر الصرف لسه توست');
});

ok('حذف أمر عليه فاتورة: السبب بيفضل قصاد الزرار', () => {
  assert.ok(/blockSave\(delBtn, `الأمر عليه/.test(src), 'سبب منع الحذف لسه توست بيطير');
});

ok('فاتورة الشراء ومرتجع المورد بيقولوا السبب جنب الزرار', () => {
  const pi = src.indexOf("$('#pif'");
  const pb = src.slice(pi, pi + 8000);
  assert.ok(/blockSave\(e\.target, t\('pur\.supplierRequired'\)\)/.test(pb), 'فاتورة الشراء لسه توست');
  const ri = src.indexOf("$('#pretf'");
  const rb = src.slice(ri, ri + 4000);
  assert.ok(/blockSave\(e\.target, t\('pur\.barsNumber'\)\)/.test(rb), 'مرتجع المورد لسه توست');
});

ok('عملة التوريد ما تختفيش (الاختيار كان بيبان سهم بس)', () => {
  const i = src.indexOf('id="dlvCur"');
  const around = src.slice(Math.max(0, i - 200), i);
  assert.ok(/flex:0 0 96px/.test(around), 'العملة لسه بتتضغط لسهم');
});

ok('حذف التصميم بيقول إنه اتمسح', () => {
  assert.ok(/toast\(t\('design\.deleted'\)\)/.test(src), 'حذف التصميم لسه بيسكت');
});

ok('شيل مستخدم: تأكيد + رسالة', () => {
  assert.ok(/confirmSheet\(t\('users\.removeAsk'\)\)/.test(src), 'شيل المستخدم من غير تأكيد');
  assert.ok(/toast\(t\('users\.removed'\)\)/.test(src), 'شيل المستخدم من غير رسالة');
});

console.log(`\n✓ ${pass} اختبار ناجح (كل زرار بيقول نتيجته)`);
