// فلتر «عليها باقي» لازم يشمل المدفوعة جزئياً — اللي بيدوّر على فلوسه
// مايقدرش يفوّت فاتورة عليها ١١,٣٠٠.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const src = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
let pass = 0;
const ok = (n, f) => { f(); pass++; console.log('  ✓ ' + n); };

ok('«عليها باقي» معتمدة على الباقي مش على الحالة', () => {
  assert.ok(/filter === 'unpaid' && !\(Number\(i\.remaining\) > 0\)/.test(src), 'لسه بيفلتر بالحالة');
  assert.ok(!/filter === 'unpaid' && i\.status !== 'unpaid'/.test(src), 'الفلتر القديم لسه موجود');
});

ok('«مدفوعة جزئياً» فضل فلتر لوحده', () => {
  assert.ok(/filter === 'partial' && i\.status !== 'partial'/.test(src));
});

// نحاكي الفلتر
const rows = [
  { number: 1, status: 'partial', remaining: 11300 },
  { number: 2, status: 'unpaid', remaining: 5000 },
  { number: 3, status: 'paid', remaining: 0 },
];
const unpaid = (i) => Number(i.remaining) > 0;
ok('الفاتورة المدفوعة جزئياً بتبان في «عليها باقي»', () => {
  const list = rows.filter(unpaid);
  assert.deepEqual(list.map((i) => i.number), [1, 2]);
  assert.equal(rows.filter((i) => i.status === 'partial').length, 1);
});

console.log(`\n✓ ${pass} اختبار ناجح (فلتر الفواتير)`);
