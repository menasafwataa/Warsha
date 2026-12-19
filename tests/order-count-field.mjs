// «العدد» في أمر الشغل: خانة واحدة بس، والوحدة الفاضية مش بتتحفظ.
// العيب اللي اتصلح: كارتين كان فيهم data-field="count" لنفس الوحدة، وsyncFromDom بيمشي
// بالترتيب فالتاني كان بيرجّع العدد ١ — ٣ شبابيك كانوا بيتحسبوا واحدة.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { computeOrder } from '../model.js';
import { DEFAULT_SETTINGS } from '../settings.js';

let pass = 0;
const ok = (n, f) => { f(); pass++; console.log('  ✓ ' + n); };
const src = readFileSync(new URL('../app.js', import.meta.url), 'utf8');

ok('خانة «العدد» مكتوبة مرة واحدة في شاشة الأمر', () => {
  const hits = src.match(/data-field="count"/g) || [];
  assert.equal(hits.length, 1, `فيه ${hits.length} خانة بعدد — syncFromDom هياخد الأخيرة ويمسح اللي المستخدم كتبه`);
});

ok('الحفظ بيستبعد الوحدة اللي من غير مقاس', () => {
  assert.ok(/const fullUnits = \(draft\.units \|\| \[\]\)\.filter\(/.test(src), 'مفيش استبعاد للوحدة الفاضية قبل الحفظ');
  assert.ok(/orderRecord\(\{ \.\.\.saveDraftDoc/.test(src), 'الحفظ بياخد المسودة قبل الاستبعاد');
});

ok('العدد ٣ بيضاعف الأمر تلاتة (نفس محرك الحساب)', () => {
  const ps = Object.keys(DEFAULT_SETTINGS.profileSystems || {})[0];
  const base = {
    material: 'aluminium', customer: { name: 'ورشة' }, pricePerM2: 3000, extras: [],
    units: [{ id: 'u1', system: 'sliding', widthCm: 100, heightCm: 100, leaves: 2, profileSystem: ps, color: 'أبيض', count: 1 }]
  };
  const one = computeOrder(base, DEFAULT_SETTINGS);
  const three = computeOrder({ ...base, units: [{ ...base.units[0], count: '3' }] }, DEFAULT_SETTINGS);
  assert.equal(one.total, 3000);
  assert.equal(three.total, 9000);
  assert.equal(three.lines[0].count, 3);
});

ok('الوحدة الفاضية مش بتدخل الحساب ومش بتعمل سطر', () => {
  const ps = Object.keys(DEFAULT_SETTINGS.profileSystems || {})[0];
  const draft = {
    material: 'aluminium', customer: { name: 'ورشة' }, pricePerM2: 3000, extras: [],
    units: [
      { id: 'u1', system: 'sliding', widthCm: 100, heightCm: 100, leaves: 2, profileSystem: ps, color: 'أبيض', count: 3 },
      { id: 'u2', system: 'sliding', widthCm: '', heightCm: '', leaves: 2, profileSystem: ps, color: 'أبيض', count: 1 }
    ]
  };
  const full = draft.units.filter((u) => Number(u.widthCm) > 0 && Number(u.heightCm) > 0);
  const c = computeOrder({ ...draft, units: full }, DEFAULT_SETTINGS);
  assert.equal(c.lines.length, 1);
  assert.equal(c.total, 9000);
});

console.log(`\n✓ ${pass} اختبار ناجح (خانة العدد في أمر الشغل)`);
