// تكلفة الأمر من مصدر واحد، والدهان بقى داخل فيها بمستنداته الحقيقية.
import { orderProfit } from '../orderprofit.js';

let pass = 0;
const fails = [];
const ok = (c, n, x = '') => { if (c) pass++; else fails.push(n + (x ? ' — ' + x : '')); };

const settings = { profileSystems: { ref: { name: 'مرجعي' } }, bar: { lengthMm: 6000 } };
const order = { id: 'o1', total: 5000, units: [], customer: { name: 'عميل' } };
const batch = (orderId, bars, pricePerBar) => ({ id: 'b' + orderId, kind: 'paintingBatch', orderId, date: '2026-12-14', pricePerBar, lines: [{ profileSystem: 'ref', role: 'frame', color: 'أبيض', bars, barLengthMm: 6000 }] });

const none = orderProfit({ order, settings, returns: [], paintingBatches: [] });
ok(none.paintingBatches === 0 && none.paintingCount === 0, 'مفيش دهان: صفر ومفيش دفعات');

const mine = orderProfit({ order, settings, returns: [], paintingBatches: [batch('o1', 10, 25)] });
ok(mine.paintingBatches === 250, 'دهان الأمر بيتحسب (10 عود × 25)', String(mine.paintingBatches));
ok(mine.paintingCount === 1, 'دفعة واحدة');

const other = orderProfit({ order, settings, returns: [], paintingBatches: [batch('o1', 10, 25), batch('o2', 40, 25)] });
ok(other.paintingBatches === 250, 'دهان أمر تاني ما يدخلش', String(other.paintingBatches));

// دفعة من غير سعر: التكلفة مش معروفة، مش صفر
const unknown = orderProfit({ order, settings, returns: [], paintingBatches: [batch('o1', 10, null)] });
ok(unknown.paintingBatches === null, 'دفعة من غير سعر: الدهان مش معروف', String(unknown.paintingBatches));
ok(unknown.missing.includes('دهان'), 'وبيتكتب في الناقص');

if (fails.length) {
  console.error(`\n✗ ${fails.length} اختبار فشل من ${pass + fails.length}`);
  for (const f of fails) console.error('  - ' + f);
  process.exit(1);
}
console.log(`✓ ${pass} اختبار ناجح (تكلفة الأمر والدهان)`);
