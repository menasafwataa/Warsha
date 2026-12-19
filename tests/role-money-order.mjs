// الفني وأمين المخزن بيفتحوا أمر الشغل — بس من غير أسعار
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { canAccess } from '../access.js';

const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
let pass = 0;
const ok = (n, f) => { f(); pass++; console.log('  ✓ ' + n); };

ok('الفني وأمين المخزن بيفتحوا الأمر', () => {
  assert.ok(canAccess('tech', '/order/o-1'), 'الفني مش بيفتح الأمر');
  assert.ok(canAccess('store', '/order/o-1'), 'أمين المخزن مش بيفتح الأمر');
});

ok('الفني وأمين المخزن مش بيشوفوا التحصيل (مرجع الفلوس)', () => {
  assert.equal(canAccess('tech', '/collections'), false);
  assert.equal(canAccess('store', '/collections'), false);
});

ok('شاشة الأمر بتحجب سعر المتر والإجمالي والعربون على غير المالك', () => {
  const fn = app.slice(app.indexOf('function viewOrder('), app.indexOf('function viewOrder(') + 60000);
  assert.ok(/const canSeeMoney = moneyVisible\(\);/.test(fn), 'مفيش بوابة فلوس في شاشة الأمر');
  assert.ok(/\$\{canSeeMoney \? `<b>/.test(fn), 'الإجمالي بيتعرض لكل الأدوار');
  assert.ok(/const price = canSeeMoney \?/.test(fn), 'سعر المتر بيتعرض لكل الأدوار');
  assert.ok(/\$\{!canSeeMoney \? `<p class="note"[^`]*ord\.moneyHidden/.test(fn), 'مفيش تنبيه إن الأسعار متخفية');
  assert.ok(/canSeeMoney \? \(o\.extraLines \|\| \[\]\)/.test(fn), 'البنود الإضافية بأسعارها ظاهرة');
});

console.log(`\n✓ ${pass} اختبار ناجح (فلوس الأدوار في الأمر)`);
