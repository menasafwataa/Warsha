// فاتورة شراء مربوطة بطلبية: البضاعة تدخل المخزون مرة واحدة.
// العيب اللي التست بيمنعه (مقاس على v1113): استلام الطلبية دخل 10 أعواد،
// وفاتورة الشراء المربوطة بيها دخلت 10 كمان → الكمية وقيمة المخزون اتضاعفوا.
import assert from 'node:assert/strict';
import { invoiceDeliveries, deliveriesOfPurchase } from '../purchases.js';

let pass = 0;
const ok = (n, f) => { f(); pass += 1; console.log('  ✓ ' + n); };
const mk = (b) => ({ ...b, id: 'dlv-' + Math.random().toString(36).slice(2, 7) });

const po = { id: 'po1', supplierId: 's1', lines: [{ profileSystem: 'mac_jumbo100', role: 'frame', color: 'أبيض', bars: 10, pricePerBar: 2500 }] };
const received = { id: 'dlv1', poId: 'po1', poLineKey: 'mac_jumbo100|frame|أبيض', profileSystem: 'mac_jumbo100', role: 'frame', color: 'أبيض', bars: 10, pricePerBar: 2500 };
const inv = { number: 1, supplierId: 's1', date: '2026-12-28', terms: 'credit', lines: [{ profileSystem: 'mac_jumbo100', role: 'frame', color: 'أبيض', bars: 10, pricePerBar: 2500 }] };

ok('فاتورة مربوطة بطلبية مستلمة بالكامل: مفيش توريد جديد', () => {
  const list = invoiceDeliveries(inv, { po, deliveries: [received], makeDelivery: mk });
  assert.equal(list.length, 0, 'دخلت كمية مكررة');
});

ok('فاتورة مش مربوطة: التوريد عادي', () => {
  const list = invoiceDeliveries(inv, { po: null, deliveries: [received], makeDelivery: mk });
  assert.equal(list.length, 1);
  assert.equal(list[0].bars, 10);
});

ok('فاتورة أكتر من المستلم: بيتورّد الفرق بس', () => {
  const big = { ...inv, lines: [{ ...inv.lines[0], bars: 14 }] };
  const list = invoiceDeliveries(big, { po, deliveries: [received], makeDelivery: mk });
  assert.equal(list.length, 1);
  assert.equal(list[0].bars, 4);
});

ok('استلام جزئي: الفرق بين المستلم والفاتورة', () => {
  const part = { ...received, bars: 6 };
  const list = invoiceDeliveries(inv, { po, deliveries: [part], makeDelivery: mk });
  assert.equal(list[0].bars, 4);
});

ok('من غير استلام خالص: الفاتورة هي اللي بتورّد', () => {
  const list = invoiceDeliveries(inv, { po, deliveries: [], makeDelivery: mk });
  assert.equal(list.length, 1);
  assert.equal(list[0].bars, 10);
});

ok('التوريد العادي لسه بيشتغل زي الأول', () => {
  assert.equal(deliveriesOfPurchase(inv, { makeDelivery: mk }).length, 1);
});

console.log(`\n${pass} اختبار ناجح (فاتورة شراء مربوطة بطلبية — المخزون مرة واحدة)`);
