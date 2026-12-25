import re

# ---------- 1) invoiceMoneyLines: paidNet ----------
p = 'invoice.js'
s = open(p, encoding='utf-8').read()
old = """    paid: r2(doc.paid),
    remaining: r2(doc.remaining)"""
new = """    paid: r2(doc.paid),
    // المدفوع اللي بيتعرض في عمود الجمع: بعد ما كاش المرتجع رجع للعميل.
    // الكاش نفسه بيبان سطر كلام تحته، مش سطر في العمود — وإلا العمود يتجمع مرتين.
    paidNet: r2(r2(doc.paid) - cashBack),
    remaining: r2(doc.remaining)"""
assert old in s
s = s.replace(old, new, 1)
open(p, 'w', encoding='utf-8').write(s)

# ---------- 2) شاشة الفاتورة: المدفوع = paidNet، والكاش سطر كلام ----------
p = 'app.js'
s = open(p, encoding='utf-8').read()
old = """        const paid = L.paid;"""
new = """        const paid = L.paidNet;"""
assert old in s
s = s.replace(old, new, 1)

old = """          + (cashBack > 0 ? `<div class="sum"><span>${t('stmt.refundCash')}</span><span>${egpPlusIn(inv, cashBack)}</span></div>` : '')
          + ((returned > 0 || cashBack > 0) ? `<div class="sum"><span>${t('inv.netLine')}</span><b>${egp(net)}</b></div>` : '')
          + `<div class="sum"><span>${t('inv.paidLine')}</span><span>${egp(paid)}</span></div>`"""
new = """          + ((returned > 0 || cashBack > 0) ? `<div class="sum"><span>${t('inv.netLine')}</span><b>${egp(net)}</b></div>` : '')
          + `<div class="sum"><span>${t('inv.paidLine')}</span><span>${egp(paid)}</span></div>`
          // كاش المرتجع سطر كلام تحت المدفوع: داخل في المدفوع (اتخصم منه)، ومش سطر جمع
          + (cashBack > 0 ? `<div class="muted" style="font-size:12px;margin:-2px 0 4px">${t('inv.cashBackNote', { amount: egpPlusIn(inv, cashBack) })}</div>` : '')"""
assert old in s
s = s.replace(old, new, 1)

# ---------- 3) ورق A4: نفس الأرقام ----------
old = """  if (returned > 0) totals.push({ label: t('inv.returnsLine'), value: egpMinusIn(inv, returned) });
  if (cashBack > 0) totals.push({ label: t('stmt.refundCash'), value: egpPlusIn(inv, cashBack) });
  if (returned > 0 || cashBack > 0) totals.push({ label: t('inv.netLine'), value: egpIn(inv, L.net), big: true });
  if (Number(L.paid) > 0) totals.push({ label: t('inv.paidLine'), value: egpIn(inv, L.paid) });
  if (Number(L.remaining) > 0) totals.push({ label: t('inv.dueLine'), value: egpIn(inv, L.remaining) });"""
new = """  if (returned > 0) totals.push({ label: t('inv.returnsLine'), value: egpMinusIn(inv, returned) });
  if (returned > 0 || cashBack > 0) totals.push({ label: t('inv.netLine'), value: egpIn(inv, L.net), big: true });
  // المدفوع صافي بعد كاش المرتجع، والكاش سطر كلام تحته — نفس ترتيب الشاشة بالحرف
  if (Number(L.paidNet) > 0) totals.push({ label: t('inv.paidLine'), value: egpIn(inv, L.paidNet) });
  if (Number(L.remaining) > 0) totals.push({ label: t('inv.dueLine'), value: egpIn(inv, L.remaining) });
  if (cashBack > 0) totals.push({ label: t('inv.cashBackNote', { amount: egpPlusIn(inv, cashBack) }), value: '' });"""
assert old in s
s = s.replace(old, new, 1)

# ---------- 4) الحرارية: نفس أرقام الشاشة من نفس الدالة ----------
old = """    let cv = null;
    try { cv = receiptCanvas(inv, state.settings, paperMm === 58 ? 384 : 576); } catch (e) { toast(String((e && e.message) || e), TOAST_MS_BLOCK); return undefined; }"""
new = """    // الحرارية بتاخد نفس أرقام الشاشة من نفس الدالة (invoiceMoneyLines)،
    // مش الأرقام المخزّنة على الفاتورة — كانت بتطبع صافي ٦٠٠ والشاشة ٥٠٠ لنفس الفاتورة.
    const minv = { ...inv, money: invoiceMoneyLines(inv, state.returns || [], (billingDocs().payments) || []) };
    let cv = null;
    try { cv = receiptCanvas(minv, state.settings, paperMm === 58 ? 384 : 576); } catch (e) { toast(String((e && e.message) || e), TOAST_MS_BLOCK); return undefined; }"""
assert old in s
s = s.replace(old, new, 1)
old = """    showPreviewDialog(cv.toDataURL('image/png'), paperMm, canBt ? () => printThermal(inv, state.settings, { paperMm }) : null);"""
new = """    showPreviewDialog(cv.toDataURL('image/png'), paperMm, canBt ? () => printThermal(minv, state.settings, { paperMm }) : null);"""
assert old in s
s = s.replace(old, new, 1)
open(p, 'w', encoding='utf-8').write(s)

# ---------- 5) thermal.js: المبالغ من inv.money ----------
p = 'thermal.js'
s = open(p, encoding='utf-8').read()
old = """  ctx.font = font(15);
  // نفس تفصيل الفاتورة: المرتجعات مستند تاني، والصافي = الإجمالي − المرتجعات
  if (Number(inv.returned) > 0) {
    ctx.fillText('المرتجعات', dots - pad, y); money(egpMinus(inv.returned), y); y += 20;
    ctx.fillText('الصافي', dots - pad, y); money(egp(inv.net != null ? inv.net : inv.total), y); y += 20;
  }
  ctx.fillText(`المدفوع ${egp(inv.paid)} · الباقي ${egp(inv.remaining)}`, dots - pad, y);
  return cv;"""
new = """  ctx.font = font(15);
  // نفس تفصيل الفاتورة بالحرف من invoiceMoneyLines (بقت في inv.money):
  // الإجمالي − المرتجعات = الصافي، والمدفوع صافي بعد كاش المرتجع، والباقي = الصافي − المدفوع.
  const M = inv.money || null;
  const returned = M ? Number(M.returned) || 0 : Number(inv.returned) || 0;
  const cashBack = M ? Number(M.cashBack) || 0 : 0;
  const net = M ? Number(M.net) || 0 : Number(inv.net != null ? inv.net : inv.total) || 0;
  const paid = M ? Number(M.paidNet) || 0 : Number(inv.paid) || 0;
  const remaining = M ? Number(M.remaining) || 0 : Number(inv.remaining) || 0;
  if (returned > 0) {
    ctx.fillText('المرتجعات', dots - pad, y); money(egpMinus(returned), y); y += 20;
    ctx.fillText('الصافي', dots - pad, y); money(egp(net), y); y += 20;
  }
  ctx.fillText(`المدفوع ${egp(paid)} · الباقي ${egp(remaining)}`, dots - pad, y);
  // كاش المرتجع سطر كلام تحت المدفوع — مش سطر في عمود الجمع
  if (cashBack > 0) {
    y += 20;
    ctx.font = font(14);
    ctx.fillText(`منها ${egp(cashBack)} كاش اترد للعميل`, dots - pad, y);
  }
  return cv;"""
assert old in s
s = s.replace(old, new, 1)
open(p, 'w', encoding='utf-8').write(s)

# ---------- 6) مفاتيح النص ----------
p = 'i18n.js'
s = open(p, encoding='utf-8').read()
old = "    'profit.waste': 'هالك',"
new = """    'profit.waste': 'هالك',
    'inv.cashBackNote': 'منها {amount} كاش اترد للعميل',"""
assert old in s
s = s.replace(old, new, 1)
old = "    'profit.waste': 'waste',"
new = """    'profit.waste': 'waste',
    'inv.cashBackNote': 'of which {amount} refunded in cash to the customer',"""
assert old in s
s = s.replace(old, new, 1)
open(p, 'w', encoding='utf-8').write(s)
print('patched all')
