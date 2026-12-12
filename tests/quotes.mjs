// اختبارات عروض السعر والموافقة والإصدارات
import assert from 'node:assert/strict';
import { quoteVersion, nextVersionNumber, approveQuote, quoteStatus, diffVersions, versionsOf } from '../quotes.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('  ✓', name); };

const order = { id: 'o1', terms: { name: '٥٠٪ مقدم' } };
const computed = {
  sale: 10000,
  perM2: { sale: 500 },
  items: [
    { name: 'شباك', widthCm: 200, heightCm: 150, areaM2: 3, pricePerM2: 500, total: 1500, color: 'أبيض' },
    { name: 'باب', widthCm: 100, heightCm: 220, areaM2: 2.2, pricePerM2: 500, total: 1100, color: 'خشبي' }
  ]
};

t('نسخة العرض بتحفظ البنود والإجمالي', () => {
  const v = quoteVersion(order, computed, { date: '2026-12-12' });
  assert.equal(v.orderId, 'o1');
  assert.equal(v.version, 1);
  assert.equal(v.total, 10000);
  assert.equal(v.items.length, 2);
  assert.equal(v.items[0].pricePerM2, 500);
  assert.equal(v.terms, '٥٠٪ مقدم');
  assert.equal(v.approved, null);
});

t('رقم النسخة الجديدة', () => {
  assert.equal(nextVersionNumber([]), 1);
  assert.equal(nextVersionNumber([{ version: 1 }, { version: 3 }]), 4);
});

t('الموافقة بتتسجل على النسخة', () => {
  const v = approveQuote(quoteVersion(order, computed), { by: 'أحمد', channel: 'واتساب', date: '2026-12-13' });
  assert.equal(v.approved.by, 'أحمد');
  assert.equal(v.approved.at, '2026-12-13');
  assert.equal(v.approved.channel, 'واتساب');
});

t('نسخة واحدة معتمدة = مش محتاجة موافقة جديدة', () => {
  const v1 = approveQuote(quoteVersion(order, computed, { version: 1 }), { by: 'أحمد' });
  const st = quoteStatus([v1]);
  assert.equal(st.approved.id, v1.id);
  assert.equal(st.stale, false);
  assert.equal(st.unapproved, false);
});

t('تعديل بعد الموافقة = محتاج موافقة جديدة', () => {
  const v1 = approveQuote(quoteVersion(order, computed, { version: 1 }), { by: 'أحمد' });
  const v2 = quoteVersion(order, { ...computed, sale: 11000 }, { version: 2 });
  const st = quoteStatus([v1, v2]);
  assert.equal(st.latest.version, 2);
  assert.equal(st.approved.version, 1);
  assert.equal(st.stale, true);
});

t('مفيش موافقة لسه', () => {
  const st = quoteStatus([quoteVersion(order, computed)]);
  assert.equal(st.unapproved, true);
  assert.equal(st.approved, null);
});

t('المقارنة بين نسختين: سعر اتغير', () => {
  const a = quoteVersion(order, computed, { version: 1 });
  const b = quoteVersion(order, { ...computed, sale: 11000, items: [{ ...computed.items[0], pricePerM2: 600, total: 1800 }, computed.items[1]] }, { version: 2 });
  const d = diffVersions(a, b);
  assert.equal(d.same, false);
  assert.equal(d.changed.length, 1);
  assert.equal(d.changed[0].item.name, 'شباك');
  assert.equal(d.changed[0].fields.find((f) => f.field === 'pricePerM2').from, 500);
  assert.equal(d.totalDelta, 1000);
});

t('المقارنة: بند اتزود وبند اتشال', () => {
  const a = quoteVersion(order, computed, { version: 1 });
  const b = quoteVersion(order, { ...computed, items: [computed.items[0], { name: 'شيش', widthCm: 120, heightCm: 120, areaM2: 1.44, pricePerM2: 500, total: 720 }] }, { version: 2 });
  const d = diffVersions(a, b);
  assert.equal(d.added.length, 1);
  assert.equal(d.removed.length, 1);
  assert.equal(d.removed[0].name, 'باب');
});

t('نسختين زي بعض = مفيش فرق', () => {
  const a = quoteVersion(order, computed, { version: 1 });
  const b = quoteVersion(order, computed, { version: 2 });
  assert.equal(diffVersions(a, b).same, true);
});

t('نسخ أمر واحد بس', () => {
  const v1 = quoteVersion(order, computed, { version: 1 });
  const v2 = quoteVersion({ id: 'o2' }, computed, { version: 1 });
  const v3 = quoteVersion(order, computed, { version: 2 });
  assert.equal(versionsOf('o1', [v1, v2, v3]).length, 2);
});

t('النسخ مرتبة بالرقم', () => {
  const v2 = quoteVersion(order, computed, { version: 2 });
  const v1 = quoteVersion(order, computed, { version: 1 });
  assert.deepEqual(versionsOf('o1', [v2, v1]).map((v) => v.version), [1, 2]);
});

console.log(`\n✓ ${pass} اختبار ناجح (عروض السعر)`);

// ===== أمر شغل من العرض =====
import { draftFromQuote, quoteUsedInOrder } from '../quotes.js';

t('مسودة أمر من عرض معتمد', () => {
  const q = quoteVersion({ id: 'o1', customerId: 'c1' }, computed, { version: 2, date: '2026-12-12' });
  q.perM2 = 500;
  const d = draftFromQuote(q, { profileSystems: { mac: {} }, defaultProfileSystem: 'mac', systems: { sliding: { leaves: 2 } } });
  assert.equal(d.units.length, 2);
  assert.equal(d.units[0].widthCm, 200);
  assert.equal(d.units[0].count, 1);
  assert.equal(d.pricePerM2, 500);
  assert.equal(d.fromQuoteId, q.id);
  assert.match(d.note, /نسخة 2/);
});

t('العرض اللي اتعمل منه أمر مايتعملش تاني', () => {
  const q = quoteVersion({ id: 'o1' }, computed, { version: 1 });
  assert.equal(quoteUsedInOrder(q, []), null);
  assert.equal(quoteUsedInOrder(q, [{ id: 'o9', fromQuoteId: q.id }]).id, 'o9');
});
