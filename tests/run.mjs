// اختبارات الحساب: أرقام الجداول الموثقة، ومحرك القص، والتكلفة.
// بتتشغل بـ: node tests/run.mjs
import { DEFAULT_SETTINGS } from '../settings.js';
import { buildItem } from '../geometry.js';
import { quote, buildAny } from '../cost.js';
import { nest } from '../nesting.js';
import { equationLines, basisNote } from '../equations.js';
import { toRules, tableFor, deductionFor, bySystem, SOURCES } from '../deductions.js';
import { materialsReport } from '../matreport.js';
import { computeOrder, defaultUnit, emptyDraft } from '../model.js';

let pass = 0;
const fails = [];
const ok = (cond, name, extra = '') => { if (cond) pass++; else fails.push(name + (extra ? ' — ' + extra : '')); };
const near = (a, b, tol = 1.01) => Math.abs(Number(a) - Number(b)) <= tol;
const eq = (a, b, name) => ok(near(a, b), name, `متوقع ${b}، طلع ${a}`);
const S = () => JSON.parse(JSON.stringify(DEFAULT_SETTINGS));

const cut = (system, ps, leaves, W, H, extra = {}) => buildItem({
  system, widthCm: W, heightCm: H, leaves, profileSystem: ps, glass: 'سنجل 6', color: 'أبيض', ...extra
}, S());

// ===== 1. جدول الجامبو 100 (MAC) عند حلق 1200 × 1200 =====
{
  const b = cut('sliding', 'mac_jumbo100', 2, 120, 120);
  eq(b.leaves[0].wCm * 10, 596.5, 'جامبو 2 درفة — عرض الضلفة (L − 7) / 2');
  eq(b.leaves[0].hCm * 10, 1116, 'جامبو 2 درفة — ارتفاع الضلفة H − 84');
  eq(b.glassPanels[0].wCm * 10, 452.5, 'جامبو 2 درفة — عرض الزجاج (L − 295) / 2');
  eq(b.glassPanels[0].hCm * 10, 972, 'جامبو 2 درفة — ارتفاع الزجاج H − 228');
}
{
  const b = cut('sliding', 'mac_jumbo100', 3, 120, 120);
  eq(b.leaves[0].wCm * 10, 423.3, 'جامبو 3 درف — عرض الضلفة (L + 70) / 3');
  eq(b.glassPanels[0].wCm * 10, 279.3, 'جامبو 3 درف — عرض الزجاج (L − 362) / 3');
  eq(b.leaves[0].hCm * 10, 1116, 'جامبو 3 درف — الارتفاع ثابت H − 84');
}
{
  const b = cut('sliding', 'mac_jumbo100', 4, 120, 120);
  eq(b.leaves[0].wCm * 10, 315, 'جامبو 4 درف — عرض الضلفة (L + 60) / 4');
  eq(b.glassPanels[0].wCm * 10, 171, 'جامبو 4 درف — عرض الزجاج (L − 516) / 4');
  ok(b.leaves.length === 4, 'جامبو 4 درف — عدد الضلف فعلاً 4');
}
{
  const b = cut('sliding', 'mac_jumbo100', 6, 120, 120);
  eq(b.leaves[0].wCm * 10, 235.7, 'جامبو 6 درف — عرض الضلفة (L + 214) / 6');
  eq(b.glassPanels[0].wCm * 10, 91.7, 'جامبو 6 درف — عرض الزجاج (L − 650) / 6');
}

// ===== 2. السوناتا 45 (MAC): مفصلي وباب =====
{
  const b = cut('casement', 'mac_sonata45', 1, 120, 120);
  eq(b.leaves[0].wCm * 10, 1158, 'سوناتا مفصلي درفة — L − 42');
  eq(b.leaves[0].hCm * 10, 1158, 'سوناتا مفصلي درفة — H − 42');
  eq(b.glassPanels[0].wCm * 10, 1059, 'سوناتا مفصلي درفة — زجاج L − 141');
  eq(b.glassPanels[0].hCm * 10, 1059, 'سوناتا مفصلي درفة — زجاج H − 141');
}
{
  const b = cut('casement', 'mac_sonata45', 2, 120, 120);
  eq(b.leaves[0].wCm * 10, 577, 'سوناتا مفصلي درفتين — (L − 46) / 2');
  eq(b.leaves[0].hCm * 10, 1158, 'سوناتا مفصلي درفتين — H − 42');
  eq(b.glassPanels[0].wCm * 10, 478, 'سوناتا مفصلي درفتين — زجاج (L − 244) / 2');
  eq(b.glassPanels[0].hCm * 10, 1059, 'سوناتا مفصلي درفتين — زجاج H − 141');
}
{
  const X=S(); const row=X.profileSystems.mac_sonata45.rules.door[1];
  let blocked=false;try{cut('door','mac_sonata45',1,100,220);}catch(e){blocked=/ناقص مقاس الزجاج/.test(e.message)&&/سوناتا/.test(e.message);}
  ok(blocked,'لا قياس زجاج لباب السوناتا من غير أرقام الورشة');
  row.glassW={base:'sashW',offset:-2};row.glassH={base:'sashH',offset:-2};
  const b=buildItem({system:'door',profileSystem:'mac_sonata45',leaves:1,widthCm:100,heightCm:220},X);
  eq(b.leaves[0].wCm * 10, 895, 'سوناتا باب — الضلفة L − 105');
  eq(b.leaves[0].hCm * 10, 2139.5, 'سوناتا باب — الضلفة H − 60.5');
  ok(b.pieces.some((p) => p.role === 'kick'), 'باب — فيه كعب');
  ok(b.pieces.filter((p) => p.role === 'frame').reduce((a, p) => a + p.count, 0) === 3, 'باب — الحلق 3 جوانب (باب مش 4)');
}

// ===== 3. الجدول لكل نظام: كل قطاع بيشاور على جدوله =====
{
  const S2 = S();
  ok(deductionFor(S2.profileSystems.mac_jumbo100, 'sliding').id === 'jumbo100', 'الجامبو بياخد جدول الجامبو');
  ok(deductionFor(S2.profileSystems.mac_sonata45, 'casement').id === 'sonata45', 'السوناتا مفصلي بياخد جدول المفصلي');
  ok(deductionFor(S2.profileSystems.mac_sonata45, 'door').id === 'sonata45_door', 'السوناتا باب بياخد جدول الباب');
  ok(deductionFor(S2.profileSystems.ps_small, 'sliding').id === 'ps_small', 'PS صغير بياخد جدوله المجتمعي');
  ok(deductionFor(S2.profileSystems.ps_kitchen18, 'kitchen') === null, 'المطبخ مالوش جدول منشور — مفيش جدول بيتطبق عليه');
  ok(bySystem('mac_sonata45').length === 4, 'السوناتا فيها جدولين (مفصلي + باب) تحت نظام واحد');
  ok(!S2.defaultProfileSystemByType.sliding, 'السحّاب ملوش قطاع افتراضي من غير اختيار');
  ok(!S2.defaultProfileSystemByType.door, 'الباب ملوش قطاع افتراضي من غير اختيار');
}

// ===== 4. أرقام مينا القديمة بقت نظام مخصص، مش الافتراضي =====
{
  const S2 = S();
  ok(S2.profileSystems.mena_custom.rules.sliding['2'].sashW.postAdd === -0.6, 'نظام مينا — (العرض ÷ 2) − 6 مم (طرح بعد القسمة)');
  ok(S2.profileSystems.mena_custom.rules.sliding['4'].sashW.preAdd === 0.5, 'نظام مينا — + 5 مم قبل القسمة');
  ok(S2.profileSystems.ps_small.rules.sliding['2'].sashW.offset === 0, 'PS صغير رجع لجدوله: L / 2');
  ok(S2.profileSystems.ps_small.rules.sliding['4'].sashW.offset === 5.8, 'PS صغير رجع لجدوله: (L + 58) / 4');
  const b = cut('sliding', 'mena_custom', 2, 150, 100);
  eq(b.leaves[0].wCm * 10, 744, 'نظام مينا — ضلفة 150 × 100 = 744 مم');
}

// ===== 5. المطبخ: عرف ورش، ومكتوب كده =====
{
  const S2 = S();
  const r = S2.profileSystems.ps_kitchen18.rules.kitchen['1'];
  ok(r.source === 'practice', 'المطبخ مسجّل «عرف ورش»');
  ok(SOURCES[r.source].label === 'عرف ورش', 'التسمية على الشاشة: عرف ورش');
  for(const k of ['sashW','sashH','glassW','glassH'])delete r[k].estimated; // synthetic workstation inputs
  const b = buildItem({system:'kitchen',profileSystem:'ps_kitchen18',leaves:1,widthCm:60,heightCm:80},S2);
  ok(b.leaves.length === 1, 'وحدة مطبخ درفة واحدة بتتحسب');
}

// ===== 6. المعادلة المكتوبة على الشاشة بالمليمتر =====
{
  const S2 = S();
  const lines = equationLines(S2.profileSystems.mac_jumbo100, 'sliding', 2);
  const text = lines.map((l) => l.text).join(' | ');
  ok(text.includes('− 7 مم'), 'المعادلة بتكتب − 7 مم (مش − 0٫7)', text);
  ok(text.includes('÷ 2'), 'المعادلة فيها القسمة على 2', text);
  ok(lines[0].offsetMm === -7, 'الإزاحة المعروضة بالمليمتر', String(lines[0].offsetMm));
  ok(basisNote({ basis: 'frame' }).includes('من الحلق'), 'سطر الأساس بيقول الخصم من الحلق');
  ok(basisNote({ basis: 'opening', frameGrowMm: 116 }).includes('116'), 'سطر الأساس للفتحة بيقول الزيادة');
}

// ===== 7. الوزن من الكتالوج =====
{
  const S2 = S();
  const b = buildAny({ system: 'sliding', widthCm: 120, heightCm: 120, leaves: 2, profileSystem: 'mac_jumbo100', glass: 'سنجل 6', color: 'أبيض' }, S2);
  ok(b.kind === 'pieces', 'الجامبو بيرجع قطع مش ألواح');
  const ps = S2.profileSystems.mac_jumbo100;
  ok(ps.weights.frame === 1.793 && ps.weights.sash === 1.415, 'أوزان الجامبو من الكتالوج');
}

// ===== 8. القص والتوزيع على الأعواد =====
{
  const res = nest([{ lengthMm: 2900, count: 4 }], { lengthMm: 6000, kerfMm: 4, endTrimMm: 10, minOffcutMm: 300 });
  ok(res.barCount === 2, '4 قطع 2900 مم على عود 6 م = عودين', String(res.barCount));
  ok(res.offcutsMm.length === 2 && res.offcutsMm[0] > 0, 'بواقي القص بتتسجل', JSON.stringify(res.offcutsMm));
}

// ===== 9. تقرير المواد: أعواد وكيلو لكل قطاع =====
{
  const S2 = S();
  const rep = materialsReport({
    units: [{ id: 'u1', system: 'sliding', widthCm: 120, heightCm: 120, count: 1, leaves: 2, profileSystem: 'mac_jumbo100', glass: 'سنجل 6', color: 'أبيض' }]
  }, S2);
  ok(rep.groups.length > 0, 'تقرير المواد فيه مجموعات');
  ok(rep.totals.bars > 0, 'تقرير المواد حسب أعواد', String(rep.totals.bars));
  ok(rep.totals.kg > 0, 'تقرير المواد حسب كيلو من وزن الكتالوج', String(rep.totals.kg));
}

// ===== 10. سعر العميل لسه شغال على النظام الجديد =====
{
  const S2 = S();
  S2.pricing.salePerM2 = 2500;
  const c = computeOrder({
    ...emptyDraft(null, 'aluminium'),
    customer: { name: 'عميل تجربة' },
    units: [{ ...defaultUnit(S2, 'sliding'), widthCm: 150, heightCm: 100, count: 1, leaves: 2, profileSystem: 'mac_jumbo100' }]
  }, S2);
  ok(c.lines.length === 1, 'أمر الشغل بيرجع بند واحد');
  ok(c.lines[0].pricePerM2 === 2500, 'سعر المتر اتطبق');
  ok(near(c.lines[0].total, 3750), 'السعر = 1٫5 م² × 2500', String(c.lines[0].total));
}

// ===== 11. جدول التخصيم قابل للتحويل لبيانات (مفيش رقم محفور في المنطق) =====
{
  const r = toRules('sonata45_door', 1);
  ok(r.sashW.offset === -10.5 && r.sashH.offset === -6.05, 'جدول الباب بيتحول لبيانات بدقة النص مم', JSON.stringify(r));
  const t = tableFor('jumbo100', 3);
  ok(t.alt && t.alt.label, 'النسخة البديلة المطبوعة مسجّلة مع الجدول');
}

if (fails.length) {
  console.error(`\n✗ ${fails.length} اختبار فشل من ${pass + fails.length}`);
  for (const f of fails) console.error('  - ' + f);
  process.exit(1);
}
console.log(`✓ ${pass} اختبار ناجح`);
