// الإكسسوار في تكلفة الأمر بمتوسط التوريد الفعلي، مش سعر الكتالوج.
import { orderProfit } from '../orderprofit.js';
import { DEFAULT_SETTINGS } from '../settings.js';
import { emptyDraft, defaultUnit } from '../model.js';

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
const ok = (c, n, x = '') => { if (c) pass++; else fails.push(n + (x ? ' — ' + x : '')); };

const settings = { profileSystems: { ref: { name: 'مرجعي' } }, bar: { lengthMm: 6000 } };
const order = { id: 'o1', total: 5000, units: [], customer: { name: 'عميل' } };
const deliveries = [{ id: 'd1', itemId: 'ac1', date: '2026-12-01', qty: 10, unitCost: 8 }];

// مفيش إكسسوار مطلوب: صفر ومش ناقص
const none = orderProfit({ order, settings, accessoryNeeds: [] });
ok(!none.missing.includes('إكسسوار'), 'مفيش إكسسوار مطلوب: مش مكتوب ناقص', String(none.accessories));
ok(!none.missing.includes('إكسسوار'), 'ومش مكتوب ناقص');

// مطلوب ومفيش صرف: مش معروفة
const needNoIssue = orderProfit({ order, settings, accessoryNeeds: [{ id: 'ac1', qty: 4 }], accessoryDeliveries: deliveries });
ok(needNoIssue.accessories === null, 'مطلوب ومفيش صرف: التكلفة مش معروفة', String(needNoIssue.accessories));
ok(needNoIssue.missing.includes('إكسسوار'), 'ومكتوبة في الناقص');
// والأهم: الربح ما يطلعش = البيع كله لما التكلفة مش معروفة
ok(needNoIssue.known === false, 'التكلفة مش معروفة: الربح مش معروف', String(needNoIssue.known));
ok(needNoIssue.profit === null, 'والربح نفسه null مش البيع كله', String(needNoIssue.profit));
ok(needNoIssue.marginPct === null, 'والهامش مش ١٠٠٪');

// مطلوب ومصروف: 4 × 8 = 32
const withIssue = orderProfit({
  order, settings, accessoryNeeds: [{ id: 'ac1', qty: 4 }], accessoryDeliveries: deliveries,
  accessoryIssues: [{ id: 'i1', orderId: 'o1', lines: [{ itemId: 'ac1', qty: 4 }] }]
});
ok(withIssue.accessories === 32, 'الإكسسوار بمتوسط التوريد 4 × 8 = 32', String(withIssue.accessories));
ok(!withIssue.missing.includes('إكسسوار'), 'ومش ناقص');

// صرف لأمر تاني ما يدخلش
const other = orderProfit({
  order, settings, accessoryNeeds: [{ id: 'ac1', qty: 4 }], accessoryDeliveries: deliveries,
  accessoryIssues: [{ id: 'i2', orderId: 'o2', lines: [{ itemId: 'ac1', qty: 4 }] }]
});
ok(other.accessories === null, 'صرف أمر تاني ما يتحسبش');

// ===== أمر حقيقي بتكلفة معروفة + إكسسوار مش معروف: الربح ما يطلعش = البيع كله =====
{
  const S = withKgPrice(JSON.parse(JSON.stringify(DEFAULT_SETTINGS)));
  S.accessories['كاوتش'].kgPerM = 0.15; // ورشة مضبوطة: وزن المتر متسجل
  const unit = { ...defaultUnit(S, 'sliding'), widthCm: 150, heightCm: 100, count: 1, leaves: 2, profileSystem: 'mac_jumbo100' };
  const real = { ...emptyDraft(null, 'aluminium'), id: 'o9', customer: { name: 'عميل' }, units: [unit], total: 9000 };
  const knownCost = orderProfit({ order: real, settings: S, accessoryNeeds: [] });
  ok(knownCost.known === true, 'أمر بتكلفة كاملة: الربح معروف', JSON.stringify({ k: knownCost.known, m: knownCost.missing, c: knownCost.costTotal }));
  const noIssue = orderProfit({ order: real, settings: S, accessoryNeeds: [{ id: 'ac1', qty: 4 }] });
  ok(noIssue.costTotal === null, 'محتاج إكسسوار ومفيش صرف: التكلفة مش معروفة', String(noIssue.costTotal));
  ok(noIssue.known === false, 'والربح مش معروف', String(noIssue.known));
  ok(noIssue.profit === null, 'الربح null مش البيع كله', String(noIssue.profit));
  ok(noIssue.marginPct === null, 'والهامش مش ١٠٠٪', String(noIssue.marginPct));
  // وبعد الصرف: التكلفة والربح رقم حقيقي
  const issued = orderProfit({
    order: real, settings: S, accessoryNeeds: [{ id: 'ac1', qty: 4 }],
    accessoryDeliveries: [{ id: 'd9', itemId: 'ac1', qty: 10, unitCost: 8 }],
    accessoryIssues: [{ id: 'i9', orderId: 'o9', lines: [{ itemId: 'ac1', qty: 4 }] }]
  });
  ok(issued.known === true && issued.accessories === 32, 'بعد الصرف: الإكسسوار 32 والربح معروف', JSON.stringify({ a: issued.accessories, k: issued.known }));
}

if (fails.length) {
  console.error(`\n✗ ${fails.length} اختبار فشل من ${pass + fails.length}`);
  for (const f of fails) console.error('  - ' + f);
  process.exit(1);
}
console.log(`✓ ${pass} اختبار ناجح (الإكسسوار في تكلفة الأمر)`);
