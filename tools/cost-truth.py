import io
base = '/workspace/Warsha/'

# ---------- 1) القطاع المرجعي مش تكلفة ورشة ----------
p = base + 'cost.js'
s = io.open(p, encoding='utf-8').read()
a = """    const pc = profileCost(ps, n.role, chargeMeters);
    for (const m of pc.missing) missCost(`${ps.name}: ${m}`);"""
assert a in s
b = """    const pc = profileCost(ps, n.role, chargeMeters);
    for (const m of pc.missing) missCost(`${ps.name}: ${m}`);
    // القطاع المرجعي (مثال منشور) أسعاره من الكتالوج مش من شراء الورشة — تكلفته
    // بتطلع أضعاف الحقيقي والربح بالسالب على شغل مكسبه واضح. التكلفة تبقى «مش معروفة».
    if (ps && (ps.source === 'published' || ps.referenceOnly)) {
      missCost(`${ps.name}: قطاع مرجعي — سجّل قطاع ورشتك وسعره`);
    }"""
s = s.replace(a, b, 1)
io.open(p, 'w', encoding='utf-8').write(s)

# ---------- 2) التقارير: التكلفة من الأوامر اللي تكلفتها معروفة بس ----------
p = base + 'reports.js'
s = io.open(p, encoding='utf-8').read()
a = """  const cost = r2(costOrders.reduce((a, o) => a + (Number(o.costTotal) || 0), 0));"""
assert a in s
b = """  // التكلفة بتتجمع من الأوامر اللي تكلفتها معروفة بس. أمر تكلفته «مش معروفة»
  // (أسعار ناقصة أو قطاع مرجعي) ما يتحمّلش برقم مخترع على الشهر — بيتعدّ في missingCost.
  const costKnownOrder = (o) => o && o.costKnown !== false && Number(o.costTotal) > 0;
  const cost = r2(costOrders.filter(costKnownOrder).reduce((a, o) => a + (Number(o.costTotal) || 0), 0));
  const costUnknown = costOrders.filter((o) => !costKnownOrder(o)).length;"""
s = s.replace(a, b, 1)
a = """    missingCost: ords.filter((o) => !(Number(o.costTotal) > 0)).length"""
assert a in s
b = """    missingCost: costUnknown,
    costOrdersCount: costOrders.length"""
s = s.replace(a, b, 1)
io.open(p, 'w', encoding='utf-8').write(s)

# ---------- 3) سماحية القص: صياغة ----------
p = base + 'i18n.js'
s = io.open(p, encoding='utf-8').read()
s = s.replace("'set.trimMax': 'سماحية القص لكل طرف من ٠ لـ ٥ مم — القيمة اتغيرت',",
              "'set.trimMax': 'سماحية القص لكل طرف من ٠ لـ ٥ مم — اكتب قيمة أصغر',", 1)
s = s.replace("'set.trimMax': 'The cut allowance per edge is 0 to 5 mm — the value was not changed',",
              "'set.trimMax': 'The cut allowance per edge is 0 to 5 mm — enter a smaller value',", 1)
io.open(p, 'w', encoding='utf-8').write(s)
print('ok')
