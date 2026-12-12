// المحجوز للمشروع: المتاح للأمر = اللي في المخزن − اللي أوامر قبله حجزته.
import { allocateReservations, reservedByGroup } from '../reservations.js';
import { stockBalances } from '../stock.js';

let pass = 0;
const fails = [];
const ok = (c, n, x = '') => { if (c) pass++; else fails.push(n + (x ? ' — ' + x : '')); };

const P = { profileSystem: 'mac_jumbo100', role: 'frame', color: 'أبيض' };
const dlv = (id, bars) => ({ id, kind: 'delivery', date: '2026-12-01', bars, ...P });

// تقرير حصر بسيط: كل قطعة ٣٠٠٠ مم بتاخد عود لوحدها (٢ × ٣٠٠٠ أكبر من العود بعد الهدر)
const reportOf = (pieces) => () => ({
  groups: [{
    ...P, label: 'جامبو ١٠٠', roleName: 'حلق', barLengthMm: 6000,
    pieces: Array.from({ length: pieces }, () => ({ cutMm: 3000, netMm: 2980, count: 1 }))
  }]
});

// ١) مخزون ١٠ وأمرين: الأول محتاج ٦ والتاني ٦ → الأول جاهز، التاني ناقصه ٢
{
  const orders = [
    { id: 'o1', date: '2026-12-01', label: 'أمر ١', customer: { name: 'وليد' } },
    { id: 'o2', date: '2026-12-02', label: 'أمر ٢', customer: { name: 'سامي' } }
  ];
  const res = allocateReservations(orders, {
    reportOf: (o) => reportOf(o.id === 'o1' ? 6 : 6)(),
    deliveries: [dlv('d1', 10)], issues: [], offcuts: [], adjustments: [], returns: []
  });
  const first = res.rows.find((r) => r.orderId === 'o1');
  const second = res.rows.find((r) => r.orderId === 'o2');
  ok(first.reserved === 6 && first.short === 0, 'الأول أخد ٦ وجاهز', `${first.reserved}/${first.short}`);
  ok(second.reserved === 4 && second.short === 2, 'التاني أخد اللي فضل (٤) وناقصه ٢', `${second.reserved}/${second.short}`);
  ok(res.totals.need === 12 && res.totals.reserved === 10 && res.totals.short === 2, 'الإجماليات', `${res.totals.need}/${res.totals.reserved}/${res.totals.short}`);

  const bal = stockBalances({ deliveries: [dlv('d1', 10)], issues: [], offcuts: [], adjustments: [], returns: [] });
  const avail = reservedByGroup(res.rows, bal);
  ok(avail[0].onHand === 10, 'اللي في المخزن ١٠', String(avail[0].onHand));
  ok(avail[0].reserved === 10, 'المحجوز ١٠ (٦ + ٤)', String(avail[0].reserved));
  ok(avail[0].available === 0, 'المتاح بعد الحجز صفر', String(avail[0].available));
}

// ٢) الترتيب بالأقدم: لو الأمر الأحدث اتسجل الأول في القايمة، الأقدم بياخد الأول
{
  const orders = [
    { id: 'new', date: '2026-12-09', label: 'جديد' },
    { id: 'old', date: '2026-12-01', label: 'قديم' }
  ];
  const res = allocateReservations(orders, {
    reportOf: (o) => reportOf(5)(),
    deliveries: [dlv('d1', 6)], issues: [], offcuts: [], adjustments: [], returns: []
  });
  const old = res.rows.find((r) => r.orderId === 'old');
  const newer = res.rows.find((r) => r.orderId === 'new');
  ok(old.reserved === 5, 'الأقدم أخد احتياجه كامل', String(old.reserved));
  ok(newer.reserved === 1 && newer.short === 4, 'الأحدث أخد الفاضل', `${newer.reserved}/${newer.short}`);
}

// ٣) الأمر اللي اتصرف له مخزون بيتقفل من التوزيع
{
  const orders = [{ id: 'o1', date: '2026-12-01', label: 'أمر' }, { id: 'o2', date: '2026-12-02', label: 'تاني' }];
  const res = allocateReservations(orders, {
    reportOf: () => reportOf(5)(),
    deliveries: [dlv('d1', 5)], issues: [{ id: 'i1', orderId: 'o1', lines: [{ ...P, bars: 5 }] }],
    offcuts: [], adjustments: [], returns: []
  });
  ok(res.closed === 1, 'أمر واحد اتقفل', String(res.closed));
  ok(res.rows.length === 1 && res.rows[0].orderId === 'o2', 'الباقي هو التاني');
}

// ٤) مفيش مخزون خالص: الكل ناقص ومفيش محجوز
{
  const res = allocateReservations([{ id: 'o1', date: '2026-12-01', label: 'أمر' }], {
    reportOf: () => reportOf(3)(), deliveries: [], issues: [], offcuts: [], adjustments: [], returns: []
  });
  ok(res.rows[0].reserved === 0 && res.rows[0].short === 3, 'ناقص كله', `${res.rows[0].reserved}/${res.rows[0].short}`);
  ok(res.totals.blocked === 1, 'أمر واقف', String(res.totals.blocked));
  const avail = reservedByGroup(res.rows, []);
  ok(avail.length === 0, 'مفيش أرصدة = مفيش صفوف');
}

if (fails.length) {
  console.error(`\n✗ ${fails.length} اختبار فشل من ${pass + fails.length}`);
  for (const f of fails) console.error('  - ' + f);
  process.exit(1);
}
console.log(`✓ ${pass} اختبار ناجح (المحجوز للمشروع)`);
