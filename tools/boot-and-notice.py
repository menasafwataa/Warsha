import io
base = '/workspace/Warsha/'
p = base + 'app.js'
s = io.open(p, encoding='utf-8').read()
def rep(a, b):
    global s
    assert a in s, a[:80]
    s = s.replace(a, b, 1)

# 1) الراوتر ما يعملش redirect قبل ما البيانات تتحمّل (#/settings كان بيروح #/orders)
rep("""  const path = location.hash.replace(/^#/, '') || '/orders';""",
    """  const path = location.hash.replace(/^#/, '') || '/orders';
  // أول تحميل: مفيش إعدادات ولا صلاحيات لسه، فأي مسار كان بيقع على «مفيش صلاحية»
  // وبيروح #/orders — يعني لينك الإعدادات ما كانش بيفتح بعد reload.
  if (!state.loaded) {
    const box = view();
    if (box && !box.textContent.trim()) box.innerHTML = '<div class="skel" aria-hidden="true"><div class="skel-card"><span class="skel-line w60"></span><span class="skel-line w90"></span></div></div>';
    return;
  }
  // اللغة المحفوظة هي اللي تتحكم: أي تحميل بيرجّع اختيار الورشة (كان بيفضل عربي بعد reload)
  try {
    const want = (state.settings && state.settings.lang) || 'ar';
    if (getLang() !== want) {
      setLang(want); setMoneyLang(want); applyDocumentLang(want);
      try { applyNavLabels(); } catch (e) { void e; }
    }
  } catch (e) { void e; }""")

# 2) رسالة العملة تفضل على الشاشة: ما ننتقلش لشاشة تانية بعد ما نقول السبب
rep("""    if(!leave){permitLeaving();location.hash='#/orders';}
    return true;""",
    """    // لو العملة ما اتغيّرتش: نفضل على الإعدادات عشان الرسالة تتقرا (كانت بتختفي مع الانتقال)
    if(!leave && !keepOldCurrency){permitLeaving();location.hash='#/orders';}
    return true;""")
io.open(p, 'w', encoding='utf-8').write(s)
print('ok')
