import re
src = open('/workspace/Warsha/app.js', encoding='utf-8').read()
i = src.index('function viewDashboard(')
m = re.compile(r'\n(?:async )?function ').search(src, i + 10)
body = src[i:m.start()]
for n, l in enumerate(body.split('\n'), 1):
    if re.search(r'month|شهر|النهاردة|todayISO|monthKey|dateLabel', l):
        print(n, l.strip()[:160])
