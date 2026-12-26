// بضاعة دخلت من طلبية ومفيش فاتورة شراء: لازم تبان بقيمتها، وتتشال لما الفاتورة تتربط
import assert from 'node:assert/strict';
import { purchaseRequest, receiveInto, receivedUninvoiced } from '../purchaseorders.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('  ✓', name); };

const po = purchaseRequest({
  supplierId: 'sup1', date: '2026-12-10',
  lines: [{ profileSystem: 'mac', role: 'frame', color: 'أبيض', bars: 3, pricePerBar: 250 }]
});
const dlv = receiveInto(po, [{ profileSystem: 'mac', role: 'frame', color: 'أبيض', bars: 2 }], { date: '2026-12-12', deliveries: [] });

t('طلبية مستلمة جزئيًا من غير فاتورة بتظهر بقيمة المستلم', () => {
  const u = receivedUninvoiced([po], dlv, []);
  assert.equal(u.count, 1);
  assert.equal(u.bars, 2);
  assert.equal(u.total, 500); // ٢ عود × ٢٥٠
  assert.equal(u.rows[0].poId, po.id);
});

t('لما الفاتورة تتربط بالطلبية السطر بيتشال', () => {
  const u = receivedUninvoiced([po], dlv, [{ id: 'p1', poId: po.id, amount: 500 }]);
  assert.equal(u.count, 0);
  assert.equal(u.total, 0);
});

t('طلبية لسه ما استلمتش مش بتتحسب', () => {
  const u = receivedUninvoiced([po], [], []);
  assert.equal(u.count, 0);
});

t('سطر من غير سعر: القيمة مش معروفة مش صفر', () => {
  const noPrice = purchaseRequest({ supplierId: 'sup1', date: '2026-12-10', lines: [{ profileSystem: 'mac', role: 'frame', color: 'أبيض', bars: 2 }] });
  const d = receiveInto(noPrice, [{ profileSystem: 'mac', role: 'frame', color: 'أبيض', bars: 2 }], { date: '2026-12-12', deliveries: [] });
  const u = receivedUninvoiced([noPrice], d, []);
  assert.equal(u.count, 1);
  assert.equal(u.rows[0].value, null);
  assert.equal(u.total, null);
  assert.equal(u.missingPrice, 1);
});

console.log(`\n✓ ${pass} اختبار ناجح (بضاعة من غير فاتورة)`);
