// وحدة واحدة مش متسعّرة/مش قابلة للقص مش بتصفّر الأمر كله
import assert from 'node:assert/strict';
import { DEFAULT_SETTINGS } from '../settings.js';
import { computeOrder } from '../model.js';
import { newRoom, addOpening } from '../rooms.js';
import { syncDesignUnits } from '../designs.js';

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
const t = (n, f) => { f(); pass++; console.log('  ✓ ' + n); };
const S = withKgPrice(JSON.parse(JSON.stringify(DEFAULT_SETTINGS)));
const kitchen = Array.from({ length: 8 }, (_, i) => ({
  id: 'dk-' + i, system: 'kitchen', kind: 'door', widthCm: 60, heightCm: 85, tier: 'base',
  leaves: 1, count: 1, profileSystem: 'ps_kitchen18', color: 'أبيض'
}));
const room = newRoom({ shape: 'rect', widthCm: 300, depthCm: 220, heightCm: 260 });
const res = addOpening(room.walls[0], { kind: 'door', widthCm: 100, heightCm: 210 });
const room2 = { ...room, walls: room.walls.map((w, i) => (i === 0 ? res.wall : w)) };
const doorUnits = syncDesignUnits({ room: room2, units: [] }, S);
const mk = (units) => computeOrder({ units, pricePerM2: 1000, material: 'aluminium' }, S);

const withoutDoor = mk(kitchen);
const withDoor = mk(kitchen.concat(doorUnits));

t('من غير الباب: الأمر بيتسعر عادي', () => {
  assert.equal(typeof withoutDoor.total, 'number');
  assert.ok(withoutDoor.total > 0);
  assert.equal(withoutDoor.priceLocked, false);
});

t('بالباب: الإجمالي مش صفر — بيقفل السعر وبس', () => {
  assert.equal(withDoor.total, null, 'مش مقفول السعر (قرار: بند مش متسعر = مفيش إجمالي نهائي)');
  assert.notEqual(withDoor.total, 0);
});

t('المساحة والتكلفة بتاعت الـ٨ وحدات بتفضل موجودة', () => {
  assert.ok(withDoor.areaM2 > 0, `المساحة: ${withDoor.areaM2}`);
  assert.equal(withDoor.areaM2, withoutDoor.areaM2);
  assert.equal(withDoor.cost.total, withoutDoor.cost.total);
  assert.equal(withDoor.cost.known, false, 'التكلفة ناقصة لأن وحدة مش داخلة الحساب');
});

t('الـ٨ وحدات لسه في البنود، والباب في «الناقص»', () => {
  assert.equal(withDoor.lines.length, 8);
  assert.equal(withDoor.itemsTotal, withoutDoor.itemsTotal);
  assert.equal(withDoor.missingPrices.length, 1);
  assert.match(withDoor.missingPrices[0].reason, /ناقص مقاس|مش متسجل/);
});

t('مفيش خطأ بيوقف الشاشة', () => {
  assert.equal(withDoor.error, null);
  assert.equal(withDoor.problems.length, 0);
});

console.log(`\n✓ ${pass} اختبار ناجح (وحدة مش متسعّرة ما بتصفّرش الأمر)`);
