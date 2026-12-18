import { countRecord, countDiff, adjustmentsFromCount, minOf, setMin, lowStock, lastCount, keyOf } from '../inventory.js';
import { stockBalances, deliveryRecord, issueRecord } from '../stock.js';
import { DEFAULT_SETTINGS } from '../settings.js';

let pass = 0;
const fails = [];
const ok = (c, n, x = '') => { if (c) pass++; else fails.push(n + (x ? ' — ' + x : '')); };
const S = () => JSON.parse(JSON.stringify(DEFAULT_SETTINGS));

const dlv = [
  deliveryRecord({ date: '2026-12-01', profileSystem: 'mac_jumbo100', role: 'frame', color: 'أبيض', bars: 20 }),
  deliveryRecord({ date: '2026-12-01', profileSystem: 'mac_jumbo100', role: 'sash', color: 'أسود', bars: 8 })
];
const iss = [issueRecord({ orderId: 'o1', lines: [{ profileSystem: 'mac_jumbo100', role: 'frame', color: 'أبيض', bars: 6 }] })];
const bal = stockBalances({ deliveries: dlv, issues: iss });

{
  ok(bal.length === 2, 'رصيدين: حلق أبيض ودرفة سودا');
  ok(bal.find((b) => b.role === 'frame').barsLeft === 14, 'الحلق الأبيض ١٤');
}

{
  // الجرد: عدّينا ١٢ حلق و٩ درف
  const count = countRecord({
    date: '2026-12-11',
    lines: [
      { profileSystem: 'mac_jumbo100', role: 'frame', color: 'أبيض', counted: 12 },
      { profileSystem: 'mac_jumbo100', role: 'sash', color: 'أسود', counted: 9 }
    ]
  });
  const diff = countDiff(bal, count);
  const frame = diff.find((d) => d.role === 'frame');
  const sash = diff.find((d) => d.role === 'sash');
  ok(frame.computed === 14 && frame.counted === 12 && frame.difference === -2, 'الحلق: محسوب ١٤، معدود ١٢، فرق −٢', JSON.stringify(frame));
  ok(sash.difference === 1, 'الدرفة: فرق +١');
  const adj = adjustmentsFromCount(count, bal);
  ok(adj.length === 2, 'تسويتين للفروق');
  ok(adj[0].bars === -2 || adj[1].bars === -2, 'النقص بيتسجل بالسالب');
  const after = stockBalances({ deliveries: dlv, issues: iss, adjustments: adj });
  ok(after.find((b) => b.role === 'frame').barsLeft === 12, 'الرصيد بقى ١٢ بعد التسوية', String(after.find((b) => b.role === 'frame').barsLeft));
  ok(after.find((b) => b.role === 'sash').barsLeft === 9, 'والدرفة ٩');
}

{
  // جرد مطابق: مفيش تسويات
  const count = countRecord({ lines: [{ profileSystem: 'mac_jumbo100', role: 'frame', color: 'أبيض', counted: 14 }] });
  ok(adjustmentsFromCount(count, bal).length === 0, 'جرد مطابق = مفيش تسوية');
}

{
  const S2 = S();
  const g = { profileSystem: 'mac_jumbo100', role: 'frame', color: 'أبيض' };
  ok(minOf(S2, g) === 0, 'من غير حد أدنى: صفر');
  setMin(S2, g, 18);
  ok(minOf(S2, g) === 18, 'الحد الأدنى اتسجل');
  const low = lowStock(bal, S2);
  ok(low.length === 1 && low[0].short === 4, 'الناقص = ١٨ − ١٤ = ٤', JSON.stringify(low.map((l) => l.short)));
  setMin(S2, g, 0);
  ok(lowStock(bal, S2).length === 0, 'لما الحد الأدنى يتمسح مفيش تنبيه');
  ok(keyOf(g) === 'mac_jumbo100|frame|أبيض', 'مفتاح القطاع/الجزء/اللون');
}

{
  const c1 = countRecord({ date: '2026-12-01', lines: [] });
  const c2 = countRecord({ date: '2026-12-11', lines: [] });
  ok(lastCount([c1, c2]).date === '2026-12-11', 'آخر جرد هو الأحدث');
}


// الخانة الفاضية = «مش في الجرد» مش صفر: جرد سطر واحد مايصفّرش الباقي
{
  const c = countRecord({ date: '2026-12-18', lines: [
    { profileSystem: 'mac_jumbo100', role: 'frame', color: 'أبيض', counted: '18' },
    { profileSystem: 'mac_jumbo100', role: 'sash', color: 'أبيض', counted: '' },
    { profileSystem: 'ref', role: 'frame', color: 'رمادي', counted: null }
  ] });
  ok(c.lines.length === 1, 'السطور الفاضية مش داخلة الجرد', String(c.lines.length));
  ok(c.lines[0].counted === 18, 'السطر اللي اتعد صح', String(c.lines[0].counted));
  const zero = countRecord({ lines: [{ profileSystem: 'ref', role: 'frame', color: '', counted: '0' }] });
  ok(zero.lines.length === 1 && zero.lines[0].counted === 0, '«عدّيت صفر» لسه بيتسجل لما حد يكتبه');
}

if (fails.length) {
  console.error(`\n✗ ${fails.length} اختبار فشل من ${pass + fails.length}`);
  for (const f of fails) console.error('  - ' + f);
  process.exit(1);
}
console.log(`✓ ${pass} اختبار ناجح (جرد وتسوية وحد أدنى)`);