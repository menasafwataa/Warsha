// «أضف الكل» في كتالوج الزجاج: الصنف اللي ليه مقابل موجود باسم تاني مايتضافش
// تاني بسعر صفر. الصنف المكرر بسعر صفر بيقفل سعر الأمر (الزجاج ١٬٥٧٦٫٧٢ → ٠).
import assert from 'node:assert/strict';
import { glassSeeds, glassSeedExists } from '../glass-catalogue.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('  ✓', name); };

const existing = {
  'سيكوريت 6': { name: 'زجاج سيكوريت ٦ مم', pricePerM2: 800, thicknessMm: 6 },
  'سيكوريت 8': { name: 'زجاج سيكوريت ٨ مم', pricePerM2: 1075, thicknessMm: 8 },
  'سنجل 6': { name: 'زجاج سنجل ٦ مم', pricePerM2: 500 }
};
const seeds = glassSeeds();
const added = seeds.filter((s) => !glassSeedExists(s, existing));

t('سيكوريت ٦ و٨ الموجودين بيتخطوا (أرقام عربية مقابل لاتينية)', () => {
  const names = seeds.filter((s) => glassSeedExists(s, existing)).map((s) => s.name);
  assert.ok(names.includes('سيكوريت (مقسّى) 6 مم'));
  assert.ok(names.includes('سيكوريت (مقسّى) 8 مم'));
});

t('السماكة اللي مش موجودة بتتضاف', () => {
  assert.ok(added.some((s) => s.name === 'سيكوريت (مقسّى) 12 مم'));
});

t('مفيش صنف بيتضاف مرتين', () => {
  const keys = new Set(added.map((s) => s.key));
  assert.equal(keys.size, added.length);
});

t('إعدادات فاضية = كل الأصناف بتتضاف', () => {
  assert.equal(seeds.filter((s) => !glassSeedExists(s, {})).length, seeds.length);
});

t('الزجاج السادة الموجود بيتخطى (اسم مختلف لنفس النوع)', () => {
  const s = { key: 'clear_6', name: 'سادة (شفاف) 6 مم', thicknessMm: 6, family: 'clear' };
  assert.equal(glassSeedExists(s, { g: { name: 'زجاج سادة ٦ مم', thicknessMm: 6 } }), true);
});

console.log(`\n${pass} اختبار ناجح (كتالوج الزجاج)`);
