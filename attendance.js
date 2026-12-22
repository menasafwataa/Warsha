// حضور وغياب الصنايعية. التسجيل هو اللي بيبني مستحقاتهم في الشهر.
//
// الحالات بيانات من الإعدادات (settings.attendanceStatuses)، وكل حالة ليها factor:
// نسبة اليوم اللي بيتحسب. حاضر ١، نص يوم ٠.٥، غايب ٠، أجازة ١ (أو ٠ لو الأجازة مش مدفوعة).
//
// قاعدتين للخصم، والورشة تختار:
//   dayRule 'attendance' = اليومية بتتحسب على الأيام المسجلة بس. اللي مش مسجل مش بيتدفع.
//   dayRule 'deduct'     = الشهر كامل (٢٦ يوم) والغياب بيتخصم منه.
// الفرق الحقيقي بينهم بيبان لما التسجيل ناقص: 'deduct' بيدفع الشهر كامل لو الناقص مش متسجل،
// و'attendance' بيدفع المسجل بس. عشان كده 'deduct' بيرجع تحذير لو التسجيل ناقص.
//
// الأجر هنا بيخص الصنايعية اليومية. اللي بياخد بالقطعة أو بالمتر أو نسبة،
// مستحقه بييجي من الحركات المربوطة بأوامر الشغل مش من الحضور، والحضور ليه بيتسجل للعلم بس.

const r2 = (n) => Math.round(n * 100) / 100;
const num = (v, d = 0) => (Number.isFinite(Number(v)) ? Number(v) : d);
const monthOf = (d) => String(d || '').slice(0, 7);

export function statusOf(settings, key) {
  return (settings.attendanceStatuses || []).find((s) => s.key === key)
    || (settings.attendanceStatuses || []).find((s) => s.name === key)
    || null;
}

/** تسجيل يوم كامل من شاشة واحدة: [{ workerId, status, hours, orderId }] */
export function markDay(records = [], date, marks = []) {
  const out = records.filter((r) => String(r.date) !== String(date));
  for (const m of marks) {
    if (!m || !m.workerId) continue;
    out.push({
      date, workerId: m.workerId, status: m.status || 'present',
      hours: m.hours == null ? null : num(m.hours),
      orderId: m.orderId || null, note: m.note || ''
    });
  }
  return out;
}

/** شاشة اليوم: كل الصنايعية وحالتهم في اليوم ده. */
export function daySheet(records = [], workers = [], date) {
  const day = records.filter((r) => String(r.date) === String(date));
  return {
    date,
    rows: workers.filter((w) => w.active !== false).map((w) => {
      const r = day.find((x) => x.workerId === w.id);
      return {
        workerId: w.id, name: w.name, wageType: w.wageType, rate: w.rate,
        status: r ? r.status : null, hours: r ? r.hours : null,
        orderId: r ? r.orderId || null : null, recorded: !!r
      };
    }),
    recorded: day.length
  };
}

/**
 * مستحق صنايعي واحد في شهر من تسجيل الحضور.
 * بيرجع amount = المستحق من الحضور (يومية + إضافي − خصم).
 */
/** ساعات العمل القياسية للصنايعي: من بياناته، وإلا من إعدادات الورشة، وإلا ٨. */
export function stdHoursOf(worker, settings = {}) {
  const w = Number(worker && worker.stdHours);
  if (w > 0) return w;
  const a = Number((settings.attendance || {}).hoursPerDay);
  return a > 0 ? a : 8;
}

/**
 * أجر يوم واحد: اليومية كاملة لو اشتغل الساعات القياسية أو أكتر،
 * ولو أقل بيتحاسب بالساعات (اليومية × الفعلي ÷ القياسي)، بالتقريب لأقرب جنيه.
 */
export function dayPay(worker, record, settings = {}) {
  const rate = num(worker && worker.rate);
  const std = stdHoursOf(worker, settings);
  const st = statusOf(settings, record && record.status);
  let factor = st ? num(st.factor, 1) : 1;
  // أجازة مش مدفوعة = صفر حتى لو الحالة نفسها factor بتاعها ١
  if (st && st.leave && (settings.attendance || {}).leavePaid === false) factor = 0;
  const hours = record && record.hours != null && record.hours !== '' ? num(record.hours) : null;
  if (!(rate > 0)) return { pay: 0, hours, std, reason: 'اليومية مش متسجلة', missingRate: true };
  // أجازة مش مدفوعة أو غياب: صفر
  if (factor === 0) return { pay: 0, hours, std, reason: st && st.leave ? 'أجازة مش مدفوعة' : 'غايب', missingRate: false };
  // مفيش ساعات متسجلة: بنمشي على الحالة (حاضر = يوم كامل، نص يوم = نص اليومية)
  if (hours == null) {
    const pay = Math.round(rate * factor);
    return { pay, hours: null, std, reason: factor >= 1 ? 'يوم كامل' : 'نص يوم', missingRate: false };
  }
  if (hours >= std) {
    return { pay: Math.round(rate), hours, std, reason: 'يوم كامل', missingRate: false };
  }
  const pay = Math.round(rate * (hours / std));
  return { pay, hours, std, reason: `${arHours(hours)} من ${arHours(std)} ساعات`, missingRate: false };
}

const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';
// v729: أرقام لاتينية في كل حاجة — قرار مينا: «300 كيلو» مش «٣٠٠ كيلو»
const arHours = (n) => String(Math.round(Number(n) * 10) / 10);

export function attendancePay(worker, records = [], settings = {}, month, opts = {}) {
  const A = settings.attendance || {};
  const mine = records.filter((r) => r.workerId === worker.id && (!month || monthOf(r.date) === month));
  const dailyRate = num(worker.rate);
  const hourRate = dailyRate / num(A.hoursPerDay, 8);
  const mult = num(A.overtimeMultiplier, 1);

  const days = { present: 0, half: 0, absent: 0, leave: 0, overtime: 0, recorded: mine.length };
  let credited = 0;
  let hourPay = 0;
  const dayLines = [];
  let overtimeHours = 0;
  const warnings = [];
  for (const r of mine) {
    const st = statusOf(settings, r.status);
    if (!st) { warnings.push(`حالة مش معروفة: ${r.status}`); continue; }
    let factor = num(st.factor, 1);
    if (st.leave) { days.leave += 1; if (A.leavePaid === false) factor = 0; }
    else if (st.key === 'absent' || factor === 0) days.absent += 1;
    else if (factor >= 1) days.present += 1;
    else days.half += 1;
    credited += factor;
    // أجر اليوم بالساعات: لو سجّل ساعات أقل من القياسي بيتحاسب على اللي اشتغله
    // يوم الإضافي: الساعات المسجلة فيه إضافي فوق اليوم الكامل، مش ساعات النهار
    const d = st.overtime
      ? { pay: Math.round(num(worker.rate)), hours: null, std: stdHoursOf(worker, settings), reason: 'يوم كامل + إضافي', missingRate: !(num(worker.rate) > 0) }
      : dayPay(worker, r, settings);
    hourPay += d.pay;
    dayLines.push({ date: r.date, hours: d.hours, std: d.std, pay: d.pay, reason: d.reason, orderId: r.orderId || null });
    if (d.missingRate) warnings.push('اليومية مش متسجلة — الأجر مش بيتحسب');
    if (st.overtime && num(r.hours) > 0) { overtimeHours += num(r.hours); days.overtime += 1; }
  }

  const overtimeAmount = r2(overtimeHours * hourRate * mult);
  const isDaily = !worker.wageType || worker.wageType === 'daily';
  if (!isDaily) {
    return {
      workerId: worker.id, applies: false, days, creditedDays: r2(credited), overtimeHours: r2(overtimeHours),
      amount: 0, note: 'أجره مش يومية — مستحقه بييجي من أوامر الشغل، والحضور متسجل للعلم.', warnings
    };
  }

  const rule = (opts.rule || A.dayRule) === 'deduct' ? 'deduct' : 'attendance';
  let base;
  let deduction = 0;
  if (rule === 'deduct') {
    const workDays = num(A.workDaysPerMonth, 26);
    base = r2(workDays * dailyRate);
    const unpaidAbsent = days.absent + (A.leavePaid === false ? days.leave : 0);
    deduction = r2(unpaidAbsent * dailyRate);
    if (mine.length < workDays) {
      warnings.push(`مسجل ${mine.length} يوم من ${workDays} — الباقي بيتحسب حاضر بالكامل في قاعدة الخصم، راجع التسجيل.`);
    }
  } else {
    // الأساس = مجموع أجر الأيام بالساعات (مش الأيام × اليومية، عشان اللي مشي بدري يتحاسب على اللي عمله)
    base = r2(hourPay);
  }
  const amount = r2(base - deduction + overtimeAmount);
  return {
    workerId: worker.id, applies: true, rule, days,
    creditedDays: r2(credited), overtimeHours: r2(overtimeHours),
    dailyRate, base, deduction, overtimeAmount, amount, warnings,
    dayLines: dayLines.sort((a, b) => String(a.date).localeCompare(String(b.date)))
  };
}

/** الشهر كله: كل صنايعي ومستحقه من الحضور. */
export function monthAttendance(records = [], workers = [], settings = {}, month) {
  const rows = workers.map((w) => ({ ...attendancePay(w, records, settings, month), name: w.name }));
  return {
    month,
    rows,
    total: r2(rows.reduce((a, r) => a + (r.applies ? r.amount : 0), 0)),
    warnings: rows.flatMap((r) => (r.warnings || []).map((t) => `${r.name}: ${t}`))
  };
}

/**
 * الحضور بيتحول لاستحقاقات في حساب الصنايعي، مجموعة بالمكان اللي اشتغل فيه:
 * صنايعي + أمر شغل = استحقاق واحد. صنايعي من غير أمر = استحقاق على الورشة.
 * الحركات دي هي اللي بتدخل بعد كده تكلفة الأمر أو مصاريف الورشة — مرة واحدة.
 */
/** آخر يوم في الشهر (٢٨/٢٩/٣٠/٣١) — الاحتياطي لو مفيش حضور مسجل. */
export function monthEndDate(month) {
  const m = String(month || '');
  if (!/^\d{4}-\d{2}$/.test(m)) return m;
  const [y, mo] = m.split('-').map(Number);
  const d = new Date(Date.UTC(y, mo, 0));
  return d.toISOString().slice(0, 10);
}

/** آخر يوم حضور في مجموعة سجلات — الاستحقاق بيتاريخ الشغل نفسه مش ٢٨ ثابت. */
function lastDayOf(rows, fallback) {
  let max = '';
  for (const r of rows) {
    const d = String((r && r.date) || '');
    if (d > max) max = d;
  }
  return max || fallback;
}

export function attendanceToWageEntries(records = [], workers = [], settings = {}, month) {
  const entries = [];
  let seq = 0;
  for (const w of workers) {
    const mine = records.filter((r) => r.workerId === w.id && (!month || monthOf(r.date) === month));
    if (!mine.length) continue;
    const groups = new Map();
    for (const r of mine) {
      const key = r.orderId || '';
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(r);
    }
    let grouped = 0;
    for (const [orderId, group] of groups) {
      // الأيام بتتحسب على الحضور دايمًا جوه أمر معين؛ قاعدة الخصم بتخص الشهر كله تحت
      const pay = attendancePay(w, group, settings, month, { rule: 'attendance' });
      if (!pay.applies || !(pay.amount > 0)) continue;
      // تاريخ الاستحقاق = آخر يوم اشتغل فيه على الأمر ده. كان ٢٨ ثابت، فأي فترة
      // مش شاملة ٢٨ (١–٢٥ مثلًا) كانت بتفوّت الأجر كله.
      const entryDate = lastDayOf(group, monthEndDate(month));
      const parts = [];
      if (pay.days.present) parts.push(`حضور ${pay.days.present}`);
      if (pay.days.half) parts.push(`نص يوم ${pay.days.half}`);
      if (pay.days.absent) parts.push(`غياب ${pay.days.absent}`);
      if (pay.days.leave) parts.push(`أجازة ${pay.days.leave}`);
      if (pay.overtimeHours) parts.push(`إضافي ${pay.overtimeHours} س`);
      entries.push({
        id: `wage-${w.id}-${month}-${orderId || 'general'}-${++seq}`,
        workerId: w.id, workerName: w.name, date: entryDate,
        kind: 'due', orderId: orderId || null, month,
        amount: pay.amount,
        note: parts.join('، ') || 'استحقاق شهر'
      });
      grouped = r2(grouped + pay.amount);
    }

    // قاعدة الخصم بتحسب الشهر كامل، والفروق اللي مالهاش أمر شغل (غياب، أيام مش مسجلة)
    // بتقع على الورشة كبند لوحده — كده مجموع المستحقات بيساوي مستحق الشهر بالظبط.
    const monthPay = attendancePay(w, mine, settings, month);
    if (monthPay.applies) {
      const diff = r2(monthPay.amount - grouped);
      if (Math.abs(diff) >= 0.01) {
        entries.push({
          id: `wage-${w.id}-${month}-adjust-${++seq}`,
          workerId: w.id, workerName: w.name, date: lastDayOf(mine, monthEndDate(month)),
          kind: 'due', orderId: null, month, amount: diff,
          note: diff < 0
            ? `خصم غياب (${monthPay.days.absent} يوم)`
            : `فرق قاعدة الخصم — أيام مش مسجلة (${monthPay.rule})`
        });
      }
    }
  }
  return entries;
}
