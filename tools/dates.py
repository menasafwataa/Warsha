import io
p = '/workspace/Warsha/app.js'
s = io.open(p, encoding='utf-8').read()
pairs = [
 ("stageNameOf(h.stage) + ' ' + String(h.at || '').slice(0, 10)", "stageNameOf(h.stage) + ' ' + arDate(String(h.at || ''))"),
 ("{ label: t('d3.date'), value: new Date().toISOString().slice(0, 10) },", "{ label: t('d3.date'), value: arDate(new Date().toISOString()) },"),
 ("{ label: t('store.date'), value: String(order.date || '').slice(0, 10) }", "{ label: t('store.date'), value: arDate(order.date) }"),
 ("""<div class="sub">${esc(String(o.date || '').slice(0, 10))}${o.customer ? ' · ' + esc(o.customer) : ''}</div></div>""",
  """<div class="sub">${esc(arDate(o.date))}${o.customer ? ' · ' + esc(o.customer) : ''}</div></div>"""),
 ("${esc(String(e.at).slice(0, 10))} — ${esc(e.created)}", "${esc(arDate(e.at))} — ${esc(e.created)}"),
 ("""<div class="sum"><span>${esc(String(p.date).slice(0, 10))} · ${esc(p.method || '')}</span>""",
  """<div class="sum"><span>${esc(arDate(p.date))} · ${esc(p.method || '')}</span>"""),
 ("' · متابعة ' + esc(String(l.followUpAt).slice(0, 10))", "' · متابعة ' + esc(arDate(l.followUpAt))"),
]
for a, b in pairs:
    assert a in s, a[:60]
    s = s.replace(a, b, 1)
io.open(p, 'w', encoding='utf-8').write(s)
print('ok')
