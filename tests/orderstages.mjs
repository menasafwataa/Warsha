// اختبارات أمر الشغل الكامل: المراحل، نسخة الأمر المحفوظة، وتحويل المطبخ لأمر شغل.
// بتتشغل بـ: node tests/orderstages.mjs
import { ORDER_STAGES, stageOf, stageNameOf, nextStageOf, moveOrderStage, orderRecord, computeOrder, emptyDraft, defaultUnit } from '../model.js';
import { kitchenOrderSpecs, quickUnits } from '../quickkitchen.js';
import { DEFAULT_SETTINGS } from '../settings.js';
import { applyColourChoice } from '../colours.js';

let pass = 0;
const fails = [];
const ok = (c, n, x = '') => { if (c) pass++; else fails.push(n + (x ? ' — ' + x : '')); };
const eq = (a, b, n) => ok(String(a) === String(b), n, `متوقع ${b}، طلع ${a}`);

// ===== ١) المراحل الأربعة بالترتيب =====
{
  eq(ORDER_STAGES.map((s) => s.name).join(' / '), 'مقاس / تصنيع / تركيب / تم', 'المراحل: مقاس، تصنيع، تركيب، تم');
  eq(ORDER_STAGES.length, 4, '٤ مراحل');
  eq(stageOf({ status: 'new' }), 'new', 'الأمر الجديد في مرحلة المقاس');
  eq(stageNameOf('new'), 'مقاس', 'اسم أول مرحلة');
  eq(stageOf({}), 'new', 'أمر من غير حالة = مقاس');
}

// ===== ٢) الأوامر المحفوظة قبل المراحل لسه في مكانها =====
{
  eq(stageOf({ status: 'making' }), 'making', 'تصنيع زي ما هو');
  eq(stageOf({ status: 'installing' }), 'installing', 'تركيب زي ما هو');
  eq(stageOf({ status: 'done' }), 'done', 'تم زي ما هو');
  eq(stageOf({ status: 'measure' }), 'new', 'مفتاح measure القديم بيتفهم');
  eq(stageOf({ status: 'fabricate' }), 'making', 'مفتاح fabricate بيتفهم');
  eq(stageOf({ status: 'حاجة غريبة' }), 'new', 'حالة غريبة = مقاس مش خطأ');
}

// ===== ٣) الخطوة اللي بعدها =====
{
  eq(nextStageOf('new'), 'making', 'بعد المقاس تصنيع');
  eq(nextStageOf('making'), 'installing', 'بعد التصنيع تركيب');
  eq(nextStageOf('installing'), 'done', 'بعد التركيب تم');
  eq(nextStageOf('done'), null, 'بعد تم مفيش');
}

// ===== ٤) نقل المرحلة بيسجل التاريخ =====
{
  const o = { id: 'o1', status: 'new' };
  const a = moveOrderStage(o, 'making', '2026-12-13T09:00:00Z');
  eq(a.stage, 'making', 'المرحلة اتغيرت');
  eq(a.status, 'making', 'الحالة اتغيرت معاها');
  eq(a.stageHistory.length, 1, 'خطوة واحدة في السجل');
  eq(a.stageHistory[0].stage, 'making', 'السجل فيه التصنيع');
  eq(o.stage, undefined, 'الأمر الأصلي ما اتغيرش');
  const b = moveOrderStage(a, 'making', '2026-12-13T10:00:00Z');
  eq(b.stageHistory.length, 1, 'نفس المرحلة مش بتتكرر في السجل');
  const c = moveOrderStage(b, 'done', '2026-12-14T10:00:00Z');
  eq(c.stageHistory.length, 2, 'خطوتين بعد تم');
  eq(c.deliveredAt, '2026-12-14', 'تاريخ التسليم بيتسجل مع تم');
  let msg = '';
  try { moveOrderStage(o, 'مش مرحلة'); } catch (e) { msg = e.message; }
  ok(msg.includes('مرحلة'), 'مرحلة غلط = رسالة', msg);
}

// ===== ٥) الأمر بياخد نسخته من الأرقام واللون =====
{
  const S = JSON.parse(JSON.stringify(DEFAULT_SETTINGS));
  const unit = applyColourChoice(
    { ...defaultUnit(S, 'sliding'), widthCm: 150, heightCm: 100, count: 1, leaves: 2, profileSystem: 'mac_jumbo100' },
    { type: 'profile', maker: 'Enalum', code: 'RAL 7016', name: 'رمادي أنثراسيت' }
  );
  const draft = { ...emptyDraft(null, 'aluminium'), customer: { name: 'ع' }, units: [unit] };
  const rec = orderRecord(draft, computeOrder(draft, S));
  eq(rec.stage, 'new', 'الأمر المحفوظ بيبدأ مقاس');
  eq(rec.lines[0].color, 'رمادي أنثراسيت', 'اللون محفوظ على السطر');
  eq(rec.lines[0].colourRef.code, 'RAL 7016', 'كود اللون محفوظ');
  ok(rec.units[0] !== draft.units[0], 'الوحدات متنسخة على الأمر مش مرجع');
  // تعديل البند بعد الحفظ مش بيغيّر الأمر المحفوظ
  draft.units[0].widthCm = 999;
  draft.units[0].colourRef.code = 'RAL 9999';
  eq(rec.units[0].widthCm, 150, 'عرض الأمر المحفوظ ما اتغيرش');
  eq(rec.units[0].colourRef.code, 'RAL 7016', 'لون الأمر المحفوظ ما اتغيرش');
  eq(rec.lines[0].colourRef.code, 'RAL 7016', 'كود السطر ما اتغيرش');
  eq(rec.lines[0].size, '150 × 100', 'مقاس السطر محفوظ');
}

// ===== ٦) تحويل شاشة المطبخ لأمر شغل =====
{
  const r = quickUnits({
    shape: 'L',
    runs: [
      { label: 'الضلع الطويل', upper: [{ w: 75, h: 90 }], lower: [{ w: 45, h: 88 }] },
      { label: 'الرجوع', upper: [], lower: [{ w: 50, h: 70 }] }
    ],
    pricePerM2: 5500
  });
  const specs = kitchenOrderSpecs(r);
  eq(specs.length, 3, 'تلات وحدات من تلات سطور');
  const up = specs.find((s) => s.section === 'upper');
  const low = specs.find((s) => s.section === 'lower');
  eq(up.tier, 'wall_low', 'درف فوق = دور حيطة');
  eq(low.tier, 'base', 'درف تحت = دور أرضي');
  eq(specs[0].w, 75, 'العرض محفوظ');
  eq(specs[0].h, 90, 'الارتفاع محفوظ');
  eq(specs[0].doors, 2, 'عدد الدرف محفوظ (٧٥ سم = درفتين)');
  const empty = kitchenOrderSpecs(quickUnits({ rows: [{ w: 50, h: 70 }] }));
  eq(empty.length, 1, 'سطر واحد = وحدة واحدة');
  const none = kitchenOrderSpecs({ runs: [{ sections: [{ key: 'upper', rows: [] }] }] });
  eq(none.length, 0, 'مفيش درف = مفيش وحدات');
}

console.log(`${pass} نجح${fails.length ? `\n✗ ${fails.length} فشل\n  - ` + fails.join('\n  - ') : ''}`);
if (fails.length) process.exit(1);
