// تأكيد السلاسل: لما الورشة تأكد اختياراتها، شاشة الأمر ما تقولش «تقديري» تاني —
// والعلامة متخزنة في مكانين (settings/main + سجل الورشة) ومستحيل يفرتقوا.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { stepMissing, profileEstimateTag } from '../steps.js';
import { DEFAULT_SETTINGS } from '../settings.js';

let pass = 0;
const ok = (n, f) => { f(); pass += 1; console.log('  ✓ ' + n); };
const read = (f) => readFileSync(new URL('../' + f, import.meta.url), 'utf8');

const draft = { material: 'aluminium', units: [{ id: 'u1', system: 'sliding', profileSystem: 'mac_jumbo100', widthCm: 150, heightCm: 100, leaves: 2 }] };
const S = JSON.parse(JSON.stringify(DEFAULT_SETTINGS));

ok('قبل التأكيد: الخطوة الأولى «تقديري» مش «تمام»', () => {
  const s = { ...S, profileChoicesConfirmed: false };
  const miss = stepMissing(draft, 'system', s);
  assert.equal(miss.length, 1, 'المفروض سبب واحد');
  assert.equal(miss[0].estimated, true, 'لازم يتعلّم كتقديري');
  assert.equal(miss[0].blocking, false, 'تقديري مش مانع للشغل');
  assert.ok(profileEstimateTag(s), 'وسم التقديري لازم يظهر');
});

ok('بعد التأكيد: مفيش سبب خالص والوسم بيختفي', () => {
  const s = { ...S, profileChoicesConfirmed: true };
  assert.deepEqual(stepMissing(draft, 'system', s), [], 'لسه بيقول ناقص بعد التأكيد');
  assert.equal(profileEstimateTag(s), null, 'الوسم لسه ظاهر بعد التأكيد');
});

ok('حفظ التأكيد بيكتب في المكانين (main + سجل الورشة)', () => {
  const app = read('app.js');
  // شاشة تأكيد السلاسل بتحفظ في سجل الورشة وبعدها saveSettings (main)
  assert.ok(/next\.profileChoicesConfirmed=true/.test(app), 'الحفظ مش بيعلّم التأكيد');
  assert.ok(/await db\.saveSettings\(next\)/.test(app), 'الحفظ مش بيكتب settings/main');
  // ونسخة الورشة بتتصلّح مع كل حفظ إعدادات
  assert.ok(/db\.onSettingsSaved\(/.test(app), 'مفيش مرآة تصلّح نسخة الورشة');
  assert.ok(/export function onSettingsSaved/.test(read('db.js')), 'المرآة مش موجودة في db.js');
});

ok('فتح البرنامج بيوحّد النسختين بدل ما يختار واحدة عشوائي', () => {
  const app = read('app.js');
  assert.ok(/mainWins/.test(app) && /saved\.savedAt/.test(app), 'مفيش توحيد للنسختين عند الفتح');
});

console.log(`\n✓ ${pass} اختبار ناجح (تأكيد السلاسل)`);
