// السعر بيتحسب من المساحة الخام، والتقريب على المبلغ النهائي بس.
// ٩٠×٨٥ = ٠٫٧٦٥ م² — التقريب لرقمين كان بيخليها ٠٫٧٧ ويزوّد ١٥ ج على ٣٠٠٠/م².
import assert from 'node:assert/strict';
import { DEFAULT_SETTINGS } from '../settings.js';
import { quote } from '../cost.js';

let pass = 0;
const ok = (n, f) => { f(); pass++; console.log('  ✓ ' + n); };
const S = () => JSON.parse(JSON.stringify(DEFAULT_SETTINGS));

const win = (w, h) => ({ system: 'sliding', widthCm: w, heightCm: h, leaves: 2, profileSystem: 'mac_jumbo100', glass: 'سنجل 6', color: 'أبيض' });

ok('٩٠×٨٥ = ٠٫٧٦٥ م² والسعر ٢٢٩٥ مش ٢٣١٠', () => {
  const s = S(); s.pricing.salePerM2 = 3000; s.pricing.wastePct = 0;
  const q = quote([win(90, 85)], s);
  assert.equal(q.items[0].areaM2, 0.765, 'المساحة المعروضة');
  assert.equal(q.sale, 2295, `الإجمالي ${q.sale}`);
});

ok('المساحة المعروضة × سعر المتر = الإجمالي', () => {
  const s = S(); s.pricing.salePerM2 = 3000; s.pricing.wastePct = 0;
  const q = quote([win(90, 85)], s);
  const line = (q.priceLines || [])[0] || {};
  const area = Number(line.areaM2 != null ? line.areaM2 : q.items[0].areaM2);
  const per = Number(line.pricePerM2 != null ? line.pricePerM2 : 3000);
  assert.ok(Math.abs(area * per - q.sale) < 0.01, `${area} × ${per} = ${area * per} والإجمالي ${q.sale}`);
});

ok('وحدة بمقاس مظبوط مالهاش فرق', () => {
  const s = S(); s.pricing.salePerM2 = 3000; s.pricing.wastePct = 0;
  const q = quote([win(200, 150)], s);
  assert.equal(q.items[0].areaM2, 3);
  assert.equal(q.sale, 9000);
});

ok('التقريب على المبلغ النهائي بس', () => {
  const s = S(); s.pricing.salePerM2 = 3333; s.pricing.wastePct = 0;
  const q = quote([win(90, 85)], s);
  assert.equal(q.sale, Math.round(0.765 * 3333 * 100) / 100, `الإجمالي ${q.sale}`);
});

console.log(`\n✓ ${pass} اختبار ناجح (السعر من المساحة الخام)`);
