// الإكسسوار في تكلفة الأمر بمتوسط التوريد الفعلي، مش سعر الكتالوج.
import { orderProfit } from '../orderprofit.js';

let pass = 0;
const fails = [];
const ok = (c, n, x = '') => { if (c) pass++; else fails.push(n + (x ? ' — ' + x : '')); };

const settings = { profileSystems: { ref: { name: 'مرجعي' } }, bar: { lengthMm: 6000 } };
const order = { id: 'o1', total: 5000, units: [], customer: { name: 'عميل' } };
const deliveries = [{ id: 'd1', itemId: 'ac1', date: '2026-12-01', qty: 10, unitCost: 8 }];

// مفيش إكسسوار مطلوب: صفر ومش ناقص
const none = orderProfit({ order, settings, accessoryNeeds: [] });
ok(!none.missing.includes('إكسسوار'), 'مفيش إكسسوار مطلوب: مش مكتوب ناقص', String(none.accessories));
ok(!none.missing.includes('إكسسوار'), 'ومش مكتوب ناقص');

// مطلوب ومفيش صرف: مش معروفة
const needNoIssue = orderProfit({ order, settings, accessoryNeeds: [{ id: 'ac1', qty: 4 }], accessoryDeliveries: deliveries });
ok(needNoIssue.accessories === null, 'مطلوب ومفيش صرف: التكلفة مش معروفة', String(needNoIssue.accessories));
ok(needNoIssue.missing.includes('إكسسوار'), 'ومكتوبة في الناقص');

// مطلوب ومصروف: 4 × 8 = 32
const withIssue = orderProfit({
  order, settings, accessoryNeeds: [{ id: 'ac1', qty: 4 }], accessoryDeliveries: deliveries,
  accessoryIssues: [{ id: 'i1', orderId: 'o1', lines: [{ itemId: 'ac1', qty: 4 }] }]
});
ok(withIssue.accessories === 32, 'الإكسسوار بمتوسط التوريد 4 × 8 = 32', String(withIssue.accessories));
ok(!withIssue.missing.includes('إكسسوار'), 'ومش ناقص');

// صرف لأمر تاني ما يدخلش
const other = orderProfit({
  order, settings, accessoryNeeds: [{ id: 'ac1', qty: 4 }], accessoryDeliveries: deliveries,
  accessoryIssues: [{ id: 'i2', orderId: 'o2', lines: [{ itemId: 'ac1', qty: 4 }] }]
});
ok(other.accessories === null, 'صرف أمر تاني ما يتحسبش');

if (fails.length) {
  console.error(`\n✗ ${fails.length} اختبار فشل من ${pass + fails.length}`);
  for (const f of fails) console.error('  - ' + f);
  process.exit(1);
}
console.log(`✓ ${pass} اختبار ناجح (الإكسسوار في تكلفة الأمر)`);
