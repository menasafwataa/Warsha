// إعدادات التكلفة: أجور منشورة بمداها، نسب ورشة افتراضيها صفر، والشفافية.
import { WAGE_KINDS, MIN_WAGE_SCHEDULE, minWageFor, wageWarning, OVERHEAD_KINDS, overheadRates, overheadTotal, scrapSuggestion, costFlags, DEFAULT_WORK_DAYS } from '../costsettings.js';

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
  const full = costFlags({ costs: { wages: { alu_tech: 650 } }, overheads: { rent: 10 } });
  ok(full.estimated === false, 'لما الاتنين مسجلين مفيش علامة تقدير', JSON.stringify(full));
  const half = costFlags({ costs: { wages: { alu_tech: 650 } } });
  ok(half.estimated && half.reasons.includes('overheads'), 'ناقص النسب بس');
}

if (fails.length) {
  console.error(`\n✗ ${fails.length} اختبار فشل من ${pass + fails.length}`);
  for (const f of fails) console.error('  - ' + f);
  process.exit(1);
}
console.log(`✓ ${pass} اختبار ناجح (إعدادات التكلفة)`);
