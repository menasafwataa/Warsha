import io
base = '/workspace/Warsha/'
p = base + 'app.js'
s = io.open(p, encoding='utf-8').read()
def rep(a, b):
    global s
    assert a in s, a[:80]
    s = s.replace(a, b, 1)

# canEditDocDate next to moneyVisible
rep("""function fieldsDirty(){""",
    """/** مين يقدر يعدّل تاريخ مستند: صاحب الورشة والمحاسب. */
function canEditDocDate() {
  return session.role === 'owner' || session.role === 'acc';
}

function fieldsDirty(){""")

# currency: locked once there is money on the books
rep("""      if (newCur !== oldCur) {""",
    """      if (newCur !== oldCur) {
        // العملة بتتغيّر بس طول ما مفيش أي سجل مالي — بعد كده الأرقام القديمة بالعملة القديمة
        // والجديدة بالجديدة، والتغيير بيخلطهم. الرسالة بتقول السبب مش «مش متاح».
        const blockers = [];
        const invN = (state.invoices || []).filter((i) => i && i.voided !== true).length;
        const payN = (state.payments || []).filter((p) => p && !p.deleted).length;
        const ordN = (state.orders || []).filter((o) => Number(o.total) > 0).length;
        if (invN) blockers.push(t('set.blockInvoices', { n: arDigits(invN) }));
        if (payN) blockers.push(t('set.blockPayments', { n: arDigits(payN) }));
        if (ordN) blockers.push(t('set.blockOrders', { n: arDigits(ordN) }));
        if (blockers.length) {
          toast(t('set.curLocked', { list: blockers.join(' · ') }));
          if (curSel) curSel.value = oldCur;
          keepOldCurrency = true;
          s.currency = oldCur;
          setMoneyCurrency(workshopCurrency(oldCur));
        }
      }
      if (newCur !== oldCur && !keepOldCurrency) {""")
io.open(p, 'w', encoding='utf-8').write(s)

p = base + 'i18n.js'
s = io.open(p, encoding='utf-8').read()
ar = """    'set.blockInvoices': '{n} فاتورة',
    'set.blockPayments': '{n} دفعة',
    'set.blockOrders': '{n} أمر شغل بفلوس',
"""
en = """    'set.blockInvoices': '{n} invoices',
    'set.blockPayments': '{n} payments',
    'set.blockOrders': '{n} priced work orders',
"""
a = "    'settings.saved': 'الإعدادات اتحفظت',"
assert a in s
s = s.replace(a, a + "\n" + ar.rstrip('\n'), 1)
a = "    'settings.saved': 'Settings saved',"
assert a in s
s = s.replace(a, a + "\n" + en.rstrip('\n'), 1)
io.open(p, 'w', encoding='utf-8').write(s)
print('ok')
