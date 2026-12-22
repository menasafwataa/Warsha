p = '/workspace/Warsha/en-extra.js'
s = open(p, encoding='utf-8').read()
pairs = [
 ('صنايعي ألوميتال', 'Aluminium technician'),
 ('مساعد/عامل', 'Helper / labourer'),
 ('نقاش', 'Painter'),
 ('أرقام منشورة — القاهرة (ديسمبر 2026)', 'Published figures — Cairo (December 2026)'),
 ('أرقام منشورة (القاهرة، ديسمبر ٢٠٢٦)', 'Published figures (Cairo, December 2026)'),
 ('مفيش سعر متسجل', 'No price recorded'),
 ('مفيش سعر — حدّد سعر المتر الأول في الإعدادات', 'No price — set the price per m² first in settings'),
 ('مثال منشور على تكلفة 50 ألف: 6000 ج', 'Published example on a 50k cost: 6000 EGP'),
 ('مثال منشور على تكلفة 50 ألف: 8000 ج', 'Published example on a 50k cost: 8000 EGP'),
 ('مفيش نسبة منشورة', 'No published percentage'),
 ('بيتحسب من بواقي القص الفعلية، مش نسبة ثابتة', 'Calculated from actual offcuts, not a fixed percentage'),
 ('كهربا', 'Electricity'),
 ('إيجار', 'Rent'),
 ('صيانة', 'Maintenance'),
 ('نقل', 'Transport'),
 ('هالك', 'Waste'),
]
added = 0
lines = []
for ar, en in pairs:
    key = "'" + ar + "'"
    if key in s:
        continue
    lines.append("  " + key + ": " + repr(en).replace('"', "'") + ",")
    added += 1
if lines:
    # نحطهم جوه أول كائن قاموس في الملف
    idx = s.find('export const EN_EXTRA')
    if idx < 0:
        idx = s.find('{', s.find('const'))
    brace = s.find('{', idx)
    s = s[:brace + 1] + "\n" + "\n".join(lines) + s[brace + 1:]
open(p, 'w', encoding='utf-8').write(s)
print('added', added, 'pairs')
