// استيراد الأصناف كان بيكتب في settings.accessories والشاشة بتقرا
// settings.accessoryCatalog — فالمعاينة تظهر، والتأكيد يتدوس، والشاشة تقول نفس العدد.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { catalogOf, upsertItem } from '../accessories.js';

let pass = 0;
const ok = (n, f) => { f(); pass++; console.log('  ✓ ' + n); };
const src = readFileSync(new URL('../app.js', import.meta.url), 'utf8');

ok('الاستيراد بيكتب في الكتالوج اللي الشاشة بتقراه', () => {
  const i = src.indexOf('const go = root.querySelector(\'#imGo\')');
  assert.ok(i > 0, 'زرار الاستيراد مش موجود');
  const body = src.slice(i, i + 3000);
  assert.ok(/catalogOf\(state\.settings\)/.test(body), 'الاستيراد مش بيقرا كتالوج الإكسسوار');
  assert.ok(/upsertItem\(state\.settings/.test(body), 'الاستيراد مش بيكتب بالدالة الرسمية للكتالوج');
  assert.ok(!/state\.settings\.accessories = next/.test(body), 'لسه بيكتب في القايمة التانية');
});

ok('upsertItem بيضيف صنف جديد للكتالوج', () => {
  const settings = {};
  upsertItem(settings, { name: 'صنف اختبار', unit: 'قطعة', price: 100, code: 'T1' });
  assert.equal(catalogOf(settings).length, 1);
  upsertItem(settings, { name: 'صنف تاني', unit: 'قطعة', price: 50 });
  assert.equal(catalogOf(settings).length, 2);
});

console.log(`\n✓ ${pass} اختبار ناجح (استيراد الأصناف بيكتب فعلًا)`);
