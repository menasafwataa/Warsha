// رقم سالب على ورقة بتتسلّم لعميل أو مورد = مرفوض في أي حالة.
// القاعدة: أي حفظ لإجمالي صفر أو أقل يترفض برسالة واضحة — الفاتورة، مرتجع الشراء، مرتجع البيع.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const i18n = readFileSync(new URL('../i18n.js', import.meta.url), 'utf8');
let pass = 0;
const ok = (n, f) => { f(); pass += 1; console.log('  ✓ ' + n); };

ok('مفيش فاتورة بإجمالي صفر أو سالب تتكتب في المخزن', () => {
  const at = app.indexOf('async function putInvoiceWithNumber');
  assert.ok(at > 0, 'putInvoiceWithNumber مش موجودة');
  const body = app.slice(at, at + 900);
  assert.ok(/!\(Number\(rec && rec\.total\) > 0\)/.test(body), 'مفيش حارس على الإجمالي');
  assert.ok(/inv\.needTotal/.test(body), 'مفيش رسالة للمستخدم');
  assert.ok(/rec\.adjustmentOf/.test(body), 'ورقة الفرق (إشعار دائن) لازم تفضل مسموحة');
});

ok('مرتجع الشراء بيرفض صفر عود وصفر قيمة', () => {
  const at = app.indexOf("if (!(bars > 0)) { blockSave");
  assert.ok(at > 0, 'مفيش حارس على عدد الأعواد');
  assert.ok(/pur\.needBars/.test(app), 'مفيش رسالة لعدد الأعواد');
  assert.ok(/!\(Number\(rec\.amount\) > 0\)/.test(app), 'مفيش حارس على قيمة المرتجع');
  assert.ok(/pur\.needAmount/.test(app), 'مفيش رسالة لقيمة المرتجع');
});

ok('مرتجع البيع بيرفض مبلغ صفر', () => {
  assert.ok(/ret\.needAmount/.test(app), 'مرتجع البيع مفيهوش رسالة للمبلغ الصفر');
  const at = app.indexOf("const amt=num(enteredAmount);");
  assert.ok(at > 0, 'مفيش فحص للمبلغ في مرتجع البيع');
});

ok('أمر الشغل بيتوقف لو السعر مش متسجل (ومفيش إجمالي صفر)', () => {
  const at = app.indexOf('function blockSave');
  assert.ok(at > 0, 'blockSave مش موجودة');
  assert.ok(/no-price/.test(app), 'مفيش وقف للسعر الناقص');
  assert.ok(/ord\.needPrice|مفيش سعر/.test(app), 'مفيش رسالة سعر ناقص');
});

ok('الرسائل موجودة بالعربي والإنجليزي', () => {
  for (const k of ['inv.needTotal', 'pur.needBars', 'pur.needAmount']) {
    assert.equal(i18n.split(`'${k}'`).length - 1, 2, `المفتاح ${k} مش في اللغتين`);
  }
});

ok('ورقة الفرق اسمها «إشعار دائن» على الشاشة وعلى الورق', () => {
  assert.ok(/inv\.creditHeader/.test(app), 'عنوان الشاشة لسه «فاتورة»');
  assert.ok(/inv\.creditTitle/.test(app), 'الورق مفيهوش سطر «إشعار دائن»');
  assert.ok(/inv\.creditNoLabel/.test(app), 'رقم الورقة لسه «رقم الفاتورة»');
  for (const k of ['inv.creditTitle', 'inv.creditHeader', 'inv.creditNoLabel']) {
    assert.equal(i18n.split(`'${k}'`).length - 1, 2, `المفتاح ${k} مش في اللغتين`);
  }
});

ok('تحذير كود الاسترجاع موجود في مكانين وباللغتين', () => {
  assert.ok(/own\.recoveryWarn/.test(app), 'مفيش تحذير في كارت الكود');
  assert.ok(/acc\.recoveryWarnLock/.test(app), 'مفيش تحذير على شاشة القفل');
  for (const k of ['own.recoveryWarn', 'acc.recoveryWarnLock']) {
    assert.equal(i18n.split(`'${k}'`).length - 1, 2, `المفتاح ${k} مش في اللغتين`);
  }
  const warn = i18n.match(/'own\.recoveryWarn': '([^']+)'/)[1];
  assert.ok(/مرة واحدة/.test(warn) && /مسح بيانات المتصفح/.test(warn), 'التحذير مش بيقول النتيجة');
});

console.log(`  ${pass} checks`);
