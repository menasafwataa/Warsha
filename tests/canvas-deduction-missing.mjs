// التخصيم الناقص: سبب منظم (قطاع/نوع/درف/الأربعة أرقام) + الشاشة بتقول الناقص وتوديه مكانه.
import { readFileSync } from 'node:fs';
import assert from 'node:assert';
import { buildItem } from '../geometry.js';
import { computeOrder, emptyDraft } from '../model.js';
import { DEFAULT_SETTINGS } from '../settings.js';

const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
let n = 0;
const ok = (m) => { n += 1; console.log('✓ ' + m); };
const S = JSON.parse(JSON.stringify(DEFAULT_SETTINGS));
const kitchenUnit = (profileSystem) => ({
  id: 'k1', system: 'kitchen', kind: 'door', widthCm: 60, heightCm: 85, tier: 'base',
  wall: 1, leaves: 1, drawers: 0, color: 'أبيض', opensFrom: 'right', profileSystem
});

// ١) قطاع مطابخ من غير تخصيم: الخطأ شايل السبب منظم
let err = null;
try { buildItem(kitchenUnit('mac_jumbo100'), S); } catch (e) { err = e; }
assert.ok(err, 'المفروض يرمي خطأ');
assert.ok(err.missingDeduction, 'الخطأ مش شايل missingDeduction');
assert.equal(err.missingDeduction.systemKey, 'mac_jumbo100');
assert.equal(err.missingDeduction.type, 'kitchen');
assert.equal(err.missingDeduction.leaves, 1);
assert.deepEqual(err.missingDeduction.need, ['عرض الضلفة', 'ارتفاع الضلفة', 'عرض الزجاج', 'ارتفاع الزجاج']);
ok('السبب منظم: قطاع + نوع + عدد درف + الأربعة أرقام');

// ٢) القطاع المؤهل بيسعّر من غير أي خطوة
const priced = computeOrder({ ...emptyDraft(null, 'aluminium'), customer: { name: 'ع' }, units: [kitchenUnit('monia25')] }, S);
// القطاع المؤهل بيتحسب من غير خطأ تخصيم — لكن لو تكلفته ناقصة (وزن المتر مش مسجل)
// مفيش سعر مقترح: رقم مبني على تكلفة ناقصة بيترجع ويتحفظ كسعر.
assert.ok(!priced.error, 'القطاع المؤهل طلّع خطأ: ' + priced.error);
assert.equal(priced.total, null, 'تكلفة ناقصة = مفيش سعر مقترح، مش رقم');
assert.equal(priced.cost && priced.cost.known, false, 'التكلفة لازم تكون معلّمة ناقصة');
assert.equal(priced.error, null);
ok('القطاع المؤهل بيسعّر لوحده (' + priced.total + ' ج)');

// ٣) computeOrder بيمرّر السبب للشاشة
const failed = computeOrder({ ...emptyDraft(null, 'aluminium'), customer: { name: 'ع' }, units: [kitchenUnit('mac_jumbo100')] }, S);
assert.ok(failed.missingDeduction, 'computeOrder مش بيمرّر السبب');
assert.equal(failed.missingDeduction.systemKey, 'mac_jumbo100');
ok('computeOrder بيمرّر السبب للشاشة');

// ٤) الشاشة: حاسبة التخصيم بتقول الناقص وتفتح كارت القطاع فاضي — وشاشة التصميم مالهاش تخصيم
assert.ok(/function missingHtml\(/.test(app), 'مفيش كارت للناقص');
assert.ok(/calc\.missingFill/.test(app), 'الشاشة مش بتشرح الناقص');
assert.ok(/calcAddMissing/.test(app), 'مفيش زرار يزوّد القطاع الناقص');
assert.ok(!/id="selSystem"/.test(app), 'شاشة التصميم لسه فيها اختيار قطاع');
ok('حاسبة التخصيم بتقول الناقص وتوديه على قطاعه');

// ٥) ومفيش رقم مخترع: القطاع غير المؤهل ما بيرجّعش إجمالي
assert.equal(failed.total, 0);
assert.ok(failed.error, 'المفروض يفضل خطأ مش رقم');
ok('القطاع غير المؤهل: مفيش إجمالي مخترع');

console.log(`\n${n} اختبار ناجح (التخصيم الناقص)`);
