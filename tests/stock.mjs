// اختبارات المخزون والمشتريات: الوزن الفعلي، بواقي القص، الصرف، وأمر الشراء.
import { DEFAULT_SETTINGS } from '../settings.js';
import { materialsReport } from '../matreport.js';
import {
  deliveryRecord, issueRecord, offcutRecord, deliveryKgPerM, actualWeight,
  stockBalances, consumeOffcuts, planOrder, purchaseOrder, glassList, cutMap, issueLinesFromPlan, supplierPrice
} from '../stock.js';

let pass = 0;
const fails = [];
const ok = (c, n, x = '') => { if (c) pass++; else fails.push(n + (x ? ' — ' + x : '')); };
const near = (a, b, t = 0.05) => Math.abs(Number(a) - Number(b)) <= t;
const S = () => JSON.parse(JSON.stringify(DEFAULT_SETTINGS));

const order = (units) => materialsReport({ units }, S());
const unitJumbo = (w = 240, h = 120, leaves = 4, color = 'أبيض') => ({
  id: 'u1', system: 'sliding', widthCm: w, heightCm: h, count: 1, leaves,
  profileSystem: 'mac_jumbo100', glass: 'سنجل 6', color
});

// ===== ١. التوريد: الوزن الفعلي والمبلغ =====
{
  const d = deliveryRecord({
    supplierId: 'sup1', date: '2026-12-10', profileSystem: 'mac_jumbo100', role: 'frame',
    color: 'أبيض', bars: 10, barLengthMm: 6000, totalKg: 105, pricePerKg: 210, terms: 'credit'
  });
  ok(near(d.kgPerBar, 10.5), 'وزن العود الفعلي = ١٠٥ ÷ ١٠', String(d.kgPerBar));
  ok(near(d.kgPerM, 1.75), 'الوزن الفعلي للمتر = ١٠٥ ÷ ٦٠ م', String(d.kgPerM));
  ok(near(d.amount, 22050), 'المبلغ = ١٠٥ كجم × ٢١٠', String(d.amount));
  ok(d.terms === 'credit', 'التوريد بيتسجل نقدي ولا آجل');
  const p = deliveryRecord({ profileSystem: 'mac_jumbo100', role: 'frame', bars: 10, pricePerBar: 1900, totalKg: '' });
  ok(near(p.amount, 19000), 'لو السعر بالعود: ١٠ × ١٩٠٠', String(p.amount));
  ok(p.kgPerM === null, 'مفيش وزن = مفيش كيلو للمتر (مش بنخترع)');
}

// ===== ٢. الوزن مش ثابت: آخر توريد هو اللي بيمشي =====
{
  const a = deliveryRecord({ date: '2026-12-01', profileSystem: 'mac_jumbo100', role: 'frame', bars: 10, totalKg: 100 });
  const b = deliveryRecord({ date: '2026-12-11', profileSystem: 'mac_jumbo100', role: 'frame', bars: 10, totalKg: 106 });
  const w = actualWeight([a, b], 'mac_jumbo100', 'frame');
  ok(near(w.kgPerM, 1.7667, 0.001), 'آخر توريد (١١ ديسمبر) هو الوزن الفعلي', String(w.kgPerM));
  ok(w.date === '2026-12-11', 'التاريخ بيتسجل مع الوزن');
  const other = actualWeight([a, b], 'mac_sonata45', 'frame');
  ok(other === null, 'قطاع تاني مالوش وزن من التوريدات دي');
}

// ===== ٣. الرصيد من المستندات =====
{
  const dlv = [
    deliveryRecord({ date: '2026-12-10', profileSystem: 'mac_jumbo100', role: 'frame', color: 'أبيض', bars: 20, totalKg: 210 }),
    deliveryRecord({ date: '2026-12-10', profileSystem: 'mac_jumbo100', role: 'sashW', color: 'أسود', bars: 5, totalKg: 35 })
  ];
  const iss = [issueRecord({ orderId: 'o1', lines: [{ profileSystem: 'mac_jumbo100', role: 'frame', color: 'أبيض', bars: 6 }] })];
  const bal = stockBalances({ deliveries: dlv, issues: iss });
  const frame = bal.find((r) => r.role === 'frame' && r.color === 'أبيض');
  ok(frame.barsIn === 20 && frame.barsOut === 6 && frame.barsLeft === 14, 'رصيد الحلق الأبيض = ٢٠ − ٦ = ١٤', JSON.stringify(frame));
  ok(near(frame.kgLeft, 210 - 0), 'الكيلو بيتحسب من المستندات', String(frame.kgLeft));
  const sash = bal.find((r) => r.role === 'sashW');
  ok(sash.barsLeft === 5, 'الأسود رصيده لوحده (اللون بيفرّق)');
  const reissued = [issueRecord({ orderId: 'o1', lines: [{ profileSystem: 'mac_jumbo100', role: 'frame', color: 'أبيض', bars: 8 }] })];
  const bal2 = stockBalances({ deliveries: dlv, issues: reissued });
  ok(bal2.find((r) => r.role === 'frame').barsLeft === 12, 'إعادة حفظ نفس الأمر بتستبدل الصرف مش بتضيفه');
}

// ===== ٤. بواقي القص =====
{
  const pieces = [{ lengthMm: 2000 }, { lengthMm: 1500 }, { lengthMm: 1200 }];
  const offs = [
    offcutRecord({ profileSystem: 'mac_jumbo100', role: 'frame', color: 'أبيض', lengthMm: 1300 }),
    offcutRecord({ profileSystem: 'mac_jumbo100', role: 'frame', color: 'أبيض', lengthMm: 2400 }),
    offcutRecord({ profileSystem: 'mac_jumbo100', role: 'frame', color: 'أبيض', lengthMm: 800 })
  ];
  const res = consumeOffcuts(pieces, offs);
  ok(res.used.length === 2, 'باقتين اتغطوا من بواقي القص', String(res.used.length));
  ok(res.used[0].lengthMm === 2400 && res.used[0].forLengthMm === 2000, 'الباقة الكبيرة اتغطت من ٢٤٠٠');
  ok(res.used[1].lengthMm === 1300 && res.used[1].forLengthMm === 1200, 'الأصغر اللي يستحمل القطعة بيتاخد الأول');
  ok(res.rest.length === 1 && res.rest[0].lengthMm === 1500, 'القطعة اللي ملقيتش باقة فاضلة على عود جديد');
}

// ===== ٥. الخطة: المطلوب − (المخزون + البواقي) = الناقص =====
{
  const rep = order([unitJumbo()]);
  const plan = planOrder(rep, {});
  ok(plan.totals.barsNeeded > 0, 'الخطة حسبت أعواد مطلوبة', String(plan.totals.barsNeeded));
  ok(plan.totals.barsToBuy === plan.totals.barsNeeded, 'من غير مخزون: كل المطلوب بيتشرى');

  const rows = plan.rows.map((r) => ({ ...r, barsNeeded: 10 }));
  const withStock = planOrder(rep, {
    deliveries: [deliveryRecord({ profileSystem: rep.groups[0].profileSystem, role: rep.groups[0].role, color: rep.groups[0].color, bars: 4 })],
    issues: []
  });
  const row = withStock.rows.find((r) => r.barsToBuy >= 0);
  ok(row.barsFromStock <= 4, 'المخزون بيغطي لحد ٤ أعواد', String(row.barsFromStock));
  ok(row.barsToBuy === row.barsNeeded - row.barsFromStock, 'الناقص = المطلوب − المخزون');
}

// ===== ٦. أمر الشراء: مورد لكل واحد لوحده، والأرخص افتراضي =====
{
  const rep = order([unitJumbo()]);
  const plan = planOrder(rep, {});
  const suppliers = [{ id: 's1', name: 'مورد أ' }, { id: 's2', name: 'مورد ب' }];
  const g = plan.rows[0];
  const prices = {
    [`s1|${g.profileSystem}|${g.role}`]: { pricePerBar: 1900 },
    [`s2|${g.profileSystem}|${g.role}`]: { pricePerBar: 1750 }
  };
  const po = purchaseOrder(plan, { suppliers, prices });
  ok(po.orders.length >= 1, 'أمر شراء لكل مورد على حدة');
  const line = po.orders[0].lines[0];
  ok(line.supplierId === 's2', 'التوزيع التلقائي على الأرخص', line.supplierId);
  const manual = purchaseOrder(plan, { suppliers, prices, assignment: { [`${g.profileSystem}|${g.role}`]: 's1' } });
  ok(manual.orders[0].lines[0].supplierId === 's1', 'التوزيع قابل للتعديل قبل الطباعة');
  ok(po.note.includes('مش مستند مالي'), 'أمر الشراء ورقة طلب مش مستند مالي');
}

// ===== ٦أ. نفس السعر لما يتسجل للقطاع كله بعلامة «كل الأجزاء» (زي شاشة المورد) =====
{
  const rep = order([unitJumbo()]);
  const plan = planOrder(rep, {});
  const g = plan.rows[0];
  const suppliers = [{ id: 's1', name: 'أ' }, { id: 's2', name: 'ب' }];
  const prices = {
    [`s1|${g.profileSystem}|*`]: { pricePerBar: 2000 },
    [`s2|${g.profileSystem}|*`]: { pricePerBar: 1800 }
  };
  const po = purchaseOrder(plan, { suppliers, prices });
  const line = po.orders[0].lines[0];
  ok(line.supplierId === 's2', 'سعر «كل الأجزاء» بيتقرأ في أمر الشراء', line.supplierId);
  ok(line.pricePerBar === 1800, 'سعر العود بيظهر على البند', String(line.pricePerBar));
}

// ===== ٦ب. سعر المورد بيتسجل لكل قطاع (مرة واحدة) =====
{
  const rep = order([unitJumbo()]);
  const plan = planOrder(rep, {});
  const g = plan.rows[0];
  const suppliers = [{ id: 's1', name: 'أ' }, { id: 's2', name: 'ب' }];
  const byProfile = {
    [`s1|${g.profileSystem}`]: { pricePerBar: 2000 },
    [`s2|${g.profileSystem}`]: { pricePerBar: 1800 }
  };
  const po = purchaseOrder(plan, { suppliers, prices: byProfile });
  ok(po.orders[0].lines[0].supplierId === 's2', 'سعر القطاع كله بيكفي للتوزيع على الأرخص', po.orders[0].lines[0].supplierId);
  const sp = supplierPrice([{ supplierId: 's2', profileSystem: g.profileSystem, role: '*', pricePerBar: 1800 }], 's2', g.profileSystem, g.role);
  ok(sp.pricePerBar === 1800, 'شاشة المورد بتقرا سعره للقطاع');
}

// ===== ٧. قايمة الزجاج وخريطة القص =====
{
  const rep = order([unitJumbo(), { ...unitJumbo(), id: 'u2', widthCm: 150 }]);
  const gl = glassList(rep);
  ok(gl.rows.length >= 1, 'قايمة الزجاج فيها مقاسات', String(gl.rows.length));
  ok(gl.totalAreaM2 > 0, 'مساحة الزجاج محسوبة', String(gl.totalAreaM2));
  const cm = cutMap(rep);
  ok(cm.count === cm.bars.length && cm.count > 0, 'خريطة القص فيها كل الأعواد', String(cm.count));
  ok(cm.bars[0].pieces.length >= 1, 'كل عود فيه قطعه');
  const lines = issueLinesFromPlan(planOrder(rep, {}));
  ok(lines.length >= 1 && lines[0].bars > 0, 'بنود الصرف جاهزة من الخطة');
}

// ===== ٨. اللون بيفرّق في التجميع =====
{
  const rep = order([unitJumbo(240, 120, 4, 'أبيض'), { ...unitJumbo(240, 120, 4, 'أسود'), id: 'u2' }]);
  const colors = new Set(rep.groups.map((g) => g.color));
  ok(colors.size === 2, 'تقرير المواد بيفرّق بين الألوان', [...colors].join(','));
}

if (fails.length) {
  console.error(`\n✗ ${fails.length} اختبار فشل من ${pass + fails.length}`);
  for (const f of fails) console.error('  - ' + f);
  process.exit(1);
}
console.log(`✓ ${pass} اختبار ناجح (مخزون ومشتريات)`);
