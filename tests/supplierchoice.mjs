// خيارات الموردين لكل بند: أرخص، الفرق بالجنيه والنسبة، والمورد اللي سعره مش متسجل مايتحسبش صفر
import assert from 'node:assert/strict';
import { needSupplierOptions, cheapestSplit } from '../prices.js';
import { DEFAULT_SETTINGS } from '../settings.js';

let pass = 0;
const t = (n, f) => { f(); pass++; console.log('  ✓', n); };
const S = DEFAULT_SETTINGS;
const ps = { name: 'جامبو', pricePerKg: 250, weights: { frame: 1.25, sash: 0.95 }, barLengthMm: 6000 };
const profiles = { mac: ps };
const suppliers = [
  { id: 's1', name: 'مورد أرخص' },
  { id: 's2', name: 'مورد أغلى' },
  { id: 's3', name: 'مورد من غير سعر' }
];
// سعر العود: s1 = 800، s2 = 1000، s3 مش متسجل
const prices = [
  { supplierId: 's1', profileSystem: 'mac', role: 'frame', pricePerBar: 800 },
  { supplierId: 's2', profileSystem: 'mac', role: 'frame', pricePerBar: 1000 }
];
const need = { profileSystem: 'mac', profileName: 'جامبو', role: 'frame', roleName: 'حلق', barsToBuy: 10 };

t('الأرخص هو الأقل إجماليًا', () => {
  const r = needSupplierOptions({ need, suppliers, prices, profiles, settings: S });
  assert.equal(r.cheapestId, 's1');
  assert.equal(r.cheapestAmount, 8000);
});

t('الفرق بالجنيه والنسبة عن الأرخص', () => {
  const r = needSupplierOptions({ need, suppliers, prices, profiles, settings: S });
  const s2 = r.options.find((o) => o.supplierId === 's2');
  assert.equal(s2.amount, 10000);
  assert.equal(s2.diffAmount, 2000);
  assert.equal(s2.diffPct, 25);
});

t('المورد اللي سعره مش متسجل: مش صفر ومش داخل المقارنة', () => {
  const r = needSupplierOptions({ need, suppliers, prices, profiles, settings: S });
  assert.equal(r.options.length, 2);
  assert.equal(r.unpriced.length, 1);
  assert.equal(r.unpriced[0].supplierId, 's3');
  assert.ok(!r.options.some((o) => o.supplierId === 's3'));
  assert.ok(String(r.unpriced[0].why).length > 0);
});

t('لو المختار حاليًا الأغلى، التوفير بيتحسب بالنسبة له', () => {
  const r = needSupplierOptions({ need, suppliers, prices, profiles, settings: S, assignedId: 's2' });
  assert.equal(r.assignedAmount, 10000);
  assert.equal(r.savingVsAssigned, 2000);
  assert.equal(r.savingPctVsAssigned, 20);
});

t('مفيش سعر لأي مورد = مفيش أرخص ومفيش أرقام مخترعة', () => {
  const r = needSupplierOptions({ need, suppliers, prices: [], profiles, settings: S });
  assert.equal(r.cheapestId, null);
  assert.equal(r.cheapestAmount, null);
  assert.equal(r.options.length, 0);
  assert.equal(r.unpriced.length, 3);
});

t('التوزيع الكامل بيختار الأرخص لكل بند ويحسب التوفير', () => {
  const needs = [
    { profileSystem: 'mac', role: 'frame', barsToBuy: 10 },
    { profileSystem: 'mac', role: 'sash', barsToBuy: 4 }
  ];
  const p2 = [
    { supplierId: 's1', profileSystem: 'mac', role: 'frame', pricePerBar: 800 },
    { supplierId: 's2', profileSystem: 'mac', role: 'frame', pricePerBar: 1000 },
    { supplierId: 's1', profileSystem: 'mac', role: 'sash', pricePerBar: 500 },
    { supplierId: 's2', profileSystem: 'mac', role: 'sash', pricePerBar: 450 }
  ];
  const sp = cheapestSplit({ needs, suppliers, prices: p2, profiles, settings: S });
  assert.equal(sp.assignment['mac|frame'], 's1');
  assert.equal(sp.assignment['mac|sash'], 's2');
  assert.equal(sp.total, 8000 + 1800);
  assert.equal(sp.saving, 2000 + 200);
});

console.log(`\n${pass} اختبار ناجح (مقارنة الموردين لكل بند)`);

// سعر العود على أساس واحد: مورد مسجّل بالكيلو بس — بنحوّله لسعر عود بنفس طول العود
{
  const p3 = [{ supplierId: 's2', profileSystem: 'mac', role: 'frame', pricePerKg: 200 }];
  const r = needSupplierOptions({ need, suppliers, prices: p3, profiles, settings: S });
  // الوزن ١.٢٥ كجم/م × ٦ م = ٧.٥ كجم للعود × ٢٠٠ = ١٥٠٠ ج/عود
  const o = r.options[0];
  if (!(o && Math.abs(o.perBarEquiv - 1500) < 1)) { console.error('  ✗ تحويل الكيلو لسعر عود', JSON.stringify(o)); process.exit(1); }
  if (!(Math.abs(o.amount - 15000) < 1)) { console.error('  ✗ إجمالي البند من سعر الكيلو', o.amount); process.exit(1); }
  pass++; console.log('  ✓ مورد مسجّل بالكيلو بيتحوّل لسعر عود على نفس الطول');
}

console.log(`\n${pass} اختبار ناجح (مقارنة الموردين لكل بند) — نهائي`);
