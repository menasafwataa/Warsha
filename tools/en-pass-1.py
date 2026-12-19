import io
base = '/workspace/Warsha/'
p = base + 'app.js'
s = io.open(p, encoding='utf-8').read()

def rep(a, b, n=1):
    global s
    assert a in s, a[:90]
    s = s.replace(a, b, n)

# ---- 1) الملغاة وشارة الحالة على شاشة الفاتورة ----
rep("""      <div style="margin-top:8px">${voided ? '<span class="badge" style="background:#b03030;color:#fff">ملغاة</span> ' : ''}<span class="badge ${inv.status === 'paid' ? '' : 'warn'}">${STATUS_LABEL[inv.status]}</span></div>""",
    """      <div style="margin-top:8px">${voided ? `<span class="badge" style="background:#b03030;color:#fff">${esc(t('inv.voidedShort'))}</span> ` : ''}<span class="badge ${inv.status === 'paid' ? '' : 'warn'}">${esc(t('status.' + inv.status) || STATUS_LABEL[inv.status] || '')}</span></div>""")

# ---- 2) الملغاة في قايمة الفواتير ----
rep("""      <div class="sub">${i.voided ? '<b style="color:#b03030">ملغاة</b> · ' : ''}""",
    """      <div class="sub">${i.voided ? `<b style="color:#b03030">${esc(t('inv.voidedShort'))}</b> · ` : ''}""")

# ---- 3) زرار تسجيل الدفعة ----
rep("""      <button class="btn" id="payBtn"${voided ? ' style="display:none"' : ''}>تسجيل دفعة</button>""",
    """      <button class="btn" id="payBtn"${voided ? ' style="display:none"' : ''}>${esc(t('inv.payBtn'))}</button>""")

# ---- 4) زرار الرجوع في تأكيد الإلغاء ----
rep("""    const ok = await confirmSheet(t('inv.voidConfirm', { n: arDigits(inv.number) }), { okText: t('inv.voidBtn'), cancelText: 'رجوع' });""",
    """    const ok = await confirmSheet(t('inv.voidConfirm', { n: arDigits(inv.number) }), { okText: t('inv.voidBtn'), cancelText: t('common.back') });""")

# ---- 5) شارة الحالة في أمر الشغل (فاتورة رقم … — الحالة) ----
rep("""      ? `<a class="btn primary block" href="#/invoice/${esc(inv.id)}">فاتورة رقم ${inv.number} — ${STATUS_LABEL[inv.status]}</a>`""",
    """      ? `<a class="btn primary block" href="#/invoice/${esc(inv.id)}">${esc(t('inv.no', { n: arDigits(inv.number) }))} — ${esc(t('status.' + inv.status) || STATUS_LABEL[inv.status] || '')}</a>`""")

# ---- 6) عدّاد الصور ----
rep("""      if (cnt) cnt.textContent = list.length ? `${list.length} صورة` : 'مفيش صورة';""",
    """      if (cnt) cnt.textContent = list.length ? t('photo.count', { n: arDigits(list.length) }) : t('photo.none');""")

# ---- 7) ورقة التعليمات: كل الشاشة بتقرا من القاموس ----
rep("""  setHeader(`ورقة تعليمات — ${STAGE_NAMES[key]}`, `#/order/${orderId}`);""",
    """  setHeader(t('guide.header', { stage: STAGE_NAMES[key] }), `#/order/${orderId}`);""")
rep("""    meta: [
      { label: 'الأمر', value: guide.orderLabel },
      { label: 'العميل', value: guide.customer },
      { label: 'المرحلة', value: guide.stageName },
      { label: 'التاريخ', value: todayISO() }
    ],
    head: ['المرحلة', 'النوع', 'البند', 'تم', 'ملاحظة'],
    rows: guideRows(guide),
    note: `عدد الوحدات: ${guide.units.length}. الصنايعي بيوقّع بعد ما يخلص التأكيدات: ______________  ·  المسؤول: ______________`""",
    """    meta: [
      { label: t('guide.order'), value: guide.orderLabel },
      { label: t('common.customer'), value: guide.customer },
      { label: t('guide.stage'), value: guide.stageName },
      { label: t('common.date'), value: todayISO() }
    ],
    head: [t('guide.stage'), t('guide.type'), t('guide.item'), t('guide.done'), t('guide.noteCol')],
    rows: guideRows(guide),
    note: t('guide.note', { n: arDigits(guide.units.length) })""")
rep("""      <h2>المرحلة</h2>
      <div class="row">
        ${STAGE_KEYS.map((k) => `<a class="btn" href="#/order/${esc(orderId)}/guide/${k}" style="flex:1;${k === key ? 'font-weight:700' : ''}"><span style="font-size:18px;font-weight:700;letter-spacing:0.4px">${esc(STAGE_NAMES[k])}</span></a>`).join('')}
      </div>
      <p class="muted" style="font-size:12px;margin-top:8px">الخطوات والقايمة قابلة للتعديل من إعدادات الورشة، والأرقام بتيجي من الأمر نفسه.</p>""",
    """      <h2>${esc(t('guide.stage'))}</h2>
      <div class="row">
        ${STAGE_KEYS.map((k) => `<a class="btn" href="#/order/${esc(orderId)}/guide/${k}" style="flex:1;${k === key ? 'font-weight:700' : ''}"><span style="font-size:18px;font-weight:700;letter-spacing:0.4px">${esc(STAGE_NAMES[k])}</span></a>`).join('')}
      </div>
      <p class="muted" style="font-size:12px;margin-top:8px">${esc(t('guide.hint'))}</p>""")
rep("""      <h2>الوحدات في الورقة</h2>
      ${guide.units.map((u) => `<div class="sum"><span>وحدة ${esc(u.no)}${u.systemName ? ' · ' + esc(u.systemName) : ''}${u.color ? ' · ' + esc(u.color) : ''}</span><span>${esc(u.size)}${u.leaves ? ' · ' + esc(u.leaves) + ' درفة' : ''}</span></div>`).join('')}""",
    """      <h2>${esc(t('guide.unitsTitle'))}</h2>
      ${guide.units.map((u) => `<div class="sum"><span>${esc(t('guide.unit', { n: u.no }))}${u.systemName ? ' · ' + esc(u.systemName) : ''}${u.color ? ' · ' + esc(u.color) : ''}</span><span>${esc(u.size)}${u.leaves ? ' · ' + esc(u.leaves) + ' ' + esc(t('guide.leaves')) : ''}</span></div>`).join('')}""")
rep("""      <h2>معاينة الورقة</h2>""",
    """      <h2>${esc(t('guide.preview'))}</h2>""")
rep("""    <button class="btn primary block" id="doPrintGuide">اطبع الورقة</button>""",
    """    <button class="btn primary block" id="doPrintGuide">${esc(t('guide.print'))}</button>""")

io.open(p, 'w', encoding='utf-8').write(s)

# ---- القاموس ----
p = base + 'i18n.js'
s = io.open(p, encoding='utf-8').read()
ar_add = """    'inv.voidedShort': 'ملغاة',
    'status.unpaid': 'عليها باقي',
    'status.empty': 'فاتورة بدون بنود',
    'inv.payBtn': 'تسجيل دفعة',
    'photo.none': 'مفيش صورة',
    'photo.count': '{n} صورة',
    'guide.header': 'ورقة تعليمات — {stage}',
    'guide.order': 'الأمر',
    'guide.stage': 'المرحلة',
    'guide.type': 'النوع',
    'guide.item': 'البند',
    'guide.done': 'تم',
    'guide.noteCol': 'ملاحظة',
    'guide.note': 'عدد الوحدات: {n}. الصنايعي بيوقّع بعد ما يخلص التأكيدات: ______________  ·  المسؤول: ______________',
    'guide.hint': 'الخطوات والقايمة قابلة للتعديل من إعدادات الورشة، والأرقام بتيجي من الأمر نفسه.',
    'guide.unitsTitle': 'الوحدات في الورقة',
    'guide.unit': 'وحدة {n}',
    'guide.leaves': 'درفة',
    'guide.preview': 'معاينة الورقة',
    'guide.print': 'اطبع الورقة',
"""
en_add = """    'inv.voidedShort': 'Voided',
    'status.unpaid': 'Balance due',
    'status.empty': 'Invoice with no items',
    'inv.payBtn': 'Record a payment',
    'photo.none': 'No photo',
    'photo.count': '{n} photos',
    'guide.header': 'Instruction sheet — {stage}',
    'guide.order': 'Order',
    'guide.stage': 'Stage',
    'guide.type': 'Type',
    'guide.item': 'Item',
    'guide.done': 'Done',
    'guide.noteCol': 'Note',
    'guide.note': 'Units: {n}. The craftsman signs after the checks: ______________  ·  Supervisor: ______________',
    'guide.hint': 'The steps and the list can be edited in the workshop settings; the numbers come from the order itself.',
    'guide.unitsTitle': 'Units on the sheet',
    'guide.unit': 'Unit {n}',
    'guide.leaves': 'leaves',
    'guide.preview': 'Sheet preview',
    'guide.print': 'Print the sheet',
"""
a = "    'settings.saved': 'الإعدادات اتحفظت',"
assert a in s
s = s.replace(a, a + "\n" + ar_add.rstrip('\n'), 1)
a = "    'settings.saved': 'Settings saved',"
assert a in s
s = s.replace(a, a + "\n" + en_add.rstrip('\n'), 1)
io.open(p, 'w', encoding='utf-8').write(s)
print('ok')
