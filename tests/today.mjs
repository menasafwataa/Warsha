// ملخص النهاردة: مستحق اليوم، متأخر، جاهز يبدأ، ومستني خامات — من البيانات الموجودة
import assert from 'node:assert/strict';
import { todaySummary } from '../today.js';
import { DEFAULT_SETTINGS } from '../settings.js';
import { purchaseFromOrder, receiveInto } from '../purchaseorders.js';

let pass = 0;
const t = (n, f) => { f(); pass++; console.log('  ✓', n); };
const unit = () => ({ id: 'u1', system: 'sliding', widthCm: 200, heightCm: 140, count: 1, leaves: 2, profileSystem: 'mac_jumbo100', glass: 'سنجل 6', sashes: 2 });
const order = (over = {}) => ({ id: 'o1', customerId: 'c1', customer: { name: 'عميل' }, material: 'aluminium', pricePerM2: 5500, priceByType: {}, extras: [], units: [unit()], total: 5000, deliveryDate: '2026-12-13', stage: 'new', ...over });
const S = DEFAULT_SETTINGS;

t('أمر ميعاده النهاردة بيظهر في المستحق النهاردة', () => {
  const s = todaySummary({ orders: [order()], settings: S, today: '2026-12-13' });
  assert.equal(s.dueToday.length, 1);
  assert.equal(s.dueToday[0].id, 'o1');
});

t('أمر ميعاده فات بيظهر متأخر', () => {
  const s = todaySummary({ orders: [order({ deliveryDate: '2026-12-01' })], settings: S, today: '2026-12-13' });
  assert.equal(s.late.length, 1);
  assert.ok(s.late[0].detail.includes('متأخر'));
});

t('أمر تم مش بيتحسب', () => {
  const s = todaySummary({ orders: [order({ stage: 'done' })], settings: S, today: '2026-12-13' });
  assert.equal(s.dueToday.length + s.late.length + s.ready.length + s.waiting.length, 0);
});

t('أمر جاهز وناقص بيبان في المكان الصح', () => {
  const po = purchaseFromOrder(order(), S, {});
  const dels = receiveInto(po, po.lines.map((l) => ({ ...l })), { date: '2026-12-12' });
  const s1 = todaySummary({ orders: [order()], settings: S, today: '2026-12-13' });
  assert.equal(s1.waiting.length, 1);
  assert.ok(s1.waiting[0].open > 0);
  const s2 = todaySummary({ orders: [order()], requests: [po], deliveries: dels, settings: S, today: '2026-12-13' });
  assert.equal(s2.ready.length, 1, 'المفروض بقى جاهز');
  assert.equal(s2.waiting.length, 0);
});

t('مفيش أوامر = ملخص فاضي مش أرقام مخترعة', () => {
  const s = todaySummary({ orders: [], settings: S, today: '2026-12-13' });
  assert.equal(s.total, 0);
  assert.deepEqual(s.dueToday, []);
});

console.log(`\n${pass} اختبار ناجح (ملخص النهاردة)`);
