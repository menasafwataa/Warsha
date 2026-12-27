// دالة مساعدة بتتعرّف جوه دالة تانية = الشاشة بتضرب بـ«X is not defined» على اللايف
// (حصل مع orderLabel في v614: التعريف دخل جوه workshopMonthProfit والتستات الساكنة عدّت).
// القاعدة: الدوال المشتركة بتتعرّف في أول السطر (مستوى الملف)، مش جوّه دالة.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
let pass = 0;
const ok = (n, f) => { f(); pass += 1; console.log('  ✓ ' + n); };

const shared = ['orderLabel', 'estimateBadge', 'estimateBannerHtml', 'orderDocNo', 'esc'];
for (const name of shared) {
  ok(`${name} معرّفة على مستوى الملف`, () => {
    assert.ok(new RegExp('^function ' + name + '\\(', 'm').test(app), `${name} مش معرّفة في أول السطر`);
    assert.ok(!new RegExp('\\n[ \\t]+function ' + name + '\\(', 'm').test(app), `${name} معرّفة كمان جوه دالة`);
  });
}

ok('الدوال المشتركة معرّفة قبل أول شاشة (مفيش استخدام جوه شاشة قبل التعريف)', () => {
  const firstView = app.search(/^function view[A-Za-z]+\(/m);
  assert.ok(firstView > 0, 'مفيش شاشات؟');
  for (const name of ['orderLabel', 'estimateBadge', 'estimateBannerHtml']) {
    const at = app.search(new RegExp('^function ' + name + '\\(', 'm'));
    assert.ok(at > 0 && at < firstView, `${name} بعد أول شاشة`);
  }
});

ok('curLabel معرّفة ومصدّرة من model.js', () => {
  const model = readFileSync(new URL('../model.js', import.meta.url), 'utf8');
  assert.ok(/^export (?:function|const) curLabel\b/m.test(model), 'curLabel مش مصدّرة من model.js');
});

console.log(`\n✓ ${pass} اختبار ناجح (نطاق الدوال)`);
