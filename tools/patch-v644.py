p = '/workspace/Warsha/dashboard.js'
s = open(p, encoding='utf-8').read()

# ١) الشهر المعروض في اللوحة كان بيتطبع خام (2026-12) فبيتقلب في RTL ويطلع 12-2026.
#    بناخد الاسم المنسّق من الشاشة اللي بترسم (app.js) اللي بيعرف اللغة.
s = s.replace(
  "  const month = opts.month || String(opts.today || new Date().toISOString().slice(0, 10)).slice(0, 7);",
  "  const month = opts.month || String(opts.today || new Date().toISOString().slice(0, 10)).slice(0, 7);\n"
  "  // اسم الشهر باللغة الحالية («ديسمبر 2026» / «December 2026») — الخام بيتقلب في RTL\n"
  "  const mLabel = opts.monthLabel || month;"
)

pairs = [
  ("label: `محصّل ${month}`", "label: `محصّل ${mLabel}`"),
  ("label: `مصاريف ${month}`", "label: `مصاريف ${mLabel}`"),
  ("label: `ربح ${month} (على تاريخ الفاتورة)`", "label: `ربح ${mLabel} (على تاريخ الفاتورة)`"),
  ("label: `تكلفة ريميك ${month}`", "label: `تكلفة ريميك ${mLabel}`"),
]
n = 0
for a, b in pairs:
    if a in s:
        s = s.replace(a, b)
        n += 1
    else:
        print('MISS', a)
open(p, 'w', encoding='utf-8').write(s)
print('dashboard patched', n)

# ٢) اسم الشهر بالإنجليزي، وتمرير الاسم للوحة، وعنوان «النهاردة» بلغة الصفحة
q = '/workspace/Warsha/app.js'
a = open(q, encoding='utf-8').read()
old_ml = """function monthLabel(v) {
  const t = String(v || '').slice(0, 7);
  const i = Number(t.slice(5, 7));
  return MONTH_NAMES_AR[i - 1] ? `${MONTH_NAMES_AR[i - 1]} ${t.slice(0, 4)}` : t;
}"""
new_ml = """function monthLabel(v) {
  const t = String(v || '').slice(0, 7);
  const i = Number(t.slice(5, 7));
  const names = getLang() === 'en' ? MONTH_NAMES_EN : MONTH_NAMES_AR;
  return names[i - 1] ? `${names[i - 1]} ${t.slice(0, 4)}` : t;
}"""
assert old_ml in a, 'monthLabel not found'
a = a.replace(old_ml, new_ml)
open(q, 'w', encoding='utf-8').write(a)
print('monthLabel patched')
