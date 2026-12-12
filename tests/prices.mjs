// اختبارات مقارنة أسعار الموردين: تحويل سعر العود/الكيلو لسعر المتر،
// مين الأرخص والفرق بالنسبة المئوية، وتوزيع النواقص على الأرخص.
// بتتشغل بـ: node tests/prices.mjs
import { barMeters, pricePerMeter, compareSuppliers, cheapestSplit, priceRowFor } from '../prices.js';

let pass = 0;
const fails = [];
const ok = (cond, name, extra = '') => { if (cond) pass++; else fails.push(name + (extra ? ' — ' + extra : '')); };
const eq = (a, b, name) => ok(Number(a) === Number(b), name, `متوقع ${b}، طلع ${a}`);

const settings = { bar: { lengthMm: 6000 } };
const profiles = {
  p1: { name: 'جامبو ١٠٠', barLengthMm: 6000, weightPerM: 1.8 },
  p2: { name: 'PS صغير', barLengthMm: 6000, weights: { frame: 1.1 } }
};
const suppliers = [
  { id: 's1', name: 'الأمل' },
  { id: 's2', name: 'النور' },
  { id: 's3', name: 'السلام' }
];
const prices = [
  { supplierId: 's1', profileSystem: 'p1', role: '*', pricePerBar: 480 },
  { supplierId: 's2', profileSystem: 'p1', role: '*', pricePerBar: 420 },
  { supplierId: 's3', profileSystem: 'p1', role: '*', pricePerKg: 210 },
  { supplierId: 's1', profileSystem: 'p2', role: '*', pricePerBar: 300 },
  { supplierId: 's2', profileSystem: 'p2', role: '*', pricePerKg: 205 }
];

{
  eq(barMeters(profiles.p1, settings), 6, 'طول العود ٦ م');
  eq(barMeters({ barLengthMm: 4000 }, settings), 4, 'طول عود خاص بالقطاع');
  eq(barMeters({}, { bar: {} }), 6, 'من غير أي طول: ٦ م');
}

{
  eq(pricePerMeter({ pricePerBar: 420 }, profiles.p1, settings).perM, 70, 'سعر العود ÷ ٦ = سعر المتر');
  eq(pricePerMeter({ pricePerKg: 210 }, profiles.p1, settings).perM, 378, 'سعر الكيلو × وزن المتر');
  const miss = pricePerMeter({ pricePerKg: 210 }, { weightPerM: null }, settings);
  ok(miss.perM === null, 'كيلو من غير وزن متر = مفيش سعر متر');
  ok((miss.why || '').includes('وزن'), 'السبب مكتوب: وزن المتر', miss.why);
  ok(pricePerMeter({}, profiles.p1, settings).perM === null, 'من غير سعر = مفيش سعر');
}

{
  const cmp = compareSuppliers({ suppliers, prices, profiles, settings });
  const p1 = cmp.find((c) => c.profileSystem === 'p1');
  eq(p1.pricedCount, 3, 'تلات موردين بسعر للجامبو');
  eq(p1.cheapestPerM, 70, 'أرخص سعر متر للجامبو ٧٠ (بالعود)');
  ok(p1.cheapestId === 's2', 'الأرخص: النور', p1.cheapestId);
  const s1 = p1.rows.find((r) => r.supplierId === 's1');
  eq(s1.diffPct, 14.3, 'الأمل أغلى ١٤٫٣٪ من الأرخص');
  const s3 = p1.rows.find((r) => r.supplierId === 's3');
  eq(s3.diffPct, 440, 'السلام أغلى ٤٤٠٪ (سعر الكيلو × وزن المتر)');
  const p2 = cmp.find((c) => c.profileSystem === 'p2');
  // PS صغير: الأمل ٣٠٠ عود ÷ ٦ = ٥٠ ج/م، والنور ٢٠٥ كجم × ١٫١ = ٢٢٥٫٥ ج/م
  ok(p2.cheapestId === 's1', 'PS صغير: الأمل أرخص (بالعود)', p2.cheapestId);
  eq(p2.cheapestPerM, 50, 'أرخص سعر متر للـPS = ٥٠');
  ok(cmp[0].spreadPct >= cmp[cmp.length - 1].spreadPct, 'الترتيب: أكبر فرق الأول');
}

{
  eq(priceRowFor(prices, 's1', 'p1', 'frame').pricePerBar, 480, 'سعر القطاع بيغطي أي جزء (role *)');
  eq(priceRowFor(prices, 's1', 'p1', '*').pricePerBar, 480, 'سعر القطاع نفسه');
  ok(!priceRowFor(prices, 's9', 'p1').pricePerBar, 'مورد مش مسجّل بيرجع فاضي');
}

{
  const needs = [
    { profileSystem: 'p1', role: 'frame', roleName: 'حلق', profileName: 'جامبو ١٠٠', barsToBuy: 10 },
    { profileSystem: 'p1', role: 'sash', roleName: 'درفة', profileName: 'جامبو ١٠٠', barsToBuy: 4 },
    { profileSystem: 'p2', role: 'frame', roleName: 'حلق', profileName: 'PS صغير', barsToBuy: 6 },
    { profileSystem: 'p9', role: 'frame', barsToBuy: 2 }
  ];
  const split = cheapestSplit({ needs, suppliers, prices, profiles, settings });
  eq(split.orders.length, 2, 'أمرين: الجامبو عند النور وPS عند الأمل');
  const nor = split.orders.find((o) => o.supplierId === 's2');
  const amal = split.orders.find((o) => o.supplierId === 's1');
  eq(nor.bars, 14, 'النور: ١٤ عود جامبو (١٠ حلق + ٤ درفة)');
  eq(nor.amount, 5880, 'النور: ١٤ × ٤٢٠');
  eq(amal.bars, 6, 'الأمل: ٦ أعواد PS');
  eq(amal.amount, 1800, 'الأمل: ٦ × ٣٠٠');
  eq(split.total, 7680, 'الإجمالي ٥٨٨٠ + ١٨٠٠');
  ok(split.unpriced.length === 1, 'بند من غير أي سعر بيتقال عليه', String(split.unpriced.length));
  ok(split.assignment['p1|frame'] === 's2' && split.assignment['p2|frame'] === 's1', 'الassignment جاهز لأمر الشراء', JSON.stringify(split.assignment));
  ok(split.saving > 0 && split.savingPct > 0, 'الفرق عن الأغلى محسوب', `${split.saving} / ${split.savingPct}%`);
}

{
  // مورد واحد بس عنده سعر: التوزيع بيروح له، ومفيش فرق
  const split = cheapestSplit({
    needs: [{ profileSystem: 'p2', role: 'frame', barsToBuy: 3 }],
    suppliers: [suppliers[0]], prices, profiles, settings
  });
  eq(split.orders.length, 1, 'مورد واحد = أمر واحد');
  eq(split.total, 900, '٣ أعواد × ٣٠٠');
  eq(split.saving, 0, 'مفيش بديل = مفيش فرق');
}

if (fails.length) {
  console.error(`\n✗ ${fails.length} اختبار فشل من ${pass + fails.length}`);
  for (const f of fails) console.error('  - ' + f);
  process.exit(1);
}
console.log(`✓ ${pass} اختبار ناجح (مقارنة أسعار الموردين)`);
