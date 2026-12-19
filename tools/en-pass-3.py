import io, re
base = '/workspace/Warsha/'
p = base + 'app.js'
s = io.open(p, encoding='utf-8').read()

pairs = [
 ("${state.workers.length} صنايعي${moneyVisible() ? ` · ليهم ${egp(wsum.totalBalance)}` : ''}",
  "${esc(t('hub.workers', { n: arDigits(state.workers.length) }))}${moneyVisible() ? ` · ${esc(t('hub.owed', { amount: egp(wsum.totalBalance) }))}` : ''}"),
 ("${todayRec ? `متسجل النهاردة: ${todayRec}` : 'لسه مفيش تسجيل النهاردة'}",
  "${todayRec ? esc(t('hub.todayRecorded', { n: todayRec })) : esc(t('hub.todayNone'))}"),
 ("${(state.maintenance || []).filter((m) => m.status !== 'done').length} طلب مفتوح",
  "${esc(t('hub.openRequests', { n: arDigits((state.maintenance || []).filter((m) => m.status !== 'done').length) }))}"),
 ("${moneyVisible() ? `مصاريف ${monthLabel(month)}: ${egp(rep.total)}` : 'المصاريف والتقارير'}",
  "${moneyVisible() ? esc(t('hub.expenses', { month: monthLabel(month), amount: egp(rep.total) })) : esc(t('hub.expensesReports'))}"),
 ("${(state.purchases || []).length} فاتورة · بتدخل المخزون وبتتحسب على المورد",
  "${esc(t('hub.purchases', { n: arDigits((state.purchases || []).length) }))}"),
 ("${(repsOf(state.settings) || []).length} مندوب · عمولة على المحصّل",
  "${esc(t('hub.reps', { n: arDigits((repsOf(state.settings) || []).length) }))}"),
 ("${(state.remakes || []).length} مستند · قطعة تالفة بتتعاد وتتحسب على أمرها",
  "${esc(t('hub.remakes', { n: arDigits((state.remakes || []).length) }))}"),
 ("${(state.paintings || []).filter((b) => !(b.done)).length} دفعة · مرسل ورجوع وتكلفة",
  "${esc(t('hub.paintBatches', { n: arDigits((state.paintings || []).filter((b) => !(b.done)).length) }))}"),
 ("${(state.purchaseRequests || []).length} طلبية · استلام الوارد بيدخل المخزون",
  "${esc(t('hub.requests', { n: arDigits((state.purchaseRequests || []).length) }))}"),
]
for a, b in pairs:
    assert a in s, a[:60]
    s = s.replace(a, b, 1)
io.open(p, 'w', encoding='utf-8').write(s)

p = base + 'i18n.js'
s = io.open(p, encoding='utf-8').read()
ar = """    'hub.workers': '{n} صنايعي',
    'hub.owed': 'ليهم {amount}',
    'hub.todayRecorded': 'متسجل النهاردة: {n}',
    'hub.todayNone': 'لسه مفيش تسجيل النهاردة',
    'hub.openRequests': '{n} طلب مفتوح',
    'hub.expenses': 'مصاريف {month}: {amount}',
    'hub.expensesReports': 'المصاريف والتقارير',
    'hub.purchases': '{n} فاتورة · بتدخل المخزون وبتتحسب على المورد',
    'hub.reps': '{n} مندوب · عمولة على المحصّل',
    'hub.remakes': '{n} مستند · قطعة تالفة بتتعاد وتتحسب على أمرها',
    'hub.paintBatches': '{n} دفعة · مرسل ورجوع وتكلفة',
    'hub.requests': '{n} طلبية · استلام الوارد بيدخل المخزون',
"""
en = """    'hub.workers': '{n} craftsmen',
    'hub.owed': 'owed {amount}',
    'hub.todayRecorded': 'recorded today: {n}',
    'hub.todayNone': 'nothing recorded today yet',
    'hub.openRequests': '{n} open requests',
    'hub.expenses': 'expenses {month}: {amount}',
    'hub.expensesReports': 'Expenses and reports',
    'hub.purchases': '{n} invoices · they enter stock and count against the supplier',
    'hub.reps': '{n} reps · commission on what they collect',
    'hub.remakes': '{n} records · a damaged piece is redone and charged to its order',
    'hub.paintBatches': '{n} batches · sent, returned, cost',
    'hub.requests': '{n} requests · receiving goods enters stock',
"""
a = "    'settings.saved': 'الإعدادات اتحفظت',"
assert a in s
s = s.replace(a, a + "\n" + ar.rstrip('\n'), 1)
a = "    'settings.saved': 'Settings saved',"
assert a in s
s = s.replace(a, a + "\n" + en.rstrip('\n'), 1)
io.open(p, 'w', encoding='utf-8').write(s)
print('ok')
