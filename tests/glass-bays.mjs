// سُمك الزجاج لكل حويز: كل حويز بنوعه، وبيتحوّل متر مربع في الحصر وأمر الشراء.
import assert from 'node:assert/strict';
import { materialsReport } from '../matreport.js';
import { purchaseFromOrder } from '../purchaseorders.js';
import { orderTakeoff } from '../takeoff.js';
import { DEFAULT_SETTINGS } from '../settings.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('  ✓', name); };
const S = DEFAULT_SETTINGS;

const unit = (over = {}) => ({
  id: 'u1', system: 'sliding', widthCm: 200, heightCm: 140, count: 1,
  leaves: 2, profileSystem: 'mac_jumbo100', glass: 'سنجل 6', sashes: 2,
  glassBySash: ['سنجل 6', 'سيكوريت 8'], ...over
});
const order = (u) => ({ id: 'o1', material: 'aluminium', customer: { name: '' }, pricePerM2: 5500, priceByType: {}, extras: [], units: [u] });

t('حويزين بنوعين زجاج = سطرين في الحصر', () => {
  const rep = materialsReport(order(unit()), S);
  const keys = rep.glass.map((g) => g.key).sort();
  assert.equal(keys.length, 2, keys.join(','));
  assert.ok(keys.includes('سنجل 6'));
  assert.ok(keys.includes('سيكوريت 8'));
});

t('كل نوع ليه مساحته بالمتر المربع', () => {
  const rep = materialsReport(order(unit()), S);
  for (const g of rep.glass) assert.ok(g.areaM2 > 0, `${g.key}: ${g.areaM2}`);
});

t('من غير تفصيل لكل حويز، الزجاج نوع واحد', () => {
  const rep = materialsReport(order(unit({ glassBySash: [] })), S);
  assert.equal(rep.glass.length, 1, rep.glass.map((g) => g.key).join(','));
});

t('حويز واحد بيفضل نوع واحد', () => {
  const rep = materialsReport(order(unit({ sashes: 1, glassBySash: ['سنجل 6'] })), S);
  assert.equal(rep.glass.length, 1);
});

t('الحصر بيطلّع مساحة الزجاج', () => {
  const tk = orderTakeoff(order(unit()), S);
  assert.ok(tk.totals.glassM2 > 0, String(tk.totals.glassM2));
});

t('أمر الشراء المجمّع فيه سطر لكل نوع زجاج', () => {
  const po = purchaseFromOrder(order(unit()), S, {});
  const glass = po.lines.filter((l) => l.kind === 'glass');
  assert.equal(glass.length, 2, glass.map((l) => l.label).join(','));
  assert.ok(glass.every((l) => l.unit === 'م²' && l.qty > 0));
});

t('سعر الزجاج من الكتالوج، ومش مسجّل = مش معروف', () => {
  const withPrices = { ...S, glass: { ...(S.glass || {}), 'سنجل 6': { ...(S.glass || {})['سنجل 6'], pricePerM2: 300 }, 'سيكوريت 8': { ...(S.glass || {})['سيكوريت 8'], pricePerM2: 0 } } };
  const rep = materialsReport(order(unit()), withPrices);
  const plain = rep.glass.find((g) => g.key === 'سنجل 6');
  const sec = rep.glass.find((g) => g.key === 'سيكوريت 8');
  assert.equal(plain.pricePerM2, 300);
  assert.ok(plain.cost > 0);
  assert.equal(sec.cost, null);
});

// الألواح ما بتتحسبش مرتين: مجموع ألواح الحوايز = مجموع الألواح في ورقة الزجاج
t('حويزين بنفس النوع = سطر واحد بألواحهم مجموع', () => {
  const rep = materialsReport(order(unit({ glassBySash: ['سنجل 6', 'سنجل 6'] })), S);
  assert.equal(rep.glass.length, 1, rep.glass.map((g) => `${g.key}:${g.qty}`).join(','));
  assert.equal(rep.glass[0].qty, 2, String(rep.glass[0].qty));
});
t('مجموع ألواح الحوايز = مجموع ألواح ورقة الزجاج', () => {
  for (const bySash of [['سنجل 6', 'سيكوريت 8'], ['سنجل 6', 'سنجل 6'], ['سنجل 6', 'سيكوريت 8', 'سنجل 6']]) {
    const u = unit({ sashes: bySash.length, glassBySash: bySash, leaves: bySash.length });
    const rep = materialsReport(order(u), S);
    const panelsInSheet = rep.glass.reduce((a, g) => a + g.qty, 0);
    const bays = bySash.length;
    assert.equal(panelsInSheet, bays, `${bySash.join('+')}: الورقة ${panelsInSheet} والتوقّع ${bays}`);
  }
});
t('مساحة الورقة = مجموع مساحة كل لوح مرة واحدة', () => {
  const u = unit({ sashes: 2, glassBySash: ['سنجل 6', 'سنجل 6'] });
  const rep = materialsReport(order(u), S);
  const areaInSheet = rep.glass.reduce((a, g) => a + g.areaM2, 0);
  const panelArea = rep.glass.reduce((a, g) => a + (g.wCm * g.hCm / 10000) * g.qty, 0);
  assert.ok(Math.abs(areaInSheet - panelArea) < 0.02, `${areaInSheet} ≠ ${panelArea}`);
});

console.log(`${pass} اختبار ناجح (سُمك الزجاج لكل حويز)`);
