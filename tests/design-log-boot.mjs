// إصدارات التصميم: الشاشة لازم تلاقي اللي متخزن. العلّة كانت إن سجل الإصدارات
// بيتحمّل بعد أول رسم ومن غير await، فالشاشة تقول «0 إصدارات» والمخزن فيه ٣.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

let pass = 0;
const ok = (n, f) => { f(); pass += 1; console.log('  ✓ ' + n); };
const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');

const bootStart = app.indexOf('async function boot()');
// نهاية الدالة: أول قوس مقفول في أول السطر بعد بدايتها
const bootEnd = app.indexOf('\n}\n', bootStart);
const boot = app.slice(bootStart, bootEnd > bootStart ? bootEnd : bootStart + 20000);

ok('سجل الإصدارات بيتحمّل قبل أول رسم', () => {
  const load = boot.indexOf('await loadDesignLog()');
  const firstRoute = boot.indexOf('\n  route();');
  assert.ok(load !== -1, 'مفيش await لتحميل سجل الإصدارات في boot');
  assert.ok(firstRoute !== -1, 'مفيش route في boot');
  assert.ok(load < firstRoute, 'السجل بيتحمّل بعد الرسم — الشاشة هتقول ٠');
});

ok('الخطوط (pipeline) بتتحمّل قبله برضه', () => {
  const leads = boot.indexOf('await loadLeads()');
  const firstRoute = boot.indexOf('\n  route();');
  assert.ok(leads !== -1 && leads < firstRoute, 'الخطوط بتتحمّل بعد الرسم');
});

ok('مفيش تحميل مكرر بعد الرسم', () => {
  assert.equal(boot.split('loadDesignLog()').length - 1, 1, 'السجل بيتحمّل أكتر من مرة في boot');
});

ok('مفتاح الكتابة هو نفسه مفتاح القراءة', () => {
  // كل الكتابة والقريّة بيمروا على designLogKey() — مفيش مفتاح مكتوب بالإيد
  assert.ok(/const designLogKey = \(\) => `designLog:\$\{wid\(\)\}`/.test(app), 'مفتاح السجل مش موحّد');
  const rawKeys = [...app.matchAll(/'designLog:[^']*'/g)].map((m) => m[0]);
  assert.deepEqual(rawKeys, [], 'فيه مفتاح designLog مكتوب بالإيد: ' + rawKeys.join(', '));
});

console.log(`\n✓ ${pass} اختبار ناجح (إصدارات التصميم)`);
