// تقرير المخزون الدوري: «خارج» مش رقم واحد أعمى — لازم يقول البضاعة خرجت فين،
// بنفس تقسيم جدول الرصيد: صرف لأوامر / مرتجع للمورد / تسوية جرد.
import { stockPeriodReport } from '../reports.js';

let pass = 0;
const fails = [];
const ok = (c, n, x = '') => { if (c) pass++; else fails.push(n + (x ? ' — ' + x : '')); };

const P = { profileSystem: 'mac_tango60', role: 'frame', color: 'أبيض' };
const docs = {
  deliveries: [{ date: '2026-12-02', bars: 10, ...P }],
  issues: [{ date: '2026-12-03', lines: [{ ...P, bars: 6 }] }],
  returns: [{ kind: 'purchase', date: '2026-12-04', lines: [{ ...P, bars: 2 }] }],
  adjustments: [{ date: '2026-12-05', bars: -1, ...P }]
};
const rep = stockPeriodReport({ from: '2026-12-01', to: '2026-12-31' }, docs);
const r = rep.rows[0];

ok(r.in === 10, 'الداخل = التوريد ١٠', String(r.in));
ok(r.out === 9, 'الخارج = ٦ صرف + ٢ مرتجع + ١ تسوية = ٩', String(r.out));
ok(r.issued === 6, 'صرف لأوامر = ٦', String(r.issued));
ok(r.toSupplier === 2, 'مرتجع للمورد = ٢', String(r.toSupplier));
ok(r.adjustedOut === 1, 'تسوية جرد = ١', String(r.adjustedOut));
ok(r.issued + r.toSupplier + r.adjustedOut === r.out, 'أجزاء الخارج بتتجمع على إجمالي الخارج');
ok(r.closing === 1, 'الباقي = ٠ + ١٠ − ٩ = ١', String(r.closing));
ok(rep.totals.issued === 6 && rep.totals.toSupplier === 2 && rep.totals.adjustedOut === 1, 'الإجمالي بيفصّل زي السطر');

// مرتجع العميل اللي بيرجّع للمخزن بيدخل «الداخل»، مش بيتحسب صرف
const rep2 = stockPeriodReport({ from: '2026-12-01', to: '2026-12-31' }, {
  deliveries: docs.deliveries, issues: docs.issues,
  returns: [{ kind: 'sale', date: '2026-12-06', restock: [{ ...P, bars: 1 }] }]
});
const r2 = rep2.rows[0];
ok(r2.in === 11 && r2.issued === 6 && r2.toSupplier === 0, 'مرتجع العميل داخل مش خارج', `${r2.in}/${r2.issued}/${r2.toSupplier}`);
ok(r2.closing === 5, 'الباقي = ١١ − ٦ = ٥', String(r2.closing));

// الفترة: حركة قبل «من» بتتحول لرصيد افتتاحي، ومش بتتحسب في الخارج
const rep3 = stockPeriodReport({ from: '2026-12-04', to: '2026-12-31' }, docs);
const r3 = rep3.rows[0];
ok(r3.opening === 4, 'الافتتاحي = ١٠ − ٦ (حركة قبل الفترة)', String(r3.opening));
ok(r3.issued === 0, 'الصرف اللي قبل الفترة مش في خارج الفترة', String(r3.issued));
ok(r3.toSupplier === 2 && r3.adjustedOut === 1, 'المرتجع والتسوية جوه الفترة', `${r3.toSupplier}/${r3.adjustedOut}`);


// صنف ليه مستند بره الفترة: صف أصفار مايتعرضش — الشاشة تقول «مفيش حركة» بدل «0 + 0 − 0 = 0»
{
  const rep4 = stockPeriodReport({ from: '2026-11-01', to: '2026-11-30' }, {
    deliveries: [{ date: '2026-12-02', bars: 10, ...P }]
  });
  ok(rep4.rows.length === 0, 'مفيش صف أصفار لصنف اتحرك بعد الفترة', JSON.stringify(rep4.rows));
  // صنف بضاعة واقفة من قبل الفترة لازم يفضل ظاهر برصيده
  const rep5 = stockPeriodReport({ from: '2026-11-01', to: '2026-11-30' }, {
    deliveries: [{ date: '2026-10-02', bars: 7, ...P }]
  });
  ok(rep5.rows.length === 1 && rep5.rows[0].opening === 7 && rep5.rows[0].closing === 7, 'رصيد افتتاحي بيفضل ظاهر', JSON.stringify(rep5.rows));
}

console.log(`stock-period-out: ${pass} passed, ${fails.length} failed`);
for (const f of fails) console.log('  ✗ ' + f);
process.exit(fails.length ? 1 : 0);
