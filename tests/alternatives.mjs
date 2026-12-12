// اختبارات مقارنة البدائل
import assert from 'node:assert/strict';
import { alternativeProfiles, alternativeColours, compareRow, alternativesTable } from '../alternatives.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('  ✓', name); };

const settings = {
  profileSystems: {
    mac_jumbo100: { name: 'جامبو ١٠٠', vendor: 'MAC', suits: ['sliding'] },
    mac_sonata45: { name: 'سوناتا ٤٥', vendor: 'MAC', suits: ['casement', 'door'] },
    ps_small: { name: 'PS صغير', suits: ['sliding', 'casement'] }
  },
  colors: [{ key: 'أبيض' }, { key: 'خشبي' }]
};

t('القطاعات اللي تنفع لنوع الشغل', () => {
  const p = alternativeProfiles(settings, 'sliding');
  assert.deepEqual(p.map((x) => x.key), ['mac_jumbo100', 'ps_small']);
});

t('كل القطاعات لو النوع مش معروف', () => {
  assert.equal(alternativeProfiles(settings, null).length, 3);
});

t('الألوان من الجدول والمخزون', () => {
  const c = alternativeColours(settings, ['رمادي']);
  assert.ok(c.includes('أبيض'));
  assert.ok(c.includes('رمادي'));
});

t('لون افتراضي لو مفيش حاجة', () => {
  assert.deepEqual(alternativeColours({}, []), ['أبيض']);
});

const base = { sale: 10000, coreCost: 7000, perM2: { sale: 500 }, billableM2: 20 };
const alt = { sale: 9000, coreCost: 7500, perM2: { sale: 450 }, billableM2: 20 };

t('صف المقارنة بيحسب الربح', () => {
  const r = compareRow('الأساس', base);
  assert.equal(r.sale, 10000);
  assert.equal(r.cost, 7000);
  assert.equal(r.profit, 3000);
  assert.equal(r.perM2, 500);
});

t('البديل الأرخص للعميل وأقل ربح', () => {
  const table = alternativesTable(base, [{ profileSystem: 'ps_small', colour: 'أبيض' }], () => alt);
  const row = table.rows[1];
  assert.equal(row.saleDelta, -1000);
  assert.equal(row.costDelta, 500);
  assert.equal(row.profitDelta, -1500);
  assert.equal(row.profit, 1500);
});

t('أفضل ربح وأرخص سعر بيتحددوا', () => {
  const table = alternativesTable(base, [
    { profileSystem: 'ps_small', colour: 'أبيض' },
    { profileSystem: 'mac_jumbo100', colour: 'خشبي' }
  ], (opt) => (opt.profileSystem === 'ps_small' ? alt : { sale: 12000, coreCost: 7000, perM2: { sale: 600 }, billableM2: 20 }));
  assert.equal(table.bestProfit.profileSystem, 'mac_jumbo100');
  assert.equal(table.cheapest.profileSystem, 'ps_small');
});

t('بديل فشل حسابه بيظهر مش بيختفي', () => {
  const table = alternativesTable(base, [{ profileSystem: 'x', colour: 'أبيض' }], () => null);
  assert.equal(table.rows.length, 2);
  assert.equal(table.rows[1].failed, true);
  assert.equal(table.rows[1].sale, null);
});

t('حساب بيرمي خطأ مايكسرش الجدول', () => {
  const table = alternativesTable(base, [{ profileSystem: 'y' }], () => { throw new Error('boom'); });
  assert.equal(table.rows[1].failed, true);
});

t('مفيش بدائل = الأساس بس', () => {
  const table = alternativesTable(base, [], () => null);
  assert.equal(table.rows.length, 1);
  assert.equal(table.bestProfit.label, 'الأساس');
});

t('بديل من غير تكلفة = ربحه مش معروف', () => {
  const table = alternativesTable(base, [{ profileSystem: 'z' }], () => ({ sale: 9000, billableM2: 20 }));
  assert.equal(table.rows[1].profit, null);
});

console.log(`\n✓ ${pass} اختبار ناجح (بدائل)`);
