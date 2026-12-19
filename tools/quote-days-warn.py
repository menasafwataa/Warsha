import io
base = '/workspace/Warsha/'
p = base + 'app.js'
s = io.open(p, encoding='utf-8').read()
def rep(a, b):
    global s
    assert a in s, a[:80]
    s = s.replace(a, b, 1)

# تحذير: العرض المعتمد بمدة تنفيذ مختلفة عن الأمر الحالي
rep("""  const designLine = designNewer""",
    """  // العميل ماسك عرض معتمد بمدة تنفيذ، والأمر اتغيّر بعده — لازم يبان على الشاشة
  const quoteDaysWarn = (() => {
    let approvedQ = null;
    try { approvedQ = quoteStatus(versionsOf(o.id, state.quotes || [])).approved; } catch (e) { void e; }
    const qd = approvedQ && approvedQ.deliveryDays != null ? Number(approvedQ.deliveryDays) : null;
    const od = Number(o.deliveryDays) > 0 ? Number(o.deliveryDays) : null;
    if (qd == null || od == null || qd === od) return '';
    return `<div class="card" id="quoteDaysWarn" style="border-color:#e8c9a0;background:#fff9f0">
      <b>${esc(t('q.daysMismatch', { q: arDigits(qd), o: arDigits(od) }))}</b>
      <div class="muted" style="font-size:12px;margin-top:4px">${esc(t('q.daysMismatchHint'))}</div>
    </div>`;
  })();
  const designLine = designNewer""")
rep("""  view().innerHTML = `
    ${designLine}""",
    """  view().innerHTML = `
    ${quoteDaysWarn}
    ${designLine}""")
io.open(p, 'w', encoding='utf-8').write(s)

p = base + 'i18n.js'
s = io.open(p, encoding='utf-8').read()
ar = """    'q.daysMismatch': 'العرض المعتمد قال {q} يوم، والأمر دلوقتي {o} يوم',
    'q.daysMismatchHint': 'العميل ماسك ورقة بمدة مختلفة. رجّع مدة العرض أو اعمل عرض جديد قبل ما الورشة تشتغل على المدة الجديدة.',
"""
en = """    'q.daysMismatch': 'The approved quote said {q} days; the order now says {o}',
    'q.daysMismatchHint': 'The customer holds a sheet with a different delivery time. Put the quote’s days back, or issue a new quote before the workshop works to the new date.',
"""
a = "    'settings.saved': 'الإعدادات اتحفظت',"
assert a in s
s = s.replace(a, a + "\n" + ar.rstrip('\n'), 1)
a = "    'settings.saved': 'Settings saved',"
assert a in s
s = s.replace(a, a + "\n" + en.rstrip('\n'), 1)
io.open(p, 'w', encoding='utf-8').write(s)
print('ok')
