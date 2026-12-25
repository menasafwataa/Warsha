// قرارات المراجعة البصرية على v621: الربح مقفول في لوحة القيادة زي التقارير،
// رقم الأمر من مصدر واحد، رسالة الموردين مش مكررة، وسنة إعدادات التكلفة لاتينية.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { orderDocLabel } from '../model.js';

let pass = 0;
const ok = (n, f) => { f(); pass += 1; console.log('  ✓ ' + n); };
const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const css = readFileSync(new URL('../styles.css', import.meta.url), 'utf8');

ok('لوحة القيادة بتقفل كارت الربح على الباقة المجانية', () => {
  const dash = app.slice(app.indexOf('function viewDashboard'), app.indexOf('function viewPipeline'));
  assert.ok(/!hasPro\(state\.settings, 'profits'\) && c\.key === 'profit'/.test(dash), 'الكارت مش مقفول');
  assert.ok(/pro\.lockedValue/.test(dash), 'مفيش نص «متاح في النسخة المدفوعة»');
});

ok('نفس البوابة موجودة في التقارير (الاتساق)', () => {
  assert.ok(/hasPro\(state\.settings, 'profits'\)/.test(app), 'التقارير مش بتتحقق من الباقة');
});

ok('رقم الأمر من دالة واحدة', () => {
  assert.equal(orderDocLabel({ id: 'demo-o1' }), '\u200E#o1');
  assert.equal(orderDocLabel('demo-o2'), '\u200E#o2');
  // نفس شكل قايمة الأوامر: آخر جزء من المعرّف — الشاشات كلها رقم واحد
  assert.equal(orderDocLabel({ id: 'o-egp' }), '\u200E#egp');
  // الرقم المسلسل بيتقدّم على أي شكل تاني (ده اللي قايمة الأوامر بتعرضه)
  assert.equal(orderDocLabel({ id: 'o-egp', number: 18 }), '#18');
  // اسم مفيد محفوظ على الأمر بيفضل زي ما هو
  assert.equal(orderDocLabel({ id: 'o1', label: 'أمر ١' }), 'أمر ١');
  // معرّف خام مكتوب كـlabel مايتعرضش
  assert.equal(orderDocLabel({ id: 'o1', label: 'o1' }), '\u200E#o1');
  assert.equal(orderDocLabel({ id: 'demo-o1', label: 'demo-o1' }), '\u200E#o1');
});

ok('كل الشاشات بتستخدم نفس الدالة (مفيش label || id)', () => {
  for (const f of ['bench.js', 'glassorders.js', 'waste.js', 'stageguide.js']) {
    const src = readFileSync(new URL('../' + f, import.meta.url), 'utf8');
    assert.ok(/orderDocLabel/.test(src), f + ' مش بيستخدم الدالة المشتركة');
    assert.ok(!/order\.label \|\| order\.id|o\.label \|\| o\.id|r\.label \|\| r\.orderId/.test(src), f + ' لسه بيعرض معرّف خام');
  }
});

ok('رسالة الموردين مش بتطلع مرتين لما مفيش موردين', () => {
  const sup = app.slice(app.indexOf('function viewSuppliers'), app.indexOf('function viewSupplierNew'));
  assert.ok(/if \(!list\.length\) return '';/.test(sup), 'لسه بتطلع مع «مفيش موردين لسه»');
});

ok('سنة إعدادات التكلفة لاتينية', () => {
  const cs = readFileSync(new URL('../costsettings.js', import.meta.url), 'utf8');
  assert.ok(!/٢٠٢٦/.test(cs), 'لسه فيه ٢٠٢٦ عربي-هندي في إعدادات التكلفة');
  assert.ok(/ديسمبر 2026/.test(cs), 'السنة مش لاتينية');
});

ok('شبكة الرئيسية عمودين تحت 460px (٤ كروت من غير سطر فاضي)', () => {
  assert.ok(/@media \(max-width: 460px\) \{ \.artgrid\.small \{ grid-template-columns: repeat\(2, 1fr\); \} \}/.test(css), 'مفيش قاعدة العمودين');
});

console.log(`\n✓ ${pass} اختبار ناجح (قرارات المراجعة البصرية)`);
