import io
base = '/workspace/Warsha/'

# ---------- ui-map: allow labels that wrap an input, and add checklist chips ----------
p = base + 'ui-map.js'
s = io.open(p, encoding='utf-8').read()
a = """    // عنصر فيه أطفال = مركّب، مش نص واجهة بسيط
    if (el.children && el.children.length) continue;"""
assert a in s
b = """    // عنصر فيه أطفال = مركّب، مش نص واجهة بسيط — إلا اللي بيلف خانة إدخال
    // (label فيها input) أو زرار، فالنص بتاعه لسه نص واجهة.
    if (el.children && el.children.length) {
      const onlyInputs = [...el.children].every((c) => /^(INPUT|SELECT|TEXTAREA|BR|SVG)$/.test(c.tagName));
      if (!onlyInputs) continue;
    }"""
s = s.replace(a, b, 1)
s = s.rstrip() + """

// بنود «الناقص» وأزرارها — نفس النص بيطلع في شريط الأمر وعلى ورقة الفاتورة.
Object.assign(UI_MAP, {
  'مفيش وحدة': 'No unit yet', 'القطاع مش متسجل': 'Profile not recorded',
  'مقاس الوحدة': 'Unit size', 'مقاس الوحدة ناقص': 'Unit size missing',
  'سعر المتر مش متسجل': 'Price per m² not recorded', 'العميل': 'Customer',
  'مش هينفع تطبع أو تشارك قبل ما تخلّص الناقص ده': 'Finish the missing items before you print or share',
  'ناقص حاجة واحدة': 'One thing missing', 'مفيش صورة': 'No photo',
  'استرجاع من ملف': 'Restore from a file', 'العربي': 'Arabic'
});
"""
io.open(p, 'w', encoding='utf-8').write(s)

# ---------- app.js ----------
p = base + 'app.js'
s = io.open(p, encoding='utf-8').read()
def rep(a, b):
    global s
    assert a in s, a[:80]
    s = s.replace(a, b, 1)

# invoice header + need box
rep("""  setHeader(draft ? 'مراجعة فاتورة' : `فاتورة ${inv.number}`, order ? `#/order/${order.id}` : '#/orders');""",
    """  setHeader(draft ? t('inv.review') : t('inv.header', { n: arDigits(inv.number) }), order ? `#/order/${order.id}` : '#/orders');""")
rep("""  box.innerHTML = `<div class="need-head">مش هينفع تطبع أو تشارك قبل ما تخلّص الناقص ده</div>""",
    """  box.innerHTML = `<div class="need-head">${esc(t('need.head'))}</div>""")

# work type rows: measurement method + waste through the dictionary
rep("""      <div class="sub">${esc(CALC_LABEL[d.calc || 'pieces'] || d.calc || '')}${d.material ? ' · ' + esc(d.material) : ''}${d.wastePct ? ' · هالك ' + d.wastePct + '٪' : ''}""",
    """      <div class="sub">${esc(t('calc.t.' + (d.calc || 'pieces'))) }${d.material ? ' · ' + esc(d.material) : ''}${d.wastePct ? ' · ' + esc(t('calc.wasteShort', { n: arDigits(d.wastePct) })) : ''}""")

# shop hub: the last composed subtitles
rep("""      <div class="sub">${(state.deliveries || []).length} توريد · ${(state.offcuts || []).filter((o) => !o.usedBy).length} باقة قص · أمر شراء</div></div></a>""",
    """      <div class="sub">${esc(t('hub.supplies', { n: arDigits((state.deliveries || []).length), offcuts: arDigits((state.offcuts || []).filter((o) => !o.usedBy).length) }))}</div></div></a>""")
rep("""      <div class="sub">${(state.suppliers || []).length} مورد · أرصدة وكشوف</div></div></a>""",
    """      <div class="sub">${esc(t('hub.suppliers', { n: arDigits((state.suppliers || []).length) }))}</div></div></a>""")
rep("""      <div class="sub">${catalogOf(state.settings).length} صنف · كود وصورة وسعر ومخزون</div></div></a>""",
    """      <div class="sub">${esc(t('hub.catalog', { n: arDigits(catalogOf(state.settings).length) }))}</div></div></a>""")
rep("""      <div class="sub">${(state.gallery || []).length} صورة · شغلك اللي بتوريه للعميل الجديد</div></div></a>""",
    """      <div class="sub">${esc(t('hub.gallery', { n: arDigits((state.gallery || []).length) }))}</div></div></a>""")
io.open(p, 'w', encoding='utf-8').write(s)

# ---------- i18n ----------
p = base + 'i18n.js'
s = io.open(p, encoding='utf-8').read()
ar = """    'inv.header': 'فاتورة {n}',
    'inv.review': 'مراجعة فاتورة',
    'need.head': 'مش هينفع تطبع أو تشارك قبل ما تخلّص الناقص ده',
    'calc.wasteShort': 'هالك {n}٪',
    'hub.supplies': '{n} توريد · {offcuts} باقة قص · أمر شراء',
    'hub.suppliers': '{n} مورد · أرصدة وكشوف',
    'hub.catalog': '{n} صنف · كود وصورة وسعر ومخزون',
    'hub.gallery': '{n} صورة · شغلك اللي بتوريه للعميل الجديد',
"""
en = """    'inv.header': 'Invoice {n}',
    'inv.review': 'Review invoice',
    'need.head': 'Finish the missing items before you print or share',
    'calc.wasteShort': 'waste {n}%',
    'hub.supplies': '{n} supplies · {offcuts} offcuts · purchase order',
    'hub.suppliers': '{n} suppliers · balances and statements',
    'hub.catalog': '{n} items · code, photo, price and stock',
    'hub.gallery': '{n} photos · your work to show a new customer',
"""
a = "    'settings.saved': 'الإعدادات اتحفظت',"
assert a in s
s = s.replace(a, a + "\n" + ar.rstrip('\n'), 1)
a = "    'settings.saved': 'Settings saved',"
assert a in s
s = s.replace(a, a + "\n" + en.rstrip('\n'), 1)
io.open(p, 'w', encoding='utf-8').write(s)
print('ok')
