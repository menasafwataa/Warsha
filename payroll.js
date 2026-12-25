// شهريات الصنايعية: الشهر كله في شاشة واحدة — استحقاق، سلف، مدفوع، والباقي.
//
// المستحق بيتجمّع من مصدرين، ومفيش دوبل:
//   1) حضور الشهر — لصنايعي اليومية بس (attendancePay بتحسب الأيام والساعات والإضافي)
//   2) حركات استحقاق مربوطة بأوامر شغل أو مكتوبة بإيد الورشة (kind = due)
// السلف (kind = advance) والدفعات (kind = payment) بتتخصم.
//
//   مستحق الشهر = حضور + حركات استحقاق
//   صافي الشهر = مستحق الشهر − (سلف + مدفوع في نفس الشهر)
//   رصيد الصنايعي = كل الاستحقاقات − كل اللي خده (من أول الشغل، مش الشهر بس)
//
// الصنايعي اللي أجره مش يومية مستحقه مايجيش من الحضور — الحضور بيتسجل للعلم بس،
// والفلوس بتيجي من أوامر الشغل. ده مكتوب في الشاشة عشان ما يبقاش فيه لبس.

import { attendancePay } from './attendance.js';
import { workerBalance, wageTypeOf } from './workers.js';

const r2 = (n) => Math.round(n * 100) / 100;
const num = (v, d = 0) => (Number.isFinite(Number(v)) ? Number(v) : d);
const monthOf = (d) => String(d || '').slice(0, 7);

/** كل الصنايعية في شهر واحد. */
export function monthPayroll(workers = [], entries = [], attendance = [], settings = {}, month = '') {
  const rows = workers.map((w) => {
    const mine = entries.filter((e) => e.workerId === w.id && monthOf(e.date) === month);
    const att = attendancePay(w, attendance, settings, month);
    const type = wageTypeOf(settings, w.wageType);
    const isDaily = att.applies;
    const attendanceAmount = isDaily ? num(att.amount) : 0;
    // حركات الاستحقاق اللي جاية من الحضور (attendanceToWageEntries) بتبدأ بـ wage-:
    // دي صورة مرحّلة من الحضور، فمش بتتضاف فوق حضور الشهر — الحضور من السجلات هو الصح.
    const isPosted = (e) => e.kind === 'due' && String(e.id).startsWith('wage-');
    const entriesDue = r2(mine.filter((e) => e.kind === 'due' && !isPosted(e)).reduce((a, e) => a + num(e.amount), 0));
    const attendancePosted = r2(mine.filter(isPosted).reduce((a, e) => a + num(e.amount), 0));
    // الحضور اللي لسه ما اترحّلش: الفرق الموجب بس (المرحّل الأكبر معناه أرقام قديمة — تحت)
    const attendanceUnposted = r2(Math.max(0, attendanceAmount - attendancePosted));
    // الأرقام اتغيرت بعد الترحيل؟ (حضور اتعدّل أو اتشال بعد ما الحركة اتولدت)
    const staleAttendance = attendancePosted > 0 && Math.abs(attendancePosted - attendanceAmount) >= 0.01;
    const advances = r2(mine.filter((e) => e.kind === 'advance').reduce((a, e) => a + num(e.amount), 0));
    const paid = r2(mine.filter((e) => e.kind !== 'due' && e.kind !== 'advance').reduce((a, e) => a + num(e.amount), 0));
    // المستحق = حضور الشهر من السجلات + حركات الاستحقاق المكتوبة بإيد الورشة (مش المرحّلة)
    const dueTotal = r2(attendanceAmount + entriesDue);
    // الرصيد من دالة واحدة مشتركة مع شاشة الفلوس (كانت بتجمع المستندات بس،
    // فحضور لسه ما اترحّلش كان بيبان هنا ومختفي من «أجور مستحقة للصنايعية»).
    return {
      workerId: w.id,
      name: w.name || '',
      wageType: w.wageType || 'daily',
      wageTypeName: type ? type.name : (w.wageType || 'يومية'),
      rate: num(w.rate),
      rateMissing: !(num(w.rate) > 0),
      days: att.days || { present: 0, half: 0, absent: 0, leave: 0, overtime: 0, recorded: 0 },
      creditedDays: num(att.creditedDays),
      overtimeHours: num(att.overtimeHours),
      attendanceAmount: r2(attendanceAmount),
      attendancePosted,
      attendanceUnposted,
      staleAttendance,
      entriesDue,
      dueTotal,
      advances,
      paid,
      net: r2(dueTotal - advances - paid),
      // الرصيد الشامل = اللي في المستندات + كل الحضور اللي لسه ما اترحّلش لحركة
      balance: workerBalanceOf(w, entries, attendance, settings),
      note: isDaily ? '' : 'أجره مش يومية — مستحقه من أوامر الشغل، والحضور للعلم',
      warnings: att.warnings || []
    };
  });
  return {
    month,
    rows,
    totals: {
      dueTotal: r2(rows.reduce((a, r) => a + r.dueTotal, 0)),
      attendance: r2(rows.reduce((a, r) => a + r.attendanceAmount, 0)),
      attendanceUnposted: r2(rows.reduce((a, r) => a + r.attendanceUnposted, 0)),
      stale: rows.filter((r) => r.staleAttendance).length,
      entriesDue: r2(rows.reduce((a, r) => a + r.entriesDue, 0)),
      advances: r2(rows.reduce((a, r) => a + r.advances, 0)),
      paid: r2(rows.reduce((a, r) => a + r.paid, 0)),
      net: r2(rows.reduce((a, r) => a + r.net, 0)),
      balance: r2(rows.reduce((a, r) => a + r.balance, 0)),
      workers: rows.length
    }
  };
}

/** مجموع مستحق الحضور لكل شهور الصنايعي — الأساس اللي الرصيد بيتحسب منه. */
function allAttendanceAmount(worker, attendance = [], settings = {}) {
  const months = new Set();
  for (const r of attendance) if (r && r.workerId === worker.id && r.date) months.add(monthOf(r.date));
  let sum = 0;
  for (const m of months) {
    const p = attendancePay(worker, attendance, settings, m);
    if (p.applies) sum += num(p.amount);
  }
  return r2(sum);
}

/** رصيد الصنايعي شامل الحضور اللي ما اترحّلش — نفس الرقم في الشهريات وشاشة الفلوس. */
export function workerBalanceOf(worker, entries = [], attendance = [], settings = {}) {
  const isPosted = (e) => e.kind === 'due' && String(e.id).startsWith('wage-');
  const allTime = workerBalance(entries.filter((e) => e.workerId === worker.id));
  const allAttendance = allAttendanceAmount(worker, attendance, settings);
  const allPosted = r2(entries.filter((e) => e.workerId === worker.id && isPosted(e)).reduce((a, e) => a + num(e.amount), 0));
  const unpostedAll = r2(Math.max(0, allAttendance - allPosted));
  return r2(allTime.balance + unpostedAll);
}

/** إجمالي اللي علينا للصنايعية بنفس تعريف الرصيد — مصدر واحد لشاشة الفلوس. */
export function workersOwedTotal(workers = [], entries = [], attendance = [], settings = {}) {
  return r2((workers || []).reduce((a, w) => a + workerBalanceOf(w, entries, attendance, settings), 0));
}

/** الشهور اللي فيها أي حركة — عشان اختيار الشهر يبدأ من اللي فيه شغل. */
export function monthsWithWork(entries = [], attendance = []) {
  const set = new Set();
  for (const e of entries) if (e.date) set.add(monthOf(e.date));
  for (const a of attendance) if (a.date) set.add(monthOf(a.date));
  return [...set].sort().reverse();
}
