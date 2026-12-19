import io
p = '/workspace/Warsha/app.js'
s = io.open(p, encoding='utf-8').read()
a = """    if (tot.id === 'addUnit') { draft.units.push(defaultUnit(MS())); renderUnits(); refresh(); }"""
assert a in s
b = """    if (tot.id === 'addUnit') {
      // سجل قديم ممكن يوصل هنا من غير units — الزر كان بيضغط ومايحصلش حاجة
      if (!Array.isArray(draft.units)) draft.units = [];
      try {
        draft.units.push(defaultUnit(MS()));
        renderUnits(); refresh();
      } catch (err) {
        console.error('addUnit', err);
        toast(t('ord.addUnitFailed'));
      }
    }"""
s = s.replace(a, b, 1)

a2 = """      <div class="sub">${i.voided ? `<b style="color:#b03030">${esc(t('inv.voidedShort'))}</b> · ` : ''}${esc(arDate(i.date))} · ${esc((i.customer || {}).name || '')} · ${esc(t('status.' + i.status, null) || STATUS_LABEL[i.status] || '')}${i.remaining ? ' · ' + egpIn(i, i.remaining) : ''}</div></div>"""
assert a2 in s
b2 = """      <div class="sub">${i.voided ? `<b style="color:#b03030">${esc(t('inv.voidedShort'))}</b> · ` : ''}${esc(arDate(i.date))} · ${esc((i.customer || {}).name || '')}${i.voided ? '' : ' · ' + esc(t('status.' + i.status, null) || STATUS_LABEL[i.status] || '') + (i.remaining ? ' · ' + egpIn(i, i.remaining) : '')}</div></div>"""
s = s.replace(a2, b2, 1)
io.open(p, 'w', encoding='utf-8').write(s)

p = '/workspace/Warsha/i18n.js'
s = io.open(p, encoding='utf-8').read()
a = "    'settings.saved': 'الإعدادات اتحفظت',"
s = s.replace(a, a + "\n    'ord.addUnitFailed': 'الوحدة ما اتضافتش — جرّب تاني',", 1)
a = "    'settings.saved': 'Settings saved',"
s = s.replace(a, a + "\n    'ord.addUnitFailed': 'The unit was not added — try again',", 1)
io.open(p, 'w', encoding='utf-8').write(s)
print('ok')
