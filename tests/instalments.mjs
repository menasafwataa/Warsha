// الأقساط: المجموع = الإجمالي بالجنيه بالظبط، والحالة بتيجي من مستندات الدفع.
import { instalmentPlan, planTotal, instalmentStatus, overdueAmount, addMonthsISO, addDaysISO, INSTALMENT_LIMITS } from '../instalments.js';

let pass = 0;
const fails = [];
const ok = (c, n, x = '') => { if (c) pass++; else fails.push(n + (x ? ' — ' + x : '')); };

// ١) المجموع = الإجمالي بالقرش في حالات تقريب صعبة
for (const [total, count, deposit] of [[1000, 3, 0], [14300, 7, 0], [0.03, 3, 0], [10000, 6, 2500], [999.99, 4, 0], [14300, 12, 3000]]) {
  const plan = instalmentPlan({ total, count, deposit, firstDate: '2026-12-15' });
  ok(plan.problems.length === 0, `خطة ${total}/${count} سليمة`, plan.problems.join(','));
  ok(planTotal(plan) === total, `مجموع الأقساط + العربون = ${total} بالظبط`, String(planTotal(plan)));
  const last = plan.lines[plan.lines.length - 1];
  ok(plan.lines.length === count, `عدد الأقساط ${count}`, String(plan.lines.length));
  ok(plan.lines.every((l) => l.amount > 0), 'مفيش قسط صفر');
  void last;
}

// ٢) الكسور بتتجمع في آخر قسط
{
  const plan = instalmentPlan({ total: 1000, count: 3, firstDate: '2026-12-01' });
  ok(plan.lines[0].amount === 333.33 && plan.lines[1].amount === 333.33 && plan.lines[2].amount === 333.34,
    '٣٣٣.٣٣ + ٣٣٣.٣٣ + ٣٣٣.٣٤', plan.lines.map((l) => l.amount).join('+'));
}

// ٣) التواريخ شهرية، ويوم ٣١ بينزل لآخر يوم في الشهر
{
  const plan = instalmentPlan({ total: 3000, count: 4, firstDate: '2027-01-31' });
  ok(plan.lines.map((l) => l.due).join(',') === '2027-01-31,2027-02-28,2027-03-31,2027-04-30',
    'تواريخ الشهور', plan.lines.map((l) => l.due).join(','));
  ok(addMonthsISO('2028-01-31', 1) === '2028-02-29', 'سنة كبيسة ٢٩ فبراير', addMonthsISO('2028-01-31', 1));
  const days = instalmentPlan({ total: 1000, count: 3, firstDate: '2026-12-01', every: 'days', everyDays: 15 });
  ok(days.lines.map((l) => l.due).join(',') === '2026-12-01,2026-12-16,2026-12-31', 'كل ١٥ يوم', days.lines.map((l) => l.due).join(','));
  ok(addDaysISO('2026-12-31', 1) === '2027-01-01', 'آخر السنة', addDaysISO('2026-12-31', 1));
}

// ٤) العربون بيتخصم الأول
{
  const plan = instalmentPlan({ total: 10000, count: 3, deposit: 2500, firstDate: '2026-12-01' });
  ok(plan.rest === 7500, 'الباقي بعد العربون ٧٥٠٠', String(plan.rest));
  ok(planTotal(plan) === 10000, 'العربون + الأقساط = الإجمالي', String(planTotal(plan)));
}

// ٥) الحالة من مستندات الدفع: المدفوع بيتوزّع على الأقساط بالترتيب
{
  const plan = instalmentPlan({ total: 900, count: 3, firstDate: '2026-12-01' });
  const st = instalmentStatus(plan, 350, '2026-12-20');
  ok(st[0].status === 'paid', 'الأول اتدفع', st[0].status);
  ok(st[1].status === 'partial' && st[1].paid === 50 && st[1].remaining === 250, 'التاني اتدفع منه ٥٠ وفاضل ٢٥٠', `${st[1].paid}/${st[1].remaining}`);
  ok(st[2].status === 'due' && st[2].paid === 0, 'التالت لسه', st[2].status);
  const full = instalmentStatus(plan, 900, '2026-12-20');
  ok(full.every((l) => l.status === 'paid'), 'مدفوع كله');
  const late = instalmentStatus(plan, 0, '2026-12-20');
  ok(late[0].status === 'late', 'اللي فات ومحدش دفع = متأخر', late[0].status);
  ok(overdueAmount(plan, 0, '2026-12-20') === 300, 'المتأخر ٣٠٠ (قسط واحد فات)', String(overdueAmount(plan, 0, '2026-12-20')));
  const later = instalmentStatus(plan, 0, '2027-02-05');
  ok(overdueAmount(plan, 0, '2027-02-05') === 900, 'بعد فوات التلاتة = ٩٠٠', String(overdueAmount(plan, 0, '2027-02-05')));
  ok(later.every((l) => l.status === 'late'), 'التلاتة متأخرين');
  ok(overdueAmount(plan, 350, '2026-12-20') === 0, 'بعد دفعة ٣٥٠ مفيش متأخر', String(overdueAmount(plan, 350, '2026-12-20')));
}

// ٦) الأخطاء
{
  ok(instalmentPlan({ total: 0, count: 3, firstDate: '2026-12-01' }).problems.includes('total'), 'إجمالي صفر');
  ok(instalmentPlan({ total: 1000, count: 0, firstDate: '2026-12-01' }).problems.includes('count'), 'عدد أقساط صفر');
  ok(instalmentPlan({ total: 1000, count: 99, firstDate: '2026-12-01' }).problems.includes('count'), 'عدد أقساط زيادة');
  ok(instalmentPlan({ total: 1000, count: 2, deposit: 1500, firstDate: '2026-12-01' }).problems.includes('deposit'), 'عربون أكبر من الإجمالي');
  ok(instalmentPlan({ total: 1000, count: 2 }).problems.includes('firstDate'), 'لازم تاريخ أول قسط');
  ok(instalmentPlan({ total: 1000, count: 2, firstDate: '2026-12-01', every: 'days', everyDays: 0 }).problems.includes('everyDays'), 'كل كام يوم');
  ok(INSTALMENT_LIMITS.count.max === 24, 'أقصى ٢٤ قسط');
}

if (fails.length) {
  console.error(`\n✗ ${fails.length} اختبار فشل من ${pass + fails.length}`);
  for (const f of fails) console.error('  - ' + f);
  process.exit(1);
}
console.log(`✓ ${pass} اختبار ناجح (أقساط)`);
