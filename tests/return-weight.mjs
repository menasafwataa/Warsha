// مرتجع الشراء لازم ينقّص الوزن مع الأعواد.
// العيب اللي اتصلح: ١٠ أعواد × ٦٠ كجم ثم مرتجع ٢ عود كانت الأعواد تبقى ٨ والوزن يفضل ٦٠،
// فأي حساب بالكيلو (تكلفة الكيلو، تقارير الوزن، الهالك) ياخد وزن أعواد مش موجودة.
import assert from 'node:assert/strict';
import { stockBalances } from '../stock.js';

let pass = 0;
const ok = (n, f) => { f(); pass++; console.log('  ✓ ' + n); };

const dlv = { id: 'd1', date: '2026-12-10', supplierId: 's1', profileSystem: 'p', role: 'frame', color: 'أبيض', bars: 10, barLengthMm: 6000, totalKg: 60 };
const ret = { id: 'r1', kind: 'purchase', date: '2026-12-11', supplierId: 's1', lines: [{ profileSystem: 'p', role: 'frame', color: 'أبيض', bars: 2, pricePerBar: 1500 }] };

ok('مرتجع ٢ من ١٠: الأعواد ٨ والوزن ٤٨', () => {
  const [row] = stockBalances({ deliveries: [dlv], returns: [ret] });
  assert.equal(row.barsLeft, 8);
  assert.equal(row.kgLeft, 48);
});

ok('مرتجع بوزن مكتوب على السطر بياخد الوزن المكتوب', () => {
  const withKg = { ...ret, lines: [{ ...ret.lines[0], totalKg: 12 }] };
  const [row] = stockBalances({ deliveries: [dlv], returns: [withKg] });
  assert.equal(row.barsLeft, 8);
  assert.equal(row.kgLeft, 48);
});

ok('مرتجع بيع مش بيطلّع من المخزون كمرتجع شراء', () => {
  const sale = { id: 'r2', kind: 'sale', date: '2026-12-12', lines: [], restock: [] };
  const [row] = stockBalances({ deliveries: [dlv], returns: [sale] });
  assert.equal(row.barsLeft, 10);
  assert.equal(row.kgLeft, 60);
});

ok('مرتجع من غير وزن مسجل على التوريد مايخترعش وزن', () => {
  const noKg = { ...dlv, totalKg: null };
  const [row] = stockBalances({ deliveries: [noKg], returns: [ret] });
  assert.equal(row.barsLeft, 8);
  assert.equal(row.kgLeft, 0);
});

console.log(`\n✓ ${pass} اختبار ناجح (وزن مرتجع الشراء)`);
