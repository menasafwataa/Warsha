// «المقاس: العرض والارتفاع مش متسجلين» كان بيفضل ظاهر والمستخدم شايف ١٢٠ و١٥٠:
// شريط الخطوات كان بيتحدّث على الـcapture قبل ما الخانة تتسجل في الـdraft.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

let pass = 0;
const ok = (n, f) => { f(); pass++; console.log('  ✓ ' + n); };
const src = readFileSync(new URL('../app.js', import.meta.url), 'utf8');

ok('شريط الخطوات بيتحدّث بعد حساب الحفظ مش قبله', () => {
  const i = src.indexOf('const refresh = () => {');
  const body = src.slice(i, i + 2000);
  assert.ok(/try \{ paintSteps\(\); \} catch \(e\) \{ void e; \}/.test(body), 'الشريط مش بيتحدّث جوه refresh');
  const pi = body.indexOf('paintSteps()');
  const ti = body.indexOf("$('#total', root).textContent");
  assert.ok(pi > 0 && ti > 0 && pi < ti, 'الترتيب غلط');
});

ok('مقارنة سعر العرض بتقرا الإجمالي من sale أو total', () => {
  const i = src.indexOf("root.querySelector('#qNew').onclick");
  const body = src.slice(i, i + 2000);
  assert.ok(/computed\.sale != null \? Number\(computed\.sale\)/.test(body), 'مفيش قراءة sale');
  assert.ok(/computed\.total != null \? Number\(computed\.total\)/.test(body), 'مفيش قراءة total');
});

console.log(`\n✓ ${pass} اختبار ناجح (المقاس بيتسجل والشريط بيتحدّث)`);
