import io
base = '/workspace/Warsha/'

# ---------- 1) الفاتورة بتاخد تاريخ الأمر ----------
p = base + 'invoice.js'
s = io.open(p, encoding='utf-8').read()
a = """    date: opts.date || todayISO(),"""
assert a in s
b = """    // تاريخ الفاتورة = تاريخ الأمر (مش تاريخ اللحظة): شغل نوفمبر ما يتسجلش في ديسمبر
    date: opts.date || order.date || todayISO(),"""
s = s.replace(a, b, 1)
io.open(p, 'w', encoding='utf-8').write(s)

# ---------- 2) app.js ----------
p = base + 'app.js'
s = io.open(p, encoding='utf-8').read()
def rep(a, b):
    global s
    assert a in s, a[:80]
    s = s.replace(a, b, 1)

# 2a) خانة تاريخ الفاتورة على شاشة الفاتورة
rep("""    <div class="paper${draft ? ' no-print' : ''}">
      <h2>${esc(state.settings.workshop.name || 'الورشة')}</h2>""",
    """    ${!draft && !voided && canEditDocDate() ? `<div class="field no-print" style="margin:0 0 8px"><label>${esc(t('inv.dateLabel'))}</label>${dmyField('invdate', inv.date || todayISO(), { target: '#invDate' })}<input type="hidden" id="invDate" value="${esc(inv.date || todayISO())}"></div>` : ''}
    <div class="paper${draft ? ' no-print' : ''}">
      <h2>${esc(state.settings.workshop.name || 'الورشة')}</h2>""")
rep("""  $('#printBtn').onclick = () => printInvoiceChoice();""",
    """  // تاريخ الفاتورة بيتعدّل من هنا — والتقارير بتتبع تاريخ المستند
  {
    const invDate = $('#invDate');
    if (invDate) invDate.onchange = async () => {
      const v = String(invDate.value || '').slice(0, 10);
      if (!/^\\d{4}-\\d{2}-\\d{2}$/.test(v)) return;
      if (v > todayISO()) { toast(t('doc.noFutureDate')); invDate.value = inv.date || todayISO(); return; }
      const fresh = (state.invoices || []).find((x) => x.id === inv.id);
      if (!fresh) return;
      await db.put('invoices', { ...fresh, date: v });
      state.invoices = state.invoices.map((x) => (x.id === fresh.id ? { ...x, date: v } : x));
      markFieldSaved(invDate);
      toast(t('inv.dateSaved', { d: arDate(v) }));
      viewInvoice(inv.id);
    };
  }
  $('#printBtn').onclick = () => printInvoiceChoice();""")

# 2b) خانة تاريخ الدفعة في شيت التحصيل
rep("""      <div class="field"><label>المبلغ</label><input id="payAmount" type="text" inputmode="decimal" value="${esc(inv.remaining || '')}"></div>""",
    """      <div class="field"><label>${esc(t('pay.amount'))}</label><input id="payAmount" type="text" inputmode="decimal" value="${esc(inv.remaining || '')}"></div>
      <div class="field"><label>${esc(t('pay.dateLabel'))}</label>${dmyField('paydate', todayISO(), { target: '#payDate' })}<input type="hidden" id="payDate" value="${esc(todayISO())}"></div>""")
rep("""      const next = await saveCollection({
        amount, method, invoice: inv,""",
    """      const payDate = String((sheet.querySelector('#payDate') || {}).value || '').slice(0, 10);
      if (payDate && payDate > todayISO()) { toast(t('doc.noFutureDate')); return; }
      const next = await saveCollection({
        date: /^\\d{4}-\\d{2}-\\d{2}$/.test(payDate) ? payDate : todayISO(),
        amount, method, invoice: inv,""")
rep("""async function saveCollection({ amount, method, invoice, note, chequeNo, chequeDueDate }) {
  const rec = collectionRecord({""",
    """async function saveCollection({ date, amount, method, invoice, note, chequeNo, chequeDueDate }) {
  const rec = collectionRecord({
    date,""")

# 2c) سماحية القص: رفض بدل تحويل صامت
rep("""    if (trimIn != null && trimIn > 5) toast('سماحية القص لكل طرف من ٠ لـ ٥ مم');""",
    """    if (trimIn != null && trimIn > 5) { toast(t('set.trimMax')); return false; }""")

# 2d) الفاتورة الملغاة: شارة واحدة، من غير «عليها باقي»
rep("""      <div style="margin-top:8px">${voided ? `<span class="badge" style="background:#b03030;color:#fff">${esc(t('inv.voidedShort'))}</span> ` : ''}<span class="badge ${inv.status === 'paid' ? '' : 'warn'}">${esc(t('status.' + inv.status) || STATUS_LABEL[inv.status] || '')}</span></div>""",
    """      <div style="margin-top:8px">${voided
        ? `<span class="badge" style="background:#b03030;color:#fff">${esc(t('inv.voidedShort'))}</span>`
        : `<span class="badge ${inv.status === 'paid' ? '' : 'warn'}">${esc(t('status.' + inv.status) || STATUS_LABEL[inv.status] || '')}</span>`}</div>""")
io.open(p, 'w', encoding='utf-8').write(s)

# ---------- 3) القاموس ----------
p = base + 'i18n.js'
s = io.open(p, encoding='utf-8').read()
ar = """    'inv.dateLabel': 'تاريخ الفاتورة',
    'inv.dateSaved': 'تاريخ الفاتورة بقى {d}',
    'pay.dateLabel': 'تاريخ الدفعة',
    'pay.amount': 'المبلغ',
    'doc.noFutureDate': 'مفيش تاريخ في المستقبل',
    'set.trimMax': 'سماحية القص لكل طرف من ٠ لـ ٥ مم — القيمة اتغيرت',
    'set.curLocked': 'مش هينفع تغيّر العملة لأن عندك {list}. التغيير متاح لو مسحت أو صدّرت السجلات دي الأول.',
"""
en = """    'inv.dateLabel': 'Invoice date',
    'inv.dateSaved': 'The invoice date is now {d}',
    'pay.dateLabel': 'Payment date',
    'pay.amount': 'Amount',
    'doc.noFutureDate': 'No future dates',
    'set.trimMax': 'The cut allowance per edge is 0 to 5 mm — the value was not changed',
    'set.curLocked': 'The currency cannot change because you have {list}. It can change once those records are deleted or exported.',
"""
a = "    'settings.saved': 'الإعدادات اتحفظت',"
assert a in s
s = s.replace(a, a + "\n" + ar.rstrip('\n'), 1)
a = "    'settings.saved': 'Settings saved',"
assert a in s
s = s.replace(a, a + "\n" + en.rstrip('\n'), 1)
io.open(p, 'w', encoding='utf-8').write(s)
print('ok')
