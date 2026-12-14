// سعر الإكسسوار من غير مصدر وتاريخ مش سعر يعتمد عليه، والسوق متغير فبيقدم.
import { newCatalogItem, upsertItem, priceState, PRICE_STALE_DAYS } from '../accessories.js';

let pass = 0;
const fails = [];
const ok = (c, n, x = '') => { if (c) pass++; else fails.push(n + (x ? ' — ' + x : '')); };

const S = {};
const a = upsertItem(S, { name: 'مفصلة', price: 45, priceSource: 'قايمة مورد النور — 1 ديسمبر', priceUpdatedAt: '2026-12-01' });
ok(a.price === 45, 'السعر اتسجل');
ok(a.priceUpdatedAt === '2026-12-01', 'تاريخ السعر اتسجل', a.priceUpdatedAt);
ok(priceState(a, '2026-12-10').state === 'ok', 'سعر حديث ومصدره متسجل');

// عدّى ٣٠ يوم → قديم
ok(priceState(a, '2027-01-15').state === 'stale', 'عدّى ٣٠ يوم: قديم — راجعه', String(priceState(a, '2027-01-15').days));
ok(PRICE_STALE_DAYS === 30, 'الحد ٣٠ يوم');

// تغيير السعر بيسجل في السجل بالتاريخ والمصدر
const b = upsertItem(S, { ...a, price: 52, priceSource: 'عرض مورد 10 ديسمبر', priceUpdatedAt: '2026-12-10' });
ok(b.price === 52, 'السعر الجديد');
ok(b.priceHistory.length === 1, 'فيه سطر في سجل التغيير', String(b.priceHistory.length));
ok(b.priceHistory[0].from === 45 && b.priceHistory[0].to === 52, 'السجل فيه القديم والجديد');
ok(b.priceHistory[0].source === 'عرض مورد 10 ديسمبر', 'والسجل فيه المصدر');

// من غير مصدر → من غير مصدر (مش «سليم»)
const c = upsertItem(S, { name: 'مقبض', price: 90, priceUpdatedAt: '2026-12-10' });
ok(priceState(c, '2026-12-11').state === 'nosource', 'سعر من غير مصدر ما يبقاش سليم');
// من غير تاريخ → nodate
const d = upsertItem(S, { name: 'سيلكون', price: 30, priceSource: 'كلام المورد' });
ok(priceState(d, '2026-12-11').state === 'nodate', 'من غير تاريخ: nodate');
// من غير سعر → none (مش صفر)
ok(priceState(newCatalogItem({ name: 'زجاج' }), '2026-12-11').state === 'none', 'من غير سعر: مش متسجل');

if (fails.length) {
  console.error(`\n✗ ${fails.length} اختبار فشل من ${pass + fails.length}`);
  for (const f of fails) console.error('  - ' + f);
  process.exit(1);
}
console.log(`✓ ${pass} اختبار ناجح (سعر الإكسسوار: مصدر وتاريخ وقديم)`);
