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
    const entriesDue = r2(mine.filter((e) => e.kind === 'due').reduce((a, e) => a + num(e.amount), 0));
    // حركات الاستحقاق اللي جاية من الحضور (attendanceToWageEntries) بتبدأ بـ wage- —
    // بنخصمها من حضور الشهر عشان الحضور مايتحسبش مرتين: مرة من السجل ومرة من الحركة.
    const attendancePosted = r2(mine.filter((e) => e.kind === 'due' && String(e.id).startsWith('wage-'))
      .reduce((a, e) => a + num(e.amount), 0));
    const attendanceUnposted = r2(Math.max(0, attendanceAmount - attendancePosted));
    const advances = r2(mine.filter((e) => e.kind === 'advance').reduce((a, e) => a + num(e.amount), 0));
    const paid = r2(mine.filter((e) => e.kind !== 'due' && e.kind !== 'advance').reduce((a, e) => a + num(e.amount), 0));
    const dueTotal = r2(attendanceUnposted + entriesDue);
    const allTime = workerBalance(entries.filter((e) => e.workerId === w.id));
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
      entriesDue,
      dueTotal,
      advances,
      paid,
      net: r2(dueTotal - advances - paid),
      // الرصيد الشامل = اللي في المستندات + حضور الشهر اللي لسه ما اترحّلش لحركة
      balance: r2(allTime.balance + attendanceUnposted),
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
      entriesDue: r2(rows.reduce((a, r) => a + r.entriesDue, 0)),
      advances: r2(rows.reduce((a, r) => a + r.advances, 0)),
      paid: r2(rows.reduce((a, r) => a + r.paid, 0)),
      net: r2(rows.reduce((a, r) => a + r.net, 0)),
      balance: r2(rows.reduce((a, r) => a + r.balance, 0)),
      workers: rows.length
    }
  };
}

/** الشهور اللي فيها أي حركة — عشان اختيار الشهر يبدأ من اللي فيه شغل. */
export function monthsWithWork(entries = [], attendance = []) {
  const set = new Set();
  for (const e of entries) if (e.date) set.add(monthOf(e.date));
  for (const a of attendance) if (a.date) set.add(monthOf(a.date));
  return [...set].sort().reverse();
}
