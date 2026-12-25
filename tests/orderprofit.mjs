// أرباح الأمر بأرقام ثابتة: بيع − (خامات + مصنعية + تركيب + دهان + أجور + مصاريف) − مرتجع، والإجمالي بالحرف
import assert from 'node:assert/strict';
import { orderProfit, saleReturnsForOrder } from '../orderprofit.js';
import { computeOrder } from '../model.js';
import { DEFAULT_SETTINGS } from '../settings.js';

let pass = 0;
const t = (n, f) => { f(); pass++; console.log('  ✓', n); };

const S = {
  ...DEFAULT_SETTINGS,
  accessories: { ...(DEFAULT_SETTINGS.accessories || {}), 'كاوتش': { ...((DEFAULT_SETTINGS.accessories || {})['كاوتش'] || {}), kgPerM: 0.15 } },
  profileSystems: { p1: { name: 'قطاع', pricePerM: 100, widthMm: 60, frameMm: 60, sashMm: 45, depthMm: 60, weights: { frame: 1, sash: 0.8, interlock: 0.8 }, barLengthMm: 6000 } },
  pricing: { ...(DEFAULT_SETTINGS.pricing || {}), wastePct: 0 },
  labour: { fabricationPerM2: 100, installPerM2: 50, paintPerM2: 10 },
  glass: { g1: { name: 'زجاج', pricePerM2: 200 } },
  bar: { lengthMm: 6000, kerfMm: 4, endTrimMm: 10, minOffcutMm: 300 }
};
const unit = { id: 'u1', system: 'sliding', widthCm: 200, heightCm: 100, count: 1, leaves: 2, profileSystem: 'p1', glass: 'g1', sashes: 1, color: 'أبيض' };
const order = { id: 'o1', material: 'aluminium', units: [unit], extras: [], pricePerM2: 1000, priceByType: {}, total: 20000, wages: [{ amount: 500 }] };

const c = computeOrder(order, S);
console.log('   [مرجع] مصنعية/تركيب/دهان:', JSON.stringify(c.cost.labourParts), 'إجمالي التكلفة', c.cost.total, 'البيع', c.total);

t('مبيعات − مرتجع = صافي البيع', () => {
  const r = orderProfit({ order, settings: S, returns: [{ kind: 'sale', orderId: 'o1', amount: 2000 }] });
  assert.equal(r.sale, c.total);
  assert.equal(r.returns, 2000);
  assert.equal(r.netSale, Math.round((c.total - 2000) * 100) / 100);
});

t('الربح = صافي البيع − التكلفة الكاملة، بالحرف', () => {
  const r = orderProfit({ order, settings: S, returns: [{ kind: 'sale', orderId: 'o1', amount: 2000 }] });
  const expected = Math.round((c.total - 2000 - c.cost.total) * 100) / 100;
  assert.equal(r.profit, expected);
  assert.equal(r.known, true);
});

t('المصنعية والتركيب والدهان مفصولين وبأرقامهم', () => {
  const r = orderProfit({ order, settings: S });
  assert.ok(r.fabrication > 0 && r.install > 0 && r.paint > 0);
  assert.equal(r.install, Math.round((r.fabrication / 2) * 100) / 100);
  assert.equal(Math.round((r.fabrication + r.install + r.paint) * 100) / 100, Math.round(c.cost.labour * 100) / 100);
});

t('الخامات = قطاعات + ألواح + زجاج + إكسسوار', () => {
  const r = orderProfit({ order, settings: S });
  assert.equal(r.materials, Math.round((c.cost.aluminium + c.cost.sheets + c.cost.glass + c.cost.accessories) * 100) / 100);
});

t('مرتجع أمر تاني أو مرتجع شراء مش بيتحسب', () => {
  const r = orderProfit({ order, settings: S, returns: [{ kind: 'sale', orderId: 'o2', amount: 5000 }, { kind: 'purchase', orderId: 'o1', amount: 900 }] });
  assert.equal(r.returns, 0);
  assert.equal(r.returnsCount, 0);
});

t('تكلفة ناقصة = الربح مش معروف، مش صفر', () => {
  const S2 = { ...S, labour: { fabricationPerM2: null, installPerM2: null, paintPerM2: null } };
  const r = orderProfit({ order, settings: S2 });
  assert.equal(r.known, false);
  assert.equal(r.profit, null);
  assert.ok(r.missing.length > 0);
});

// قرار ٣:٢٠ ص: أمر من غير سعر متسجل بياخد تقدير من التكلفة + الهامش، ومعلّم إنه تقديري
t('مفيش سعر متسجل = مفيش بيع، والربح مش معروف', () => {
  const S3 = { ...S, pricing: { ...(S.pricing || {}), salePerM2: 0, suggestedMarginPct: 30 } };
  const r = orderProfit({ order: { ...order, pricePerM2: null, priceByType: {}, total: null }, settings: S3 });
  assert.ok(!(r.sale > 0), 'فيه بيع من غير سعر متسجل');
  assert.equal(r.profit, null);
});

t('مرتجع مبلغه مش متسجل = الربح مش معروف', () => {
  const r = orderProfit({ order, settings: S, returns: [{ kind: 'sale', orderId: 'o1', amount: null }] });
  assert.equal(r.returnsKnown, false);
  assert.equal(r.known, false);
});

console.log(`\n${pass} اختبار ناجح (أرباح الأمر)`);
