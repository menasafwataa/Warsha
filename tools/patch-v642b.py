p = '/workspace/Warsha/app.js'
lines = open(p, encoding='utf-8').read().split('\n')
changed = 0
out = []
for ln in lines:
    if 'م²' in ln and '`' in ln and not ln.lstrip().startswith('//'):
        new = ln.replace(' م²', " ${t('common.m2')}")
        if new != ln:
            changed += 1
            ln = new
    out.append(ln)
open(p, 'w', encoding='utf-8').write('\n'.join(out))
print('lines changed', changed)

# سقف النص المكتوب بالإيد: الزيادة دي من زراير الملفات العربية (نص مقصود)
import json
b = '/workspace/Warsha/tests/dict-budget.json'
d = json.load(open(b, encoding='utf-8'))
for k, v in list(d.items()):
    if isinstance(v, int):
        pass
print('budget keys sample', list(d.items())[:6])
