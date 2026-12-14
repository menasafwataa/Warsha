// تكلفة الأمر من مصدر واحد، وجواها بند الدهان بقيمة صفر لحد ما يتقرر.
import { orderProfit } from '../orderprofit.js';

let pass = 0;
const fails = [];
const ok = (c, n, x = '') => { if (c) pass++; else fails.push(n + (x ? ' — ' + x : '')); };

const settings = { profileSystems: { ref: { name: 'مرجعي' } }, bar: { lengthMm: 6000 } };
const order = { id: 'o1', total: 5000, units: [], customer: { name: 'عميل' } };
const base = orderProfit({ order, settings, returns: [] });
ok(base.paintingBatches === 0, 'بند الدهان موجود وبصفر', String(base.paintingBatches));
ok(base.paintingPending === true, 'ومعلّم إنه مستني قرار', String(base.paintingPending));

// دهان بأمر تاني ما يدخلش في الأمر ده
const other = orderProfit({ order, settings, returns: [], paintingBatches: [{ orderId: 'o2', cost: 900 }] });
ok(other.paintingBatches === 0, 'دهان أمر تاني ما يتحسبش');
// دهان للأمر ده: بيتحسب (لما يتقرر) ومكتوب
const mine = orderProfit({ order, settings, returns: [], paintingBatches: [{ orderId: 'o1', cost: 900 }] });
ok(mine.paintingBatches === 900, 'دهان الأمر بيتحسب لما يبقى ليه مستند', String(mine.paintingBatches));

if (fails.length) {
  console.error(`\n✗ ${fails.length} اختبار فشل من ${pass + fails.length}`);
  for (const f of fails) console.error('  - ' + f);
  process.exit(1);
}
console.log(`✓ ${pass} اختبار ناجح (تكلفة الأمر وبند الدهان)`);
