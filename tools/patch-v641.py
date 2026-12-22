import re
p = '/workspace/Warsha/app.js'
s = open(p, encoding='utf-8').read()
subs = [
("""  const title = document.getElementById('title');
  if (title && !title.dataset.keep) title.textContent = t('nav.home');
}""",
"""  const title = document.getElementById('title');
  if (title && !title.dataset.keep) title.textContent = t('nav.home');
  // زرار المساعد وحالة الشبكة نصوصهم بتتحط من الكود، فلو اللغة اتغيرت من غير reload
  // كانوا بيفضلوا بلغة قديمة (اتشافوا عربي في وضع إنجليزي).
  const ga = document.getElementById('globalAsst');
  if (ga) ga.textContent = t('asst.label');
  const netLabel = document.getElementById('netLabel');
  if (netLabel && netLabel.textContent) netLabel.textContent = t('net.offline');
}"""),
("""<div class="sum"><span>إجمالي الشغل</span><span>${egp(o.itemsTotal)}</span></div>""",
 """<div class="sum"><span>${t('ord.itemsTotal')}</span><span>${egp(o.itemsTotal)}</span></div>"""),
("""<div class="sum"><span>إجمالي الشغل</span><span>${egp(inv.itemsTotal)}</span></div>""",
 """<div class="sum"><span>${t('ord.itemsTotal')}</span><span>${egp(inv.itemsTotal)}</span></div>"""),
("""<div class="field" style="margin-top:10px"><label>استيراد ملف كتالوج</label><input type="file" id="catFile" accept=".json,application/json"></div>""",
 """<div class="field" style="margin-top:10px"><label>استيراد ملف كتالوج</label>
        <input type="file" id="catFile" accept=".json,application/json" style="position:absolute;width:1px;height:1px;opacity:0;pointer-events:none">
        <label for="catFile" class="btn block" style="margin:0">اختار ملف الكتالوج</label>
        <div class="muted" id="catFileName" style="font-size:12px;margin-top:4px">مفيش ملف مختار</div>
      </div>"""),
("""<div class="field"><label>ملف CSV</label><input id="imFile" type="file" accept=".csv,text/csv"></div>""",
 """<div class="field"><label>ملف CSV</label>
        <input id="imFile" type="file" accept=".csv,text/csv" style="position:absolute;width:1px;height:1px;opacity:0;pointer-events:none">
        <label for="imFile" class="btn block" style="margin:0">اختار ملف CSV</label>
        <div class="muted" id="imFileName" style="font-size:12px;margin-top:4px">مفيش ملف مختار</div>
      </div>"""),
]
n = 0
for a, b in subs:
    if a in s:
        s = s.replace(a, b)
        n += 1
    else:
        print('MISS:', a[:70])
open(p, 'w', encoding='utf-8').write(s)
print('patched', n, 'of', len(subs))

# i18n: مفتاح إجمالي الشغل بالعربي والإنجليزي
q = '/workspace/Warsha/i18n.js'
d = open(q, encoding='utf-8').read()
pairs = [
 ("'net.offline': 'أوفلاين',", "'net.offline': 'أوفلاين',\n    'ord.itemsTotal': 'إجمالي الشغل',"),
 ("'net.offline': 'Offline',", "'net.offline': 'Offline',\n    'ord.itemsTotal': 'Work total',"),
]
m = 0
for a, b in pairs:
    if a in d:
        d = d.replace(a, b, 1)
        m += 1
    else:
        print('I18N MISS:', a)
open(q, 'w', encoding='utf-8').write(d)
print('i18n patched', m)
