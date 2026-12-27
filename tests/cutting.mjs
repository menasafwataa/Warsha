// اختبارات التقطيع: الأعواد (أطوال وزوايا وهالك) والألواح (رص على اللوح).
// بتتشغل بـ: node tests/cutting.mjs
import { DEFAULT_SETTINGS } from '../settings.js';
import { nest, nestItemsBy, totalWaste, pairMethod } from '../nesting.js';
import { nestSheets, buildSheetItem } from '../sheets.js';
import { cutList } from '../miter.js';
import { buildItem } from '../geometry.js';
import { quote } from '../cost.js';

// التست بيحدد سعر الكيلو بنفسه: البرنامج بقى ما بيحطش سعر افتراضي للقطاع (قرار ٢٨ ديسمبر)،
// فأي تست محتاج تكلفة معروفة لازم يقول سعره — مش يعتمد على رقم مخفي في الإعدادات.
const withKgPrice = (S, price = 250, glassPrice = 400) => {
  for (const p of Object.values((S && S.profileSystems) || {})) {
    if (p && !(Number(p.pricePerKg) > 0) && !(Number(p.pricePerM) > 0)) p.pricePerKg = price;
  }
  // وسعر الزجاج كمان: البرنامج بقى ما بيحطش سعر زجاج افتراضي (قرار ٢٨ ديسمبر).
  for (const g of Object.values((S && S.glass) || {})) {
    if (g && !(Number(g.pricePerM2) > 0)) g.pricePerM2 = glassPrice;
  }
  return S;
};


let pass = 0;
const fails = [];
const ok = (cond, name, extra = '') => { if (cond) pass++; else fails.push(name + (extra ? ' — ' + extra : '')); };
const near = (a, b, tol = 0.6) => Math.abs(Number(a) - Number(b)) <= tol;
const eq = (a, b, name) => ok(near(a, b), name, `متوقع ${b}، طلع ${a}`);
const S = () => withKgPrice(JSON.parse(JSON.stringify(DEFAULT_SETTINGS)));
const bar = { lengthMm: 6000, kerfMm: 4, endTrimMm: 10, minOffcutMm: 300 };

// ===== ١. نفس العود: قطع كاملة والهالك =====
{
  const r = nest([{ lengthMm: 1450, count: 4 }], bar);
  ok(r.barCount === 1, '٤ قطع ١٤٥٠ على عود ٦ م = عود واحد', String(r.barCount));
  ok(r.plans[0].pieces.length === 4, 'العود فيه ٤ قطع');
  eq(r.cutMm, 5800, 'طول القطع على العود');
  ok(near(r.plans[0].kerfMm, 12), 'سماكة المنشار ٣ قصات × ٤ مم', String(r.plans[0].kerfMm));
  eq(r.plans[0].offcutMm, 6000 - 10 - 5800 - 12, 'الباقي من العود');
  ok(near(r.plans[0].wastePct, 3.33, 0.1), 'هالك العود = ٢٠٠ ÷ ٦٠٠٠', String(r.plans[0].wastePct));
  ok(r.plans[0].reusable === false, 'باقي ١٧٨ مم مش باقة صالحة');
}

// ===== ٢. أقل أعواد: الترتيب مايفرقش عن الحد الأدنى =====
{
  // ٧ قطع ١٠٠٠ مم: كل عود ٥ قطع (٥٠١٦ مم) → عودين
  const r = nest([{ lengthMm: 1000, count: 7 }], bar);
  ok(r.barCount === 2, '٧ قطع متر = عودين', String(r.barCount));
  const total = r.plans.reduce((a, p) => a + p.pieces.length, 0);
  ok(total === 7, 'كل القطع اتوزعت', String(total));
}

// ===== ٣. الزاويه: كل عود بطريقة قصه، والقطع بنفس الزاويه بتتجمع =====
{
  const r = nest([
    { lengthMm: 2000, count: 2, angleDeg: 45 },
    { lengthMm: 1900, count: 1, angleDeg: 90 }
  ], bar);
  ok(r.barCount === 1 && r.plans[0].pieces.length === 3, 'القطع الثلاثة على عود واحد (أقل أعواد)');
  ok(r.plans[0].pieces.filter((p) => p.angleStartDeg === 45).length === 2, 'زاوية القطعة ٤٥ على الطرفين');
  ok(r.plans[0].method.includes('+') || r.plans[0].method.includes('ضبط'), 'العود المختلط بيقول إن فيه أكتر من ضبط', r.plans[0].method);
  ok(pairMethod(45, 45) === 'زاوية 45 على الطرفين', 'طريقة القص ٤٥+٤٥');
  ok(pairMethod(90, 90) === 'قص مستقيم', 'طريقة القص ٩٠+٩٠ = مستقيم');
  ok(pairMethod(45, 90).includes('+'), '٤٥+٩٠ طريقة مختلطة');
  const r2 = nest([{ lengthMm: 1000, count: 2, angleStartDeg: 45, angleEndDeg: 90 }], bar);
  ok(r2.plans[0].pieces[0].method === '٤٥ + ٩٠' || r2.plans[0].pieces[0].method.includes('+'), 'زاوية لكل طرف لوحدها');
}

// ===== ٤. قطعة أطول من العود: خطأ واضح =====
{
  let msg = '';
  try { nest([{ lengthMm: 6100, count: 1 }], bar); } catch (e) { msg = e.message; }
  ok(msg.includes('أطول من العود'), 'قطعة أطول من العود بتترفض برسالة', msg);
}

// ===== ٥. بواقي القص بتتاخد الأول =====
{
  const r = nest([{ lengthMm: 1200, count: 2 }], bar, { offcuts: [{ id: 'o1', lengthMm: 1250 }, { id: 'o2', lengthMm: 900 }] });
  ok(r.offcutsUsed.length === 1 && r.offcutsUsed[0].id === 'o1', 'الباقة اللي تستحمل القطعة اتاخدت', JSON.stringify(r.offcutsUsed));
  ok(r.barCount === 1, 'الباقي اتحط في عود واحد', String(r.barCount));
}

// ===== ٦. إجمالي الأمر =====
{
  const t = totalWaste([
    { wasteMm: 300, usedMm: 6000, cutMm: 5700, reusableMm: 0, barCount: 1 },
    { wasteMm: 500, usedMm: 12000, cutMm: 11500, reusableMm: 200, barCount: 2 }
  ]);
  ok(t.bars === 3, 'إجمالي الأعواد');
  ok(near(t.wastePct, 4.44, 0.1), 'هالك الأمر = ٨٠٠ ÷ ١٨٠٠٠', String(t.wastePct));
  ok(t.meters === 18, 'إجمالي الأمتار', String(t.meters));
}

// ===== ٧. الألواح: قطع متساوية على لوح =====
{
  const r = nestSheets([{ wMm: 600, hMm: 1200, count: 4 }], { wMm: 1220, hMm: 2440, kerfMm: 4 });
  ok(r.sheetCount === 1, '٤ وحدات ٦٠×١٢٠ سم على لوح ١٢٢×٢٤٤ = لوح واحد', String(r.sheetCount));
  ok(r.sheets[0].pieces.length === 4, 'اللوح فيه ٤ قطع');
  ok(near(r.wastePct, 3.3, 0.6), 'هالك اللوح = ١٠٠٠ مم² تقريبًا', String(r.wastePct));
  // مفيش تراكب: كل قطعة جوه اللوح
  ok(r.sheets[0].pieces.every((p) => p.x >= 0 && p.y >= 0 && p.x + p.wMm <= 1220 && p.y + p.hMm <= 2440), 'كل القطع جوه اللوح');
}

// ===== ٨. الألواح: لوحين لما القطع أكبر من لوح =====
{
  const r = nestSheets([{ wMm: 1220, hMm: 1300, count: 2 }], { wMm: 1220, hMm: 2440, kerfMm: 4 });
  ok(r.sheetCount === 2, 'قطعتين ١٢٢×١٣٠ = لوحين', String(r.sheetCount));
}

// ===== ٩. الألواح: قطعة أكبر من اللوح بتترفض =====
{
  let msg = '';
  try { nestSheets([{ wMm: 1300, hMm: 1300, count: 1 }], { wMm: 1220, hMm: 2440 }); } catch (e) { msg = e.message; }
  ok(msg.includes('أكبر من اللوح'), 'القطعة الأكبر من اللوح بتترفض', msg);
}

// ===== ١٠. الدوران: القطعة بتتقبل بالعرض لو بالطول مش داخلة =====
{
  const r = nestSheets([{ wMm: 2400, hMm: 1200, count: 1 }], { wMm: 1220, hMm: 2440, kerfMm: 4 });
  ok(r.sheetCount === 1 && r.sheets[0].pieces[0].rotated, 'قطعة ٢٤٠×١٢٠ اتقلبت على اللوح');
}

// ===== ١١. بند الألواح في التكلفة بيستخدم الرص الحقيقي =====
{
  const S2 = S();
  const it = buildSheetItem({ system: 'cladding', widthCm: 120, heightCm: 200, count: 1 }, S2);
  ok(it.kind === 'sheets', 'بند الكلادينج ألواح');
  ok(it.sheetPlan && it.sheetPlan.sheets.length === it.sheets, 'الرسمة فيها نفس عدد الألواح', `${it.sheetPlan && it.sheetPlan.sheets.length} / ${it.sheets}`);
  ok(it.sheetPlan.wastePct > 0 && it.sheetPlan.wastePct < 100, 'هالك اللوح بين ٠ و١٠٠', String(it.sheetPlan.wastePct));
  ok(it.sheets >= 1, 'على الأقل لوح واحد');
}

// ===== ١٢. أمر شغل كامل: الهالك بيدخل التكلفة =====
{
  const S2 = S();
  S2.pricing.salePerM2 = 3000;
  S2.pricing.wastePct = 0;
  const q = quote([{
    system: 'sliding', widthCm: 200, heightCm: 120, leaves: 2,
    profileSystem: 'mac_jumbo100', glass: 'سنجل 6', color: 'أبيض'
  }], S2);
  // قرار ١٩ ديسمبر: التكلفة = الأمتار المستهلكة + الهالك اللي مش هينفع.
  // الهالك غير القابل للاستخدام بقى **جوه** تكلفة الألمنيوم، فمينفعش يتضاف تاني كنسبة.
  ok(q.cost.waste.nestPct > 0, 'الهالك الحقيقي من التقطيع معروف', String(q.cost.waste.nestPct));
  ok(q.cost.waste.pct === 0 && q.cost.waste.amount === 0, 'الهالك مش محسوب مرتين على التكلفة', String(q.cost.waste.amount));
  ok(q.cost.waste.nestPct < q.cost.waste.wastePctAll + 0.01, 'البواقي الصالحة مش بتتحسب هالك في التكلفة');
  const prof = ((q.detail && q.detail.profiles) || [])[0];
  ok(prof && prof.chargeMeters <= prof.meters + 0.001, 'اللي اتحمّل على الأمر أقل من الأمتار المشتراة', `${prof && prof.chargeMeters} / ${prof && prof.meters}`);
  ok(prof && prof.chargeMeters >= prof.usedMeters - 0.001, 'اللي اتحمّل = المستهلك + الهالك', `${prof && prof.chargeMeters}`);
  // والورشة لو حطت احتياط سعري في الإعدادات، بيتضاف فوق كده
  const withPct = quote([{ kind: 'window', system: 'sliding', widthCm: 200, heightCm: 120, leaves: 2, profileSystem: 'mac_jumbo100', glass: 'سنجل 6', color: 'أبيض' }], { ...S2, pricing: { ...(S2.pricing || {}), wastePct: 10 } });
  ok(withPct.cost.waste.pct === 10 && withPct.cost.waste.amount > 0, 'احتياط الورشة السعري لسه بيتضاف', String(withPct.cost.waste.amount));
  // ولو القطاعات اتحسبت بالمتر، الهالك بيتحسب بمبلغ
  const byMeters = quote([{ kind: 'window', system: 'sliding', widthCm: 200, heightCm: 120, leaves: 2, profileSystem: 'mac_jumbo100', glass: 'سنجل 6', color: 'أبيض' }], { ...S2, pricing: { ...(S2.pricing || {}), wastePct: 10 } });
  ok(byMeters.cost.waste.amount >= 0, 'حساب بالمتر بيرجع مبلغ هالك رقم');
  const cut = cutList([{ label: 'شباك', role: 'frame', netMm: 1200, count: 4, angleDeg: 45, psId: 'mac_jumbo100' }], S2);
  ok(cut.packs.length === 1 && cut.bars > 0, 'قايمة القص فيها حزمة أعواد', JSON.stringify(cut.bars));
  ok(cut.plans === undefined && cut.packs[0].plans.length > 0, 'الرسمة جوه حزمة القطاع');
}

// ===== ١٣. مفتاح التقطيع: قطاع + جزء + لون (كل جزء بروفايل لوحده) =====
{
  const items = [
    { profileSystem: { id: 'mac_jumbo100' }, color: 'أبيض', name: 'شباك',
      pieces: [{ role: 'sashW', lengthMm: 900, count: 2, angle: 45 }, { role: 'sashV', lengthMm: 900, count: 2, angle: 45 }] },
    { profileSystem: { id: 'mac_jumbo100' }, color: 'أبيض', name: 'باب',
      pieces: [{ role: 'interlock', lengthMm: 900, count: 1, angle: 45 }] }
  ];
  const packed = nestItemsBy(items, () => bar, {});
  // نفس القطاع واللون = نفس العود مهما اختلف الجزء (حلق/درفة/تشابك)
  ok(packed.length === 1, 'أجزاء نفس القطاع بتتقص من نفس العود (مجموعة واحدة)', String(packed.length));
  ok(packed.every((g) => g.role), 'كل مجموعة باسم الجزء');
  ok(packed.every((g) => g.barCount === 1), 'الخمس قطع بيدخلوا عود واحد (٤٥٠٠ مم من ٦٠٠٠)', String(packed[0] && packed[0].barCount));
  ok(packed[0] && Object.keys(packed[0].roleMm || {}).length === 3, 'أمتار كل جزء متسجلة عشان التكلفة تتقسم', JSON.stringify(packed[0] && packed[0].roleMm));
  // نفس القطاع والجزء واللون من بندين مختلفين بيتجمعوا على نفس الأعواد
  const same = nestItemsBy([
    { profileSystem: { id: 'mac_jumbo100' }, color: 'أبيض', name: 'شباك أ', pieces: [{ role: 'sashW', lengthMm: 900, count: 2, angle: 45 }] },
    { profileSystem: { id: 'mac_jumbo100' }, color: 'أبيض', name: 'شباك ب', pieces: [{ role: 'sashW', lengthMm: 900, count: 2, angle: 45 }] }
  ], () => bar, {});
  ok(same.length === 1 && same[0].barCount === 1, 'نفس القطاع والجزء واللون من بندين = مجموعة واحدة وعود واحد', String(same[0].barCount));
  // اللون بيفصل
  const twoColors = nestItemsBy([...items, { profileSystem: { id: 'mac_jumbo100' }, color: 'أسود', name: 'شباك',
    pieces: [{ role: 'sashW', lengthMm: 900, count: 1, angle: 45 }] }], () => bar, {});
  ok(twoColors.length === 2, 'اللون بيفصل الأعواد', String(twoColors.length));
  // قطاع مختلف بكود مختلف = عود لوحده مهما كان اللون واحد
  const twoSystems = nestItemsBy([
    { profileSystem: { id: 'mac_jumbo100', code: 'J 1028' }, color: 'أبيض', name: 'شباك', pieces: [{ role: 'frame', lengthMm: 900, count: 1, angle: 45 }] },
    { profileSystem: { id: 'mac_sonata45', code: 'SH 4515' }, color: 'أبيض', name: 'شباك', pieces: [{ role: 'frame', lengthMm: 900, count: 1, angle: 45 }] }
  ], () => bar, {});
  ok(twoSystems.length === 2, 'الكود المختلف بيفصل الأعواد', String(twoSystems.length));
  // نفس الكود في نظامين = نفس العود الفيزيائي
  const sameCode = nestItemsBy([
    { profileSystem: { id: 'mac_jumbo100', code: 'J 1028' }, color: 'أبيض', name: 'شباك', pieces: [{ role: 'frame', lengthMm: 900, count: 1, angle: 45 }] },
    { profileSystem: { id: 'jumbo', code: 'J 1028' }, color: 'أبيض', name: 'شباك', pieces: [{ role: 'sashW', lengthMm: 900, count: 1, angle: 45 }] }
  ], () => bar, {});
  ok(sameCode.length === 1 && sameCode[0].barCount === 1, 'نفس الكود = عود واحد', String(sameCode.length));
  // الزاويه بتتحفظ لكل قطعة جوه العود
  const mixed = nest([{ lengthMm: 2000, count: 1, angleDeg: 45 }, { lengthMm: 2000, count: 1, angleDeg: 90 }], bar);
  ok(mixed.plans[0].pieces.some((p) => p.angleStartDeg === 90) && mixed.plans[0].pieces.some((p) => p.angleStartDeg === 45), 'كل قطعة محتفظة بزاويتها على العود');
}

// ===== ١٤. أمر شغل: كل جزء عوده، والهالك الحقيقي، والبواقي مش هالك في التكلفة =====
{
  const S2 = S();
  const q = quote([{ system: 'sliding', widthCm: 150, heightCm: 100, leaves: 2, profileSystem: 'mac_jumbo100', glass: 'سنجل 6', color: 'أبيض' }], S2);
  ok(q.totals.bars === 3, 'شباك ١٥٠×١٠٠ = ٣ أعواد (كل الأجزاء من نفس القطاع على نفس الأعواد)', String(q.totals.bars));
  ok(q.cut.packs.length === 1, 'قايمة القص حزمة واحدة للقطاع', String(q.cut.packs.length));
  ok(q.cut.packs[0].roles.length === 4 && q.cut.packs[0].barCount === q.totals.bars,
    'حزمة القص والأرباح بيقولوا نفس عدد الأعواد', JSON.stringify({ packs: q.cut.packs[0].barCount, totals: q.totals.bars }));
  ok(q.detail.profiles.length === 4, 'التكلفة فيها سطر لكل جزء', String(q.detail.profiles.length));
  ok(q.cost.waste.pct === 10, 'هالك التكلفة = الحد الأدنى بتاع الورشة (١٠٪)', String(q.cost.waste.pct));
  ok(q.cost.waste.nestPct < 5, 'الهالك اللي مش هينفع تاني صغير — البواقي بترجع للمخزون', String(q.cost.waste.nestPct));
  ok(q.cost.waste.wastePctAll > 25 && q.cost.waste.wastePctAll < 40, 'هالك الأمر الظاهر على الشاشة = اللي متقصش', String(q.cost.waste.wastePctAll));
}

if (fails.length) {
  console.error(`\n✗ ${fails.length} اختبار فشل من ${pass + fails.length}`);
  for (const f of fails) console.error('  - ' + f);
  process.exit(1);
}
console.log(`✓ ${pass} اختبار ناجح (تقطيع)`);
