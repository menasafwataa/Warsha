// أمر شراء مجمّع من أمر شغل: قطاعات + زجاج + إكسسوار في مستند واحد، بكميات متجمّعة.
import assert from 'node:assert/strict';
import { purchaseFromOrder, purchaseLinesFromOrder, poProgress } from '../purchaseorders.js';
import { DEFAULT_SETTINGS } from '../settings.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('  ✓', name); };
const S = DEFAULT_SETTINGS;

const order = {
  id: 'o1',
  material: 'aluminium',
  units: [
    { id: 'u1', system: 'sliding', widthCm: 150, heightCm: 140, count: 2, leaves: 2, color: 'أبيض', glass: 'سنجل 6', profileSystem: 'mac_jumbo100' },
    { id: 'u2', system: 'sliding', widthCm: 150, heightCm: 140, count: 1, leaves: 2, color: 'أبيض', glass: 'سنجل 6', profileSystem: 'mac_jumbo100' }
  ]
};

const po = purchaseFromOrder(order, S, { supplierId: 'sup1' });
t('المستند اتكوّن', () => assert.equal(po.kind, 'purchaseRequest'));
t('مربوط بالمورد', () => assert.equal(po.supplierId, 'sup1'));
t('مربوط بالأمر', () => assert.equal(po.orderId, 'o1'));
t('فيه بنود', () => assert.ok(po.lines.length > 0, String(po.lines.length)));
t('فيه سطور قطاعات', () => assert.ok(po.lines.some((l) => l.kind === 'profile')));
t('فيه سطر زجاج متجمّع', () => {
  const g = po.lines.filter((l) => l.kind === 'glass');
  assert.ok(g.length >= 1, g.map((x) => x.label).join(','));
  assert.ok(g[0].qty > 0);
  assert.equal(g[0].unit, 'م²');
});
t('الكميات متجمّعة مش سطر لكل وحدة', () => {
  const p = po.lines.filter((l) => l.kind === 'profile');
  const keys = p.map((l) => `${l.profileSystem}|${l.role}|${l.color}`);
  assert.equal(new Set(keys).size, keys.length, 'فيه تكرار في سطور القطاعات');
});
t('كل سطر ليه وحدة وكمية', () => assert.ok(po.lines.every((l) => l.unit && l.qty > 0)));
t('المتبقي بيتحسب على الكمية', () => {
  const prog = poProgress(po, []);
  assert.ok(prog.remaining > 0);
});
t('أمر من غير وحدات مبيطلعش بنود', () => {
  const empty = purchaseFromOrder({ id: 'o2', units: [] }, S, {});
  assert.equal(empty.lines.length, 0);
});
t('معاينة قبل الإنشاء بنفس البنود', () => {
  const pre = purchaseLinesFromOrder(order, S);
  assert.equal(pre.count, po.lines.length);
});

console.log(`${pass} اختبار ناجح (أمر الشراء المجمّع)`);
