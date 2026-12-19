// ١) بيانات المثال ما تختلطش بالمستندات الحقيقية: علامة + مسح.
// ٢) تغيير عملة الورشة ما يخليش التكلفة القديمة تطلع «خسارة» بالعملة الجديدة.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

let pass = 0;
const ok = (n, f) => { f(); pass++; console.log('  ✓ ' + n); };
const src = readFileSync(new URL('../app.js', import.meta.url), 'utf8');

// نفس منطق isDemoRecord في app.js
const isDemo = (r) => {
  const id = String((r && r.id) || '');
  return /^demo-/.test(id) || /-demo-/.test(id) || /^demo$/.test(String((r && r.customerId) || ''));
};

ok('معرّفات بيانات المثال بتتعرف', () => {
  assert.equal(isDemo({ id: 'demo-c1' }), true);
  assert.equal(isDemo({ id: 'demo-o1' }), true);
  assert.equal(isDemo({ id: 'demo-inv1' }), true);
  assert.equal(isDemo({ id: 'w1-2026-12-01-demo-w1' }), true);
});

ok('المستندات الحقيقية مش بتتعرف كبيانات مثال', () => {
  assert.equal(isDemo({ id: 'o-mxu12nuk-hodxu' }), false);
  assert.equal(isDemo({ id: 'pinv-abc123-xyz' }), false);
  assert.equal(isDemo({ id: 'ret-9z8y7x' }), false);
});

ok('فيه زرار مسح لبيانات المثال وبيعرض عددها', () => {
  assert.ok(/function clearDemoData\(\)/.test(src), 'مفيش دالة مسح');
  assert.ok(/id="demoClear"/.test(src), 'مفيش زرار في الإعدادات');
  assert.ok(/filter\(isDemoRecord\)/.test(src), 'العدد مش محسوب بعلامة المثال');
});

ok('تغيير العملة بيسجّل إن أسعار التكلفة بالعملة القديمة', () => {
  assert.ok(/s\.costCurrencyNote = \{ from: oldCur, to: newCur/.test(src), 'مفيش تسجيل لتغيير العملة');
});

ok('التكلفة القديمة ما تطلعش ربح/خسارة بعد تغيير العملة', () => {
  assert.ok(/const costStale = !!\(curNote/.test(src), 'مفيش فحص لتقادم أسعار التكلفة');
  assert.ok(/const costKnown = knownByRecord && liveComplete && Number\(o\.costTotal\) > 0 && !costStale;/.test(src), 'الربح لسه بيتحسب بالتكلفة القديمة');
  assert.ok(/staleBanner/.test(src), 'مفيش تنبيه على الشاشة');
});

console.log(`\n✓ ${pass} اختبار ناجح (بيانات المثال + تكلفة العملة)`);
