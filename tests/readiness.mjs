// جاهزية أمر الشغل: كل بند من بيانات الأمر نفسه، والبند اللي الأمر مش مطالب بيه مايتقالش ناقص،
// وكل رابط بيفتح نفس الأمر/الطلبية على الخطوة اللي بتقفل البند.
import assert from 'node:assert/strict';
import { orderReadiness } from '../readiness.js';
import { purchaseFromOrder, receiveInto } from '../purchaseorders.js';
import { DEFAULT_SETTINGS } from '../settings.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('  ✓', name); };
const S = DEFAULT_SETTINGS;

const unit = (over = {}) => ({
  id: 'u1', system: 'sliding', widthCm: 200, heightCm: 140, count: 1,
  leaves: 2, profileSystem: 'mac_jumbo100', glass: 'سنجل 6', sashes: 2,
  glassBySash: ['سنجل 6', 'سيكوريت 8'], ...over
});
const order = (over = {}) => ({
  id: 'o1', customerId: 'c1', customer: { name: 'عميل' }, material: 'aluminium',
  pricePerM2: 5500, priceByType: {}, extras: [], units: [unit()],
  total: 5000, deliveryDate: '2026-12-20', ...over
});
const ctx = (over = {}) => ({ settings: S, requests: [], deliveries: [], ...over });
const byKey = (r) => Object.fromEntries(r.items.map((i) => [i.key, i]));

t('أمر من غير طلبيات: الخامات والزجاج والإكسسوارات ناقصة', () => {
  const r = orderReadiness(order(), ctx());
  const k = byKey(r);
  for (const key of ['materials', 'glass', 'accessories']) {
    assert.equal(k[key].state, 'missing', key);
    assert.ok(k[key].params.need > 0, key);
  }
  assert.equal(r.ready, false);
});

t('الأمر اللي مالوش زجاج ولا خامات: مفيش بنود ناقصة ليها', () => {
  const r = orderReadiness(order({ units: [unit({ system: 'hinged', glass: 'بدون' })] }), ctx());
  const keys = r.items.map((i) => i.key);
  for (const key of ['materials', 'glass', 'accessories']) assert.ok(!keys.includes(key), key + ' اتقال ناقص وهو مش مطلوب');
});

t('كل رابط بيفتح نفس الأمر أو الطلبية، مش شاشة رئيسية', () => {
  const r = orderReadiness(order(), ctx());
  for (const it of r.items) assert.match(it.href, /^#\/(order\/o1|request\/[^/]+)\//, it.key + ': ' + it.href);
});

t('طلب شراء كامل: الخامات بقت جاهزة والرابط على الطلبية نفسها', () => {
  const po = purchaseFromOrder(order(), S, {});
  const r = orderReadiness(order(), ctx({ requests: [po] }));
  const k = byKey(r);
  for (const key of ['materials', 'glass', 'accessories']) {
    assert.equal(k[key].state, 'ordered', key + ' المفروض اتطلبت ولسه ما وصلتش');
    assert.equal(k[key].href, `#/request/${po.id}`, key + ' الرابط مش على الطلبية');
  }
  // بعد الاستلام الكامل
  const arrived = po.lines.map((l) => ({ ...l, bars: l.bars }));
  const dels = receiveInto(po, arrived, { deliveries: [], date: '2026-12-14' });
  const r2 = orderReadiness(order(), ctx({ requests: [po], deliveries: dels }));
  const k2 = byKey(r2);
  for (const key of ['materials', 'glass', 'accessories']) {
    assert.equal(k2[key].state, 'done', key);
    assert.equal(k2[key].href, `#/request/${po.id}`, key + ' رابط غلط');
  }
});

t('استلام جزئي: البند بيقول المتبقي والرابط على الطلبية المفتوحة', () => {
  const po = purchaseFromOrder(order(), S, {});
  const firstProfile = po.lines.find((l) => (l.kind || 'profile') === 'profile');
  const half = Math.max(1, Math.floor(firstProfile.bars / 2));
  const dels = receiveInto(po, [{ ...firstProfile, bars: half }], { deliveries: [], date: '2026-12-14' });
  const r = orderReadiness(order(), ctx({ requests: [po], deliveries: dels }));
  const k = byKey(r);
  assert.equal(k.materials.state, 'partial');
  assert.ok(k.materials.params.left > 0);
  assert.equal(k.materials.href, `#/request/${po.id}`);
});

t('ميعاد التسليم: مش متحدد = ناقص، ومتحدد = جاهز', () => {
  const r = orderReadiness(order({ deliveryDate: '' }), ctx());
  assert.equal(byKey(r).delivery.state, 'missing');
  assert.equal(byKey(orderReadiness(order(), ctx())).delivery.state, 'done');
});

t('مقاس ناقص: بند المقاسات بيقول الناقص', () => {
  const r = orderReadiness(order({ units: [unit({ widthCm: 0 })] }), ctx());
  const d = byKey(r).design;
  assert.equal(d.state, 'missing');
  assert.ok(String(d.params.list || '').length > 0);
  assert.equal(d.href, '#/order/o1/edit');
});

t('كل حاجة تمام = جاهز يبدأ', () => {
  const po = purchaseFromOrder(order(), S, {});
  const dels = receiveInto(po, po.lines.map((l) => ({ ...l })), { deliveries: [], date: '2026-12-14' });
  const r = orderReadiness(order(), ctx({ requests: [po], deliveries: dels }));
  assert.equal(r.ready, true, r.openKeys.join(','));
  assert.equal(r.open, 0);
});

t('طلبية أمر تاني مش بتعدّي على الأمر ده', () => {
  const other = purchaseFromOrder(order({ id: 'o2' }), S, {});
  const r = orderReadiness(order(), ctx({ requests: [other] }));
  assert.equal(byKey(r).materials.state, 'missing');
});

t('الطلب اللي لسه مسودة بيتقال «اتطلبت» مش «وصلت»', () => {
  const po = { ...purchaseFromOrder(order(), S, {}), status: 'draft' };
  const k = byKey(orderReadiness(order(), ctx({ requests: [po] })));
  assert.equal(k.materials.state, 'ordered');
  assert.equal(k.materials.params.got, 0);
});

console.log(`\n${pass} اختبار ناجح (جاهزية التنفيذ)`);
