// تصدير كل تقرير لـ Excel: بنطلع CSV بترميز UTF-8 مع BOM، وExcel بيفتحه بالعربي على طول.
//
// ليه CSV مش xlsx: الملف بيطلع من المتصفح من غير مكتبات ولا نت، وExcel وGoogle Sheets
// بيفتحوه زي أي شيت. أول سطر أسماء الأعمدة، والصفوف بعدها، والنص اللي فيه فاصلة أو سطر
// جديد بيتحط بين علامات تنصيص زي ما المعيار بيقول.
//
// كل تقرير في البرنامج ليه مجموعة بيانات (dataset): أعمدة + صفوف. الشاشة بتعرض زر لكل
// واحد، فمفيش تقرير «ناسيينه».

import { roleAr } from './stock.js';
import { paidFromDocs, withDocumentedPaid } from './invoice.js';

const num = (v, d = 0) => (Number.isFinite(Number(v)) ? Number(v) : d);
const r2 = (n) => Math.round(n * 100) / 100;

/** خلية CSV: تنصيص عند الحاجة، وأي علامة تنصيص بتتضاعف. */
export function csvCell(value) {
  if (value == null) return '';
  const s = String(value);
  if (/[",\n\r;]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

/** CSV كامل من أعمدة وصفوف. */
export function toCSV(columns = [], rows = []) {
  const head = columns.map((c) => csvCell(c.name || c.key || c)).join(',');
  const body = rows.map((r) => columns.map((c) => csvCell(Array.isArray(r) ? r[columns.indexOf(c)] : r[c.key || c])).join(','));
  return [head, ...body].join('\r\n');
}

/** CSV جاهز للتنزيل (بالـ BOM عشان Excel يقرا العربي). */
export function csvBlobText(csv) {
  return `\uFEFF${csv}`;
}

export function csvFileName(title, dateISO) {
  const d = String(dateISO || new Date().toISOString()).slice(0, 10);
  const safe = String(title || 'تقرير').replace(/[\\/:*?"<>|\s]+/g, '-').slice(0, 50);
  return `${safe}-${d}.csv`;
}

const iso = (d) => String(d || '').slice(0, 10);

/**
 * رقم المستند اللي الناس بتقراه على الورق، مش المعرّف الداخلي.
 * الفواتير والمشتريات عندها `number` من العدّاد. الأمر معرّفه الداخلي `o-xxxx-yyyy`
 * واللي بيتعرض في البرنامج هو آخر جزء منه (#K6lj). التصدير لازم يقول نفس الرقم
 * اللي على الورق، عشان اللي بيطابق الملف مع الورق يلاقيه.
 */
export function docNo(rec = {}) {
  const n = rec.number != null ? rec.number : (rec.docNumber != null ? rec.docNumber : null);
  if (n != null && String(n).trim() !== '') return n;
  const id = String(rec.id || '');
  return id.includes('-') ? id.split('-').pop() : id;
}

/**
 * كل مجموعات البيانات القابلة للتصدير من حالة البرنامج.
 * بيرجع [{ key, name, columns:[{key,name}], rows:[...] }]
 */
export function datasets(state = {}, helpers = {}) {
  const S = state.settings || {};
  // القيم الداخلية بتتكتب باسمها اللي على الشاشة — مش `making` و`cash` و`daily`
  const L = helpers.label || {};
  const lab = (fn, v) => { try { return fn ? fn(v) : v; } catch (e) { return v; } };
  const out = [];
  const push = (key, name, columns, rows) => out.push({ key, name, columns, rows: rows || [] });

  push('customers', 'العملاء',
    [{ key: 'name', name: 'الاسم' }, { key: 'phone', name: 'التليفون' }, { key: 'address', name: 'العنوان' }, { key: 'openingBalance', name: 'رصيد افتتاحي' }],
    (state.customers || []).map((c) => ({ name: c.name || '', phone: c.phone || '', address: c.address || '', openingBalance: num(c.openingBalance) })));

  push('orders', 'أوامر الشغل',
    [{ key: 'id', name: 'رقم الأمر' }, { key: 'date', name: 'التاريخ' }, { key: 'customer', name: 'العميل' }, { key: 'areaM2', name: 'المساحة' }, { key: 'sale', name: 'سعر العميل' }, { key: 'status', name: 'الحالة' }],
    (state.orders || []).map((o) => ({
      id: docNo(o), date: iso(o.date), customer: (o.customer && o.customer.name) || o.customerName || '',
      areaM2: num(o.areaM2),
      // الإجمالي اللي على الشاشة هو total (بعد الخصم). sale مش موجود في سجلات الأوامر،
      // فكان العمود بيطلع فاضي في كل أمر حقيقي.
      sale: o.total != null ? num(o.total) : (o.sale != null ? num(o.sale) : null),
      status: lab(L.stage, o.status || '')
    })));

  // الفواتير: كل رقم من **نفس دالة الشاشة** (withDocumentedPaid) — المدفوع من مستندات
  // الدفع، والباقي بعد المرتجعات. قبل كده التصدير كان بيحسب total − paid بلا مرتجع،
  // فالباقي في الملف كان يزيد عن الشاشة بقيمة المرتجع من غير أي عمود يفسّر الفرق.
  push('invoices', 'الفواتير',
    [{ key: 'id', name: 'رقم الفاتورة' }, { key: 'date', name: 'التاريخ' }, { key: 'customer', name: 'العميل' }, { key: 'total', name: 'الإجمالي' },
     { key: 'returned', name: 'المرتجع' }, { key: 'net', name: 'الصافي' }, { key: 'paid', name: 'المدفوع' }, { key: 'remaining', name: 'الباقي' }],
    (state.invoices || []).map((i) => {
      const docs = (state.payments || []);
      const rets = (state.returns || []);
      const hasDocs = paidFromDocs(i.id, docs) !== 0 || rets.some((r) => r && r.invoiceId === i.id);
      const shown = withDocumentedPaid(i, docs, rets);
      // فاتورة قديمة مالهاش مستندات: بنقع على الرقم المخزّن بدل ما نطلع صفر كدب
      const paid = hasDocs ? shown.paid : r2(num(i.paid));
      const returned = hasDocs ? r2(shown.returned || 0) : 0;
      const net = hasDocs ? r2(shown.net) : r2(num(i.total));
      const remaining = hasDocs ? r2(shown.remaining) : r2(Math.max(0, num(i.total) - paid));
      return {
        id: docNo(i), date: iso(i.date), customer: (i.customer && i.customer.name) || i.customerName || '',
        total: num(i.total), returned, net, paid, remaining
      };
    }));

  push('payments', 'الدفعات',
    [{ key: 'id', name: 'رقم الدفعة' }, { key: 'date', name: 'التاريخ' }, { key: 'amount', name: 'المبلغ' }, { key: 'method', name: 'الطريقة' }, { key: 'invoiceId', name: 'الفاتورة' }],
    (state.payments || []).map((p) => {
      const inv = (state.invoices || []).find((i) => i && i.id === p.invoiceId) || null;
      return { id: docNo(p), date: iso(p.date), amount: num(p.amount), method: lab(L.method, p.method || ''), invoiceId: inv ? docNo(inv) : (p.invoiceId || '') };
    }));

  // ===== الأرباح: شهر بشهر، من نفس دالة ربح الشهر اللي اللوحة بتقراها =====
  if (typeof helpers.profitOf === 'function') {
    const months = [...new Set((state.invoices || []).map((i) => String(i.date || '').slice(0, 7)).filter(Boolean))].sort();
    push('profit', 'الأرباح',
      [{ key: 'month', name: 'الشهر' }, { key: 'revenue', name: 'المبيعات' }, { key: 'directCost', name: 'تكلفة مباشرة' },
       { key: 'grossProfit', name: 'ربح إجمالي' }, { key: 'overhead', name: 'مصاريف الورشة' }, { key: 'netProfit', name: 'صافي الربح' }],
      months.map((m) => {
        let r = null;
        try { r = helpers.profitOf(m) || null; } catch (e) { r = null; }
        if (!r) return { month: m, revenue: null, directCost: null, grossProfit: null, overhead: null, netProfit: null };
        const oh = r.overhead || {};
        return {
          month: m, revenue: num(r.revenue), directCost: num(r.directCost),
          grossProfit: r.grossProfit == null ? null : num(r.grossProfit),
          overhead: oh.total == null ? null : num(oh.total),
          netProfit: r.netProfit == null ? null : num(r.netProfit)
        };
      }));
  }

  push('suppliers', 'الموردين',
    [{ key: 'name', name: 'الاسم' }, { key: 'category', name: 'النشاط' }, { key: 'phone', name: 'التليفون' }, { key: 'openingBalance', name: 'رصيد افتتاحي' }],
    (state.suppliers || []).map((s) => ({ name: s.name || '', category: s.category || '', phone: s.phone || '', openingBalance: num(s.openingBalance) })));

  push('deliveries', 'التوريدات',
    [{ key: 'date', name: 'التاريخ' }, { key: 'profileSystem', name: 'القطاع' }, { key: 'role', name: 'الجزء' }, { key: 'color', name: 'اللون' }, { key: 'bars', name: 'أعواد' }, { key: 'totalKg', name: 'كجم' }],
    (state.deliveries || []).map((d) => ({ date: iso(d.date), profileSystem: lab(L.profileSystem, d.profileSystem || ''), role: roleAr(d.role) || '', color: d.color || '', bars: num(d.bars), totalKg: d.totalKg != null ? num(d.totalKg) : null })));

  if (helpers.stockBalances) {
    push('stock', 'المخزون',
      [{ key: 'profileSystem', name: 'القطاع' }, { key: 'role', name: 'الجزء' }, { key: 'color', name: 'اللون' }, { key: 'barsLeft', name: 'أعواد' }, { key: 'offcutMmLeft', name: 'بواقي مم' }],
      (helpers.stockBalances || []).map((b) => ({ profileSystem: lab(L.profileSystem, b.profileSystem || ''), role: roleAr(b.role), color: b.color || '', barsLeft: num(b.barsLeft), offcutMmLeft: num(b.offcutMmLeft) })));
  }

  push('returns', 'المرتجعات',
    [{ key: 'date', name: 'التاريخ' }, { key: 'kind', name: 'النوع' }, { key: 'amount', name: 'المبلغ' }, { key: 'note', name: 'ملاحظة' }],
    (state.returns || []).map((r) => ({
      date: iso(r.date),
      // النوع: سبب المرتجع اللي المستخدم كتبه، وإلا نوع المستند (شراء/بيع) — مفيش خانة فاضية
      kind: String(r.reason || r.kind || '').trim() || lab(L.returnKind, r.terms === 'cash' ? 'cash' : 'credit'),
      amount: num(r.amount),
      note: String(r.note || r.reason || '').trim()
    })));

  push('expenses', 'المصاريف',
    [{ key: 'date', name: 'التاريخ' }, { key: 'type', name: 'النوع' }, { key: 'amount', name: 'المبلغ' }, { key: 'note', name: 'ملاحظة' }],
    (state.expenses || []).map((e) => ({ date: iso(e.date), type: lab((k) => L.expenseType(k, e.typeName), e.type || e.typeName || ''), amount: num(e.amount), note: e.note || '' })));

  push('workers', 'الصنايعية',
    [{ key: 'name', name: 'الاسم' }, { key: 'wageType', name: 'نوع الأجر' }, { key: 'rate', name: 'السعر' }, { key: 'phone', name: 'التليفون' }],
    (state.workers || []).map((w) => ({ name: w.name || '', wageType: lab(L.workerWage, w.wageType || ''), rate: num(w.rate), phone: w.phone || '' })));

  push('wages', 'حركات الأجور',
    [{ key: 'date', name: 'التاريخ' }, { key: 'workerName', name: 'الصنايعي' }, { key: 'kind', name: 'النوع' }, { key: 'amount', name: 'المبلغ' }],
    (state.wages || []).map((w) => ({ date: iso(w.date), workerName: w.workerName || '', kind: lab(L.wageMove, w.kind || ''), amount: num(w.amount) })));

  push('attendance', 'الحضور',
    [{ key: 'date', name: 'التاريخ' }, { key: 'workerName', name: 'الصنايعي' }, { key: 'status', name: 'الحالة' }, { key: 'hours', name: 'ساعات' }],
    (state.attendance || []).map((a) => ({ date: iso(a.date), workerName: lab(L.worker, a.workerId || '') || a.workerId || '', status: lab(L.attendance, a.status || ''), hours: num(a.hours) })));

  if (helpers.aging) {
    push('aging', 'أعمار الديون',
      [{ key: 'customerName', name: 'العميل' }, { key: 'd0', name: '٠–٣٠' }, { key: 'd31', name: '٣١–٦٠' }, { key: 'd61', name: '٦١–٩٠' }, { key: 'd90', name: 'أكتر من ٩٠' }, { key: 'total', name: 'الإجمالي' }],
      (helpers.aging.customers || []).map((c) => ({ customerName: c.customerName || '', d0: c.d0, d31: c.d31, d61: c.d61, d90: c.d90, total: c.total })));
  }

  if (helpers.payroll) {
    push('payroll', 'شهريات الصنايعية',
      [{ key: 'name', name: 'الصنايعي' }, { key: 'dueTotal', name: 'مستحق الشهر' }, { key: 'advances', name: 'سلف' }, { key: 'paid', name: 'مدفوع' }, { key: 'net', name: 'صافي' }],
      (helpers.payroll.rows || []).map((r) => ({ name: r.name, dueTotal: r.dueTotal, advances: r.advances, paid: r.paid, net: r.net })));
  }

  if (helpers.reservations) {
    push('reservations', 'المتاح والمحجوز',
      [{ key: 'label', name: 'الأمر' }, { key: 'need', name: 'مطلوب' }, { key: 'reserved', name: 'محجوز' }, { key: 'short', name: 'ناقص' }],
      (helpers.reservations.rows || []).map((r) => ({ label: r.label, need: r.need, reserved: r.reserved, short: r.short })));
  }

  if (helpers.glass) {
    push('glass', 'طلب الزجاج',
      [{ key: 'glassName', name: 'النوع' }, { key: 'wCm', name: 'عرض' }, { key: 'hCm', name: 'ارتفاع' }, { key: 'qty', name: 'عدد' }, { key: 'areaM2', name: 'م²' }],
      (helpers.glass.lines || []).map((l) => ({ glassName: l.glassName, wCm: l.wCm, hCm: l.hCm, qty: l.qty, areaM2: l.areaM2 })));
  }

  if (helpers.painting) {
    push('painting', 'الدهان',
      // المورد وسعر العود لازم يبقوا في الملف: الملف ده بيتقارن بفاتورة المورد،
      // وتكلفة من غير مورد = مش معروف مين اتدفعله كام.
      [{ key: 'date', name: 'التاريخ' }, { key: 'supplierName', name: 'المورد' }, { key: 'pricePerBar', name: 'سعر العود' },
       { key: 'sent', name: 'مرسل' }, { key: 'accepted', name: 'رجع' }, { key: 'rejected', name: 'مرفوض' },
       { key: 'pending', name: 'عند الدهان' }, { key: 'cost', name: 'التكلفة' }],
      (helpers.painting.rows || []).map((r) => ({
        date: iso(r.batch.date),
        supplierName: lab(L.supplier, r.batch.supplierId || ''),
        // دفعة قديمة من غير سعر محفوظ: السعر = التكلفة ÷ الأعواد. ومفيش سعر خالص = خانة
        // فاضية، مش صفر — الصفر معناه «بلاش».
        pricePerBar: r.batch.pricePerBar != null
          ? num(r.batch.pricePerBar)
          : (r.cost != null && Number(r.sent) > 0 ? num(Math.round((Number(r.cost) / Number(r.sent)) * 100) / 100) : ''),
        sent: r.sent, accepted: r.accepted, rejected: r.rejected, pending: r.pending,
        // التكلفة نفس رقم الكارت على الشاشة — مش حساب تاني
        cost: r.cost == null ? '' : num(r.cost)
      })));
  }

  // ===== الأرباح شهر بشهر: من نفس دالة ربح الشهر =====
  if (Array.isArray(helpers.profitByMonth) && helpers.profitByMonth.length) {
    push('profit', 'الأرباح',
      [{ key: 'month', name: 'الشهر' }, { key: 'revenue', name: 'المبيعات' }, { key: 'directCost', name: 'تكلفة مباشرة' },
       { key: 'grossProfit', name: 'ربح إجمالي' }, { key: 'overhead', name: 'مصاريف الورشة' }, { key: 'netProfit', name: 'صافي الربح' }],
      helpers.profitByMonth.map((r) => ({
        month: r.month,
        revenue: r.revenue == null ? '' : num(r.revenue),
        directCost: r.directCost == null ? '' : num(r.directCost),
        grossProfit: r.grossProfit == null ? '' : num(r.grossProfit),
        overhead: r.overhead == null ? '' : num(r.overhead),
        netProfit: r.netProfit == null ? '' : num(r.netProfit)
      })));
  }

  // ===== الضريبة: إجمالي الأساس والضريبة وعدد الفواتير =====
  if (helpers.taxTotals) {
    push('tax', 'الضريبة',
      [{ key: 'label', name: 'البند' }, { key: 'value', name: 'القيمة' }],
      [
        // الفواتير اللي من غير ضريبة مالهاش صف ضريبة، بس عددها لازم يبان —
        // «عدد الفواتير 0» وفيه فاتورة على نفس البرنامج رقم كاذب.
        { label: 'إجمالي الفواتير', value: helpers.taxTotals.allTotal },
        { label: 'عدد الفواتير', value: helpers.taxTotals.allCount },
        { label: 'قبل الضريبة', value: helpers.taxTotals.base },
        { label: 'الضريبة', value: helpers.taxTotals.tax },
        { label: 'فواتير عليها ضريبة', value: helpers.taxTotals.count }
      ]);
  }

  // ===== المخزون الدوري: وارد ومنصرف ورصيد لكل صنف =====
  if (Array.isArray(helpers.stockPeriodRows) && helpers.stockPeriodRows.length) {
    push('stockPeriod', 'المخزون الدوري',
      [{ key: 'label', name: 'الصنف' }, { key: 'opening', name: 'أول المدة' }, { key: 'in', name: 'وارد' }, { key: 'out', name: 'منصرف' }, { key: 'closing', name: 'آخر المدة' }],
      helpers.stockPeriodRows.map((g) => ({
        label: `${g.profileSystem} · ${roleAr(g.role)}${g.color ? ' · ' + g.color : ''}`,
        opening: '', in: num(g.barsIn), out: num(g.barsOut), closing: num(g.barsLeft)
      })));
  }

  if (helpers.reports) {
    push('sales', 'المبيعات والأرباح',
      [{ key: 'label', name: 'البند' }, { key: 'value', name: 'القيمة' }],
      (helpers.reports.salesRows || []));
    push('tax', 'الضريبة',
      [{ key: 'label', name: 'البند' }, { key: 'value', name: 'القيمة' }],
      (helpers.reports.taxRows || []));
    push('stockPeriod', 'المخزون الدوري',
      [{ key: 'label', name: 'الصنف' }, { key: 'opening', name: 'أول المدة' }, { key: 'in', name: 'وارد' }, { key: 'out', name: 'منصرف' }, { key: 'closing', name: 'آخر المدة' }],
      (helpers.reports.stockRows || []));
  }

  // نفس المفتاح ممكن يتضاف من أكتر من مصدر (الأرباح والضريبة والمخزون الدوري)،
  // فالقايمة كانت بتطلع «الأرباح» مرتين. بنشيل المكرر ونفضّل اللي فيه صفوف.
  const byKey = new Map();
  for (const d of out) {
    const prev = byKey.get(d.key);
    if (!prev) { byKey.set(d.key, d); continue; }
    if ((d.rows || []).length > (prev.rows || []).length) byKey.set(d.key, d);
  }
  return [...byKey.values()];
}
