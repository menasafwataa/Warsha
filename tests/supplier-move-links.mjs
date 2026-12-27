// ربط حركات المورد القديمة بفواتير الشراء — بالـid بس، وidempotent.
// العيب (مراجعة #١٣): حركة «شراء» من غير ربط كانت بتتحسب فوق فاتورتها (٢٬٤٠٠ بدل ١٬٤٠٠).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { linkPurchaseMoves, isMoveLinked } from '../supplierlinks.js';

const P = (id, sup, amount, date) => ({ id, supplierId: sup, amount, date });
const M = (id, sup, amount, date, extra = {}) => ({ id, supplierId: sup, amount, date, kind: 'purchase', ...extra });

const purchases = [P('pu1', 's1', 400, '2026-12-01'), P('pu2', 's1', 600, '2026-12-02'), P('pu3', 's1', 600, '2026-12-02')];
const moves = [
  M('m1', 's1', 400, '2026-12-01'),            // مطابقة وحيدة → تتربط
  M('m2', 's1', 600, '2026-12-02'),            // فاتورتين محتملتين → ما تتربطش وتتسجل
  M('m3', 's1', 300, '2026-12-05'),            // مفيش فاتورة → تفضل بدون فاتورة
  M('m4', 's1', 600, '2026-12-02', { purchaseId: 'pu2' }) // مربوطة أصلاً → ما تتلمسش
];

const r1 = linkPurchaseMoves(moves, purchases);
assert.deepEqual(r1.links, [{ moveId: 'm1', purchaseId: 'pu1' }], 'الربط الوحيد بس');
assert.equal(r1.ambiguous.length, 1, 'المبهمة بتتسجل');
assert.equal(r1.ambiguous[0].moveId, 'm2');
assert.ok(!r1.links.some((l) => l.moveId === 'm4'), 'المربوطة ما اتلمستش');
assert.ok(!r1.links.some((l) => l.moveId === 'm3'), 'اللي مالهاش فاتورة ما اتخترعتش');

// idempotent: تشغيل تاني على نفس البيانات بعد تطبيق الربط → صفر روابط جديدة
const applied = moves.map((m) => {
  const l = r1.links.find((x) => x.moveId === m.id);
  return l ? { ...m, purchaseId: l.purchaseId } : m;
});
const r2 = linkPurchaseMoves(applied, purchases);
assert.equal(r2.links.length, 0, 'التشغيل التاني ما بيربطش حاجة تانية');
assert.equal(r2.ambiguous.length, 1, 'المبهمة تفضل مبهمة');

// الحركة المربوطة بأي شكل بتتحسب مربوطة
assert.ok(isMoveLinked({ purchaseId: 'x' }), 'purchaseId');
assert.ok(isMoveLinked({ invoiceId: 'x' }), 'invoiceId');
assert.ok(isMoveLinked({ sourcePurchaseId: 'x' }), 'sourcePurchaseId');
assert.ok(!isMoveLinked({}), 'فاضية = مش مربوطة');

// مبلغ مختلف ما يتربطش
const diff = linkPurchaseMoves([M('m9', 's1', 401, '2026-12-01')], purchases);
assert.equal(diff.links.length, 0, 'المبلغ لازم يطابق بالقرش');

// مورد مختلف ما يتربطش
const other = linkPurchaseMoves([M('m8', 's2', 400, '2026-12-01')], purchases);
assert.equal(other.links.length, 0, 'المورد لازم يطابق');

// التطبيق في التطبيق: الهجرة موجودة وبتتنادى في loadAll
{
  const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  assert.match(app, /async function migrateSupplierMoveLinks\(/, 'مفيش هجرة');
  assert.match(app, /await migrateSupplierMoveLinks\(\)/, 'الهجرة مش بتتنادى');
  assert.match(app, /linkPurchaseMoves\(moves, state\.purchases/, 'الهجرة مش بتستخدم المنطق المختبَر');
}

console.log('✓ supplier-move-links: ربط بالـid بس · المبهم يتسجل · idempotent');
