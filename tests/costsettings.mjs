// إعدادات التكلفة: أجور منشورة بمداها، نسب ورشة افتراضيها صفر، والشفافية.
import { WAGE_KINDS, wagesOf, DEFAULT_WAGES, MIN_WAGE_SCHEDULE, minWageFor, wageWarning, OVERHEAD_KINDS, overheadRates, overheadTotal, scrapSuggestion, costFlags, DEFAULT_WORK_DAYS, fabricationRate, suggestedLabour } from '../costsettings.js';
import { DEFAULT_SETTINGS } from '../settings.js';
import { computeOrder, emptyDraft, defaultUnit } from '../model.js';
import { readFileSync } from 'node:fs';

let pass = 0;
const fails = [];
const ok = (c, n, x = '') => { if (c) pass++; else fails.push(n + (x ? ' — ' + x : '')); };

// ١) الأجور المنشورة بأرقامها ومداها
{
  const get = (k) => WAGE_KINDS.find((w) => w.key === k);
  ok(WAGE_KINDS.length === 3, '٣ أجور', String(WAGE_KINDS.length));
  ok(get('alu_tech').published === 650 && get('alu_tech').min === 500 && get('alu_tech').max === 800, 'صنايعي ٦٥٠ (٥٠٠–٨٠٠)');
  ok(get('helper').published === 325 && get('helper').min === 250 && get('helper').max === 400, 'مساعد ٣٢٥ (٢٥٠–٤٠٠)');
  ok(get('painter').published === 550 && get('painter').min === 400 && get('painter').max === 700, 'نقاش ٥٥٠ (٤٠٠–٧٠٠)');
  ok(WAGE_KINDS.every((w) => w.source && w.source.length > 5), 'كل أجر جنبه مصدره');
}

// ٢) الحد الأدنى الرسمي وتنبيهه
{
  ok(minWageFor('2026-12-12') === 7000, '٧٠٠٠ لحد ٣١ ديسمبر ٢٠٢٦', String(minWageFor('2026-12-12')));
  ok(minWageFor('2026-12-31') === 7000, 'آخر يوم في ٢٠٢٦');
  ok(minWageFor('2027-01-01') === 8500, '٨٥٠٠ من ١ يناير ٢٠٢٧', String(minWageFor('2027-01-01')));
  ok(MIN_WAGE_SCHEDULE.length === 2, 'جدولين بس');
  const low = wageWarning(250, { days: 26, date: '2026-12-12' });
  ok(low.below && low.monthly === 6500 && low.floor === 7000, '٢٥٠/يوم × ٢٦ = ٦٥٠٠ أقل من ٧٠٠٠', JSON.stringify(low));
  const high = wageWarning(650, { days: 26, date: '2026-12-12' });
  ok(!high.below, '٦٥٠/يوم فوق الحد');
  ok(wageWarning(0).below === false, 'صفر مابينبهش');
  ok(DEFAULT_WORK_DAYS === 26, 'أيام الشهر الافتراضية');
}

// ٣) نسب الورشة: الافتراضي صفر ومش متسجل
{
  const rates = overheadRates({});
  ok(rates.length === OVERHEAD_KINDS.length, 'كل النسب ظاهرة');
  ok(rates.every((r) => r.pct === 0 && r.recorded === false), 'كله صفر ومش متسجل');
  ok(overheadTotal({}) === 0, 'إجمالي صفر');
  ok(overheadRates({ overheads: { rent: 16, power: 12 } }).filter((r) => r.recorded).length === 2, 'المسجل بس');
  ok(overheadTotal({ overheads: { rent: 16, power: 12 } }) === 28, 'الإجمالي ٢٨٪');
  const ex = OVERHEAD_KINDS.find((k) => k.key === 'rent');
  ok(ex.examplePct === 16 && ex.exampleNote.includes('٨٠٠٠'), 'مثال الإيجار مرجعي بس', ex.exampleNote);
}

// ٤) اقتراح الهالك من البواقي الفعلية (مش نسبة ثابتة)
{
  const s = scrapSuggestion([{ bars: 10, barLengthMm: 6000 }], [{ lengthMm: 3000 }, { lengthMm: 3000 }]);
  ok(s.pct === 10 && s.inMm === 60000 && s.wasteMm === 6000, '١٠٪ من البواقي', JSON.stringify(s));
  ok(scrapSuggestion([], []).pct === null, 'من غير توريد = مفيش اقتراح');
}

// ٥) الشفافية: أي رقم تقديري بيبان
{
  const f = costFlags({});
  ok(f.estimated && f.reasons.includes('wages') && f.reasons.includes('overheads'), 'من غير إعدادات = تقديري', JSON.stringify(f.reasons));
  const full = costFlags({ costs: { wages: { alu_tech: 700, helper: 340, painter: 600 }, overheads: { rent: 10 } } });
  ok(full.estimated === false, 'لما الاتنين مسجلين بأرقام الورشة مفيش علامة تقدير', JSON.stringify(full));
  const asDefault = costFlags({ costs: { wages: { alu_tech: 650, helper: 325, painter: 550 }, overheads: { rent: 10 } } });
  ok(asDefault.estimated && asDefault.reasons.includes('wages'), 'الأجر المنشور الافتراضي لسه تقديري', JSON.stringify(asDefault));
  const half = costFlags({ costs: { wages: { alu_tech: 700, helper: 340, painter: 600 } } });
  ok(half.estimated && half.reasons.includes('overheads'), 'ناقص النسب بس');
}

// ٦) أجر اليوم بيمشي على تكلفة أمر جديد (عبر مصنعية المتر، بالحساب الظاهر)
{
  const S = JSON.parse(JSON.stringify(DEFAULT_SETTINGS));
  S.pricing.salePerM2 = 2500;
  const order = {
    ...emptyDraft(null, 'aluminium'),
    customer: { name: 'عميل تجربة' },
    units: [{ ...defaultUnit(S, 'sliding'), widthCm: 150, heightCm: 100, count: 1, leaves: 2, profileSystem: 'mac_jumbo100' }]
  };
  const before = computeOrder(order, S).cost.total;
  const low = suggestedLabour({ costs: { wages: { alu_tech: 650 }, m2PerDay: 13 } });
  ok(low.fabricationPerM2 === 50, '٦٥٠ ÷ ١٣ = ٥٠ ج/م²', String(low.fabricationPerM2));
  const S2 = JSON.parse(JSON.stringify(S));
  S2.labour = { ...(S2.labour || {}), fabricationPerM2: low.fabricationPerM2 };
  const after = computeOrder(order, S2).cost.total;
  ok(after !== before, 'التكلفة اتغيرت بالمصنعية الجديدة', `${before} → ${after}`);
  const higher = suggestedLabour({ costs: { wages: { alu_tech: 800 }, m2PerDay: 13 } });
  const S3 = JSON.parse(JSON.stringify(S));
  S3.labour = { ...(S3.labour || {}), fabricationPerM2: higher.fabricationPerM2 };
  ok(computeOrder(order, S3).cost.total > after, 'أجر أعلى = تكلفة أعلى', `${after} → ${computeOrder(order, S3).cost.total}`);
  ok(suggestedLabour({ costs: { wages: { alu_tech: 650 } } }).ready === false, 'من غير م²/يوم مفيش اقتراح');
}

// ٧) النسب الصفرية مابتغيّرش التكلفة
{
  const S = JSON.parse(JSON.stringify(DEFAULT_SETTINGS));
  S.pricing.salePerM2 = 2500;
  const order = { ...emptyDraft(null, 'aluminium'), customer: { name: 'ع' }, units: [{ ...defaultUnit(S, 'sliding'), widthCm: 150, heightCm: 100, count: 1, leaves: 2, profileSystem: 'mac_jumbo100' }] };
  const a = computeOrder(order, S).cost.total;
  const S0 = JSON.parse(JSON.stringify(S));
  S0.costs = { overheads: {} };
  ok(overheadTotal(S0) === 0, 'النسب صفر');
  ok(computeOrder(order, S0).cost.total === a, 'التكلفة زي ما هي بالنسب الصفرية');
}

// ٨) كارت الربح بيوري علامة التقدير
{
  const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  const i = app.indexOf('function profitCard(');
  const j = app.indexOf('\nfunction ', i + 10);
  const body = app.slice(i, j);
  ok(body.includes('costFlags('), 'كارت الربح بيستخدم فحص التقدير');
  ok(body.includes("t('cost2.profitFlag'"), 'وفيه سطر بيقول التكلفة فيها أرقام تقديرية');
  ok(body.includes("href=\"#/settings/costs\""), 'وفيه زرار يوديه على إعدادات التكلفة');
  ok(costFlags({}).estimated === true, 'من غير إعدادات = تقديري');
}


// ٩) الأجور بتبدأ مليانة بقيم منشورة معلَّمة تقديري
{
  const w = wagesOf({});
  ok(w.length === 3 && w.every((x) => x.value > 0), 'الأجور مليانة افتراضي', JSON.stringify(w.map((x) => x.value)));
  ok(w.find((x) => x.key === 'alu_tech').value === 650, 'صنايعي ٦٥٠');
  ok(w.find((x) => x.key === 'helper').value === 325, 'مساعد ٣٢٥ مش ٢٠٠');
  ok(w.find((x) => x.key === 'painter').value === 550, 'نقاش ٥٥٠');
  ok(w.every((x) => x.isDefault === true), 'كلها معلَّمة تقديري لحد ما تتعدل');
  const own = wagesOf({ costs: { wages: { helper: 380 } } });
  ok(own.find((x) => x.key === 'helper').value === 380 && own.find((x) => x.key === 'helper').isDefault === false, 'رقم الورشة بيغلب');
  ok(DEFAULT_WAGES.helper === 325, 'الافتراضي ٣٢٥');
}


if (fails.length) {
  console.error(`\n✗ ${fails.length} اختبار فشل من ${pass + fails.length}`);
  for (const f of fails) console.error('  - ' + f);
  process.exit(1);
}
console.log(`✓ ${pass} اختبار ناجح (إعدادات التكلفة)`);
