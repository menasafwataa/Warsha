// الباب: رسالة الناقص بتقول المقاس بالاسم، ولما يتسجل الباب بيتسعر
import assert from 'node:assert/strict';
import { DEFAULT_SETTINGS } from '../settings.js';
import { computeOrder } from '../model.js';
import { buildItem } from '../geometry.js';

let pass = 0;
const t = (n, f) => { f(); pass++; console.log('  ✓ ' + n); };
const S = JSON.parse(JSON.stringify(DEFAULT_SETTINGS));
const door = { id: 'd1', system: 'door', kind: 'door', widthCm: 100, heightCm: 210, leaves: 1, count: 1, profileSystem: 'mac_sonata45', color: 'أبيض' };

t('الرسالة بتقول الناقص بالاسم مش «التخصيم مش متسجل» وبس', () => {
  let err = null;
  try { buildItem(door, S); } catch (e) { err = e; }
  assert.ok(err, 'لازم ترمي');
  assert.match(err.message, /ناقص مقاس الزجاج \(عرض × ارتفاع\)/);
  assert.match(err.message, /درفة واحدة/);
  assert.match(err.message, /سوناتا/);
  assert.deepEqual(err.missingDeduction.need, ['عرض الزجاج', 'ارتفاع الزجاج']);
});

t('الباب قبل تسجيل الزجاج: الأمر مش متسعر ومش صفر', () => {
  const c = computeOrder({ units: [door], pricePerM2: 3000, material: 'aluminium' }, S);
  assert.equal(c.lines.length, 0);
  assert.equal(c.total, 0);
  assert.match(c.error || '', /مقاس الزجاج/);
});

t('لما الزجاج يتسجل: الباب بيتسعر بالمتر زي الشباك', () => {
  const S2 = JSON.parse(JSON.stringify(DEFAULT_SETTINGS));
  const rule = S2.profileSystems.mac_sonata45.rules.door['1'];
  rule.glassW = { base: 'W', offset: -21 };
  rule.glassH = { base: 'H', offset: -12.1 };
  const c = computeOrder({ units: [door], pricePerM2: 3000, material: 'aluminium' }, S2);
  assert.equal(c.error, null);
  assert.equal(c.lines.length, 1);
  assert.equal(Math.round(c.areaM2 * 100) / 100, 2.1);
  assert.equal(c.total, 6300);
});

console.log(`\n✓ ${pass} اختبار ناجح (رسالة تخصيم الباب + سعره)`);
