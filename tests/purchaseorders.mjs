// اختبارات طلبية المشتريات والاستلام
import assert from 'node:assert/strict';
import { purchaseRequest, receivedByLine, poProgress, receiveInto, poSummary, PO_STATUS } from '../purchaseorders.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('  ✓', name); };

const mk = () => purchaseRequest({
  supplierId: 'sup1', date: '2026-12-10', orderId: 'o1',
  lines: [
    { profileSystem: 'mac', role: 'frame', color: 'أبيض', bars: 10, barLengthMm: 6000, pricePerBar: 850 },
    { profileSystem: 'mac', role: 'sash', color: '', bars: 4, barLengthMm: 6000 }
  ]
});

t('الطلبية بتتولد مسودة ببنودها', () => {
  const po = mk();
  assert.equal(po.status, 'draft');
  assert.equal(po.lines.length, 2);
  assert.equal(po.lines[0].bars, 10);
  assert.equal(po.lines[1].pricePerBar, null);
});

t('بند بكمية صفر بيتشال', () => {
  const po = purchaseRequest({ lines: [{ profileSystem: 'mac', role: 'frame', bars: 0 }] });
  assert.equal(po.lines.length, 0);
});

t('طلبية من غير استلام: كله متبقي', () => {
  const p = poProgress(mk(), []);
  assert.equal(p.ordered, 14);
  assert.equal(p.received, 0);
  assert.equal(p.remaining, 14);
  assert.equal(p.status, 'draft');
});

t('مرسلة للمورد ولسه مفيش استلام', () => {
  const po = mk(); po.status = 'sent';
  assert.equal(poProgress(po, []).statusName, PO_STATUS.sent);
});

t('استلام كامل بيقفل الطلبية', () => {
  const po = mk(); po.status = 'sent';
  const dlv = receiveInto(po, [
    { profileSystem: 'mac', role: 'frame', color: 'أبيض', bars: 10, totalKg: 90 },
    { profileSystem: 'mac', role: 'sash', color: '', bars: 4, totalKg: 30 }
  ], { date: '2026-12-12' });
  assert.equal(dlv.length, 2);
  assert.equal(dlv[0].poId, po.id);
  assert.equal(dlv[0].bars, 10);
  const p = poProgress(po, dlv);
  assert.equal(p.remaining, 0);
  assert.equal(p.status, 'received');
});

t('استلام جزئي: المتبقي بيتحسب والباقي بيفضل مفتوح', () => {
  const po = mk(); po.status = 'sent';
  const dlv = receiveInto(po, [{ profileSystem: 'mac', role: 'frame', color: 'أبيض', bars: 6 }], { date: '2026-12-12' });
  const p = poProgress(po, dlv);
  assert.equal(p.received, 6);
  assert.equal(p.remaining, 8);
  assert.equal(p.status, 'partial');
  assert.equal(p.lines[0].remaining, 4);
});

t('استلام أكبر من المطلوب بيتقص على المتبقي', () => {
  const po = mk(); po.status = 'sent';
  const dlv = receiveInto(po, [{ profileSystem: 'mac', role: 'frame', color: 'أبيض', bars: 99 }], { date: '2026-12-12' });
  assert.equal(dlv[0].bars, 10);
});

t('استلام لبند مش في الطلبية مايتعملش', () => {
  const po = mk(); po.status = 'sent';
  const dlv = receiveInto(po, [{ profileSystem: 'mac', role: 'kick', color: '', bars: 5 }], { date: '2026-12-12' });
  assert.equal(dlv.length, 0);
});

t('استلام تاني بعد ما اكتملت مايعملش حاجة', () => {
  const po = mk(); po.status = 'sent';
  const first = receiveInto(po, [{ profileSystem: 'mac', role: 'frame', color: 'أبيض', bars: 10 }], { date: '2026-12-12' });
  const second = receiveInto(po, [{ profileSystem: 'mac', role: 'frame', color: 'أبيض', bars: 5 }], { date: '2026-12-13', deliveries: first });
  assert.equal(second.length, 0);
});

t('سعر السطر بيدخل مستند التوريد', () => {
  const po = mk(); po.status = 'sent';
  const dlv = receiveInto(po, [{ profileSystem: 'mac', role: 'frame', color: 'أبيض', bars: 10 }], { date: '2026-12-12' });
  assert.equal(dlv[0].pricePerBar, 850);
  assert.equal(dlv[0].amount, 8500);
});

t('سعر مش متسجل مايتخترعش', () => {
  const po = mk(); po.status = 'sent';
  const dlv = receiveInto(po, [{ profileSystem: 'mac', role: 'sash', color: '', bars: 4, totalKg: 30 }], { date: '2026-12-12' });
  assert.equal(dlv[0].amount, null);
});

t('مبلغ الطلبية والمفقود سعره', () => {
  const p = poProgress(mk(), []);
  assert.equal(p.amount, 8500);
  assert.equal(p.missingPrice, true);
});

t('ملخص الطلبيات', () => {
  const a = mk(); a.status = 'sent';
  const b = mk(); b.status = 'sent';
  const dlv = receiveInto(a, [{ profileSystem: 'mac', role: 'frame', color: 'أبيض', bars: 4 }], { date: '2026-12-12' });
  const s = poSummary([a, b], dlv);
  assert.equal(s.rows.length, 2);
  assert.equal(s.totals.ordered, 28);
  assert.equal(s.totals.received, 4);
  assert.equal(s.totals.remaining, 24);
  assert.equal(s.open, 2);
});

t('كل بند مستلم بيتعلّم في receivedByLine', () => {
  const po = mk(); po.status = 'sent';
  const dlv = receiveInto(po, [{ profileSystem: 'mac', role: 'frame', color: 'أبيض', bars: 3 }], { date: '2026-12-12' });
  const rec = receivedByLine(po, dlv);
  assert.equal(rec.get('mac|frame|أبيض'), 3);
});

t('استلام سطور أمر شراء مجمّع (ليها label): المتبقي بينزل لصفر', () => {
  const po = purchaseRequest({
    supplierId: 'sup1', date: '2026-12-10', orderId: 'o1',
    lines: [
      { kind: 'profile', label: 'جامبو · حلق · أبيض', profileSystem: 'mac', role: 'frame', color: 'أبيض', bars: 2, pricePerBar: 850 },
      { kind: 'glass', label: 'زجاج سنجل ٦ مم', unit: 'م²', qty: 2, pricePerUnit: 375 },
      { kind: 'accessory', label: 'عجل', unit: 'قطعة', qty: 4, pricePerUnit: 95 }
    ]
  });
  po.status = 'sent';
  const dlv = receiveInto(po, po.lines.map((l) => ({ ...l })), { date: '2026-12-12' });
  assert.equal(dlv.length, 3, 'مستندات التوريد');
  const p = poProgress(po, dlv);
  assert.equal(p.remaining, 0, 'المتبقي');
  assert.equal(p.status, 'received', p.status);
});

t('استلام جزئي لسطر عليه label: المتبقي صح', () => {
  const po = purchaseRequest({
    supplierId: 'sup1', date: '2026-12-10', orderId: 'o1',
    lines: [{ kind: 'glass', label: 'زجاج سيكوريت ٨ مم', unit: 'م²', qty: 5, pricePerUnit: 375 }]
  });
  po.status = 'sent';
  const dlv = receiveInto(po, [{ ...po.lines[0], bars: 2 }], { date: '2026-12-12' });
  const p = poProgress(po, dlv);
  assert.equal(p.received, 2, 'المستلم');
  assert.equal(p.remaining, 3, 'المتبقي');
});

console.log(`\n✓ ${pass} اختبار ناجح (طلبيات واستلام)`);
