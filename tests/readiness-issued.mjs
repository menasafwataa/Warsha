// كارت جاهزية التنفيذ: الرقم فوق لازم يتجمع من السطور اللي تحته.
// «اتصرف من المخزن» بند خلص — كان بيتحسب ناقص، فالكارت يرسم ✓ أخضر ويقول «ناقص ٤ · ٢ من ٦».
// وكل حالة ليها أيقونة ولون: «اتطلبت» كانت بتطلع undefined على الشاشة.
import assert from 'node:assert/strict';
import { orderReadiness, READY_DONE_STATES, READY_STATE_ICONS, READY_STATE_COLORS } from '../readiness.js';
import { purchaseFromOrder, receiveInto } from '../purchaseorders.js';
import { DEFAULT_SETTINGS } from '../settings.js';
import { t as tr, setLang } from '../i18n.js';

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
const ctx = (over = {}) => ({ settings: S, requests: [], deliveries: [], issues: [], ...over });
const byKey = (r) => Object.fromEntries(r.items.map((i) => [i.key, i]));
const needBars = () => byKey(orderReadiness(order(), ctx())).materials.params.need;

t('الأمر اللي خاماته كلها اتصرفت من المخزن: البند خلص مش ناقص', () => {
  const need = needBars();
  assert.ok(need > 0, 'الأمر لازم يطلب عواد');
  const r = orderReadiness(order(), ctx({ issues: [{ orderId: 'o1', lines: [{ profileSystem: 'mac_jumbo100', role: 'frame', bars: need }] }] }));
  const k = byKey(r);
  assert.equal(k.materials.state, 'issued');
  assert.ok(!r.openKeys.includes('materials'), 'البند اللي اتصرف مايتحسبش ناقص');
});

t('الرقم فوق = عدد السطور اللي مش خلصت', () => {
  const need = needBars();
  const cases = [
    ctx(),
    ctx({ issues: [{ orderId: 'o1', lines: [{ profileSystem: 'mac_jumbo100', role: 'frame', bars: need }] }] }),
    ctx({ issues: [{ orderId: 'o1', lines: [{ profileSystem: 'mac_jumbo100', role: 'frame', bars: Math.max(1, Math.floor(need / 2)) }] }] })
  ];
  for (const c of cases) {
    const r = orderReadiness(order(), c);
    const openByLines = r.items.filter((i) => !READY_DONE_STATES.includes(i.state)).length;
    assert.equal(r.open, openByLines);
    assert.equal(r.ready, openByLines === 0);
  }
});

t('الخامات اللي اتصرفت جزئيًا بتبقى «ناقص» بالرقم الصح', () => {
  const need = needBars();
  const half = Math.max(1, Math.floor(need / 2));
  const r = orderReadiness(order(), ctx({ issues: [{ orderId: 'o1', lines: [{ profileSystem: 'mac_jumbo100', role: 'frame', bars: half }] }] }));
  const k = byKey(r);
  if (half >= need) { assert.equal(k.materials.state, 'issued'); return; }
  assert.equal(k.materials.state, 'partial');
  assert.equal(k.materials.params.issued, half);
  assert.ok(r.openKeys.includes('materials'));
});

t('كل حالة في الكارت ليها أيقونة ولون — مفيش undefined', () => {
  const states = new Set();
  const need = needBars();
  const po = purchaseFromOrder(order(), S, {});
  const runs = [
    ctx(),
    ctx({ requests: [{ ...po, status: 'draft' }] }),
    ctx({ requests: [po] }),
    ctx({ issues: [{ orderId: 'o1', lines: [{ profileSystem: 'mac_jumbo100', role: 'frame', bars: need }] }] })
  ];
  for (const c of runs) for (const it of orderReadiness(order(), c).items) states.add(it.state);
  assert.ok(states.has('ordered'), 'لازم نقيس حالة «اتطلبت» كمان');
  for (const st of states) {
    assert.ok(READY_STATE_ICONS[st], `الحالة ${st} من غير أيقونة`);
    assert.ok(READY_STATE_COLORS[st], `الحالة ${st} من غير لون`);
  }
});

t('سطر «المقاسات والتصميم» اللي خلص مش بكلمة الزرار', () => {
  setLang('ar');
  const done = tr('ready.design.done');
  const btn = tr('ready.fix');
  assert.equal(done, 'تام', 'السطر لازم يقول «تام»');
  assert.notEqual(done, btn, 'نفس كلمة زرار الإصلاح بتتقرا كإن فيه حاجة ناقصة');
  setLang('en');
  assert.equal(tr('ready.design.done'), 'Complete');
  setLang('ar');
});

console.log(`\n${pass} اختبار ناجح (جاهزية التنفيذ — الصرف من المخزن)`);
