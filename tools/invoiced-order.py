import io
base = '/workspace/Warsha/'
p = base + 'app.js'
s = io.open(p, encoding='utf-8').read()
def rep(a, b):
    global s
    assert a in s, a[:80]
    s = s.replace(a, b, 1)

# ---------- 1) شاشة الأمر: تعديل أمر عليه فاتورة سارية ما يفرّقش الرقمين في السكوت ----------
rep("""  if (c.error || !c.lines.length) {""",
    """  // أمر اتحوّل لفاتورة سارية: تعديله بيخلّي الأمر والفاتورة أرقام مختلفة،
  // والفلوس بتتحصّل على الفاتورة. ممنوع حفظ صامت بيفرّق الرقمين.
  {
    const orderId = known ? known.id : draft.id;
    const liveInv = (state.invoices || []).find((i) => i.orderId === orderId && i.voided !== true);
    if (liveInv) {
      const invTotal = Number(liveInv.total) || 0;
      const newTotal = Number(c.sale != null ? c.sale : c.total) || 0;
      if (Math.abs(newTotal - invTotal) > 0.01) {
        blockSave(saveAnchor, t('ord.invoicedChange', {
          n: arDigits(liveInv.number), a: egp(invTotal), b: egp(newTotal)
        }));
        return;
      }
    }
  }
  if (c.error || !c.lines.length) {""")

# ---------- 2) كارت على شاشة الأمر لما الأمر والفاتورة مختلفين (سجل قديم أو تعديل سابق) ----------
rep("""  const designLine = designNewer""",
    """  // الأمر والفاتورة مختلفين في الإجمالي: لازم يبان، مش يتساب في السكوت
  const invoiceMismatch = (() => {
    const live = (state.invoices || []).find((i) => i.orderId === o.id && i.voided !== true);
    if (!live) return '';
    const a = Number(o.total) || 0;
    const b = Number(live.total) || 0;
    if (Math.abs(a - b) < 0.01) return '';
    return `<div class="card" id="invMismatch" style="border-color:#b03030;background:#fdecec">
      <b style="color:#8a1c1c">${esc(t('ord.invMismatch', { n: arDigits(live.number), a: egp(a), b: egp(b) }))}</b>
      <div class="muted" style="font-size:12px;margin-top:4px">${esc(t('ord.invMismatchHint'))}</div>
      <a class="btn block" href="#/invoice/${esc(live.id)}" style="margin-top:8px;text-align:center">${esc(t('ord.openInvoice'))}</a>
    </div>`;
  })();
  const designLine = designNewer""")
rep("""  view().innerHTML = `
    ${quoteDaysWarn}""",
    """  view().innerHTML = `
    ${invoiceMismatch}
    ${quoteDaysWarn}""")

# ---------- 3) شاشة الخطأ ما تعلّقش التنقل ----------
rep("""  for (const [re, fn] of routes) {
    const m = path.match(re);
    if (m) {
      window.scrollTo(0, 0);
      const result = fn(m);""",
    """  for (const [re, fn] of routes) {
    const m = path.match(re);
    if (m) {
      window.scrollTo(0, 0);
      // خطأ في شاشة واحدة ما يقفلش البرنامج: بنعرض الرسالة وبنكمل، وأي تنقل بعده بيرسم عادي
      let result;
      try { result = fn(m); } catch (err) {
        console.error('route', path, err);
        showFatal(err);
        return null;
      }""")
io.open(p, 'w', encoding='utf-8').write(s)

# ---------- القاموس ----------
p = base + 'i18n.js'
s = io.open(p, encoding='utf-8').read()
ar = """    'ord.invoicedChange': 'الأمر ده اتحوّل لفاتورة {n} ({a}). التعديل ده بيخلي الأمر {b} — والأمر والفاتورة لازم يفضلوا نفس الرقم. عدّل الفاتورة الأول، أو الغيها واعمل واحدة جديدة.',
    'ord.invMismatch': 'الأمر {a} والفاتورة {n} {b} — الرقمين مختلفين',
    'ord.invMismatchHint': 'الفلوس بتتحصّل على الفاتورة. لازم الأمر والفاتورة يتطابقوا: عدّل الفاتورة أو الغيها واعمل واحدة جديدة من الأمر.',
    'ord.openInvoice': 'افتح الفاتورة',
"""
en = """    'ord.invoicedChange': 'This order was turned into invoice {n} ({a}). This change makes the order {b} — the order and its invoice must stay the same figure. Edit the invoice first, or void it and issue a new one.',
    'ord.invMismatch': 'The order is {a} and invoice {n} is {b} — the two figures differ',
    'ord.invMismatchHint': 'Money is collected on the invoice. The order and the invoice must match: edit the invoice, or void it and issue a new one from the order.',
    'ord.openInvoice': 'Open the invoice',
"""
a = "    'settings.saved': 'الإعدادات اتحفظت',"
assert a in s
s = s.replace(a, a + "\n" + ar.rstrip('\n'), 1)
a = "    'settings.saved': 'Settings saved',"
assert a in s
s = s.replace(a, a + "\n" + en.rstrip('\n'), 1)
io.open(p, 'w', encoding='utf-8').write(s)
print('ok')
