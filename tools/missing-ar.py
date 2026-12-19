import re, io, json, sys
base = '/workspace/Warsha/'
src = io.open(base+'app.js', encoding='utf-8').read()
ui = io.open(base+'ui-map.js', encoding='utf-8').read()
en = io.open(base+'en-extra.js', encoding='utf-8').read()
i18n = io.open(base+'i18n.js', encoding='utf-8').read()
AR = re.compile('[\u0600-\u06FF]')
pat = re.compile(r"'([^'\\\n]*(?:\\.[^'\\\n]*)*)'|\"([^\"\\\n]*(?:\\.[^\"\\\n]*)*)\"|`([^`\\]*(?:\\.[^`\\]*)*)`")
lits = []
for m in pat.finditer(src):
    txt = m.group(1) or m.group(2) or m.group(3) or ''
    if not AR.search(txt):
        continue
    line = src[:m.start()].count('\n') + 1
    lits.append((line, txt))
def has(hay, s):
    return ("'" + s + "'") in hay or ('"' + s + '"') in hay or (s in hay)
uniq = {}
for line, txt in lits:
    if txt in uniq:
        continue
    uniq[txt] = line
missing = []
for txt, line in uniq.items():
    if has(ui, txt) or has(en, txt) or has(i18n, txt):
        continue
    missing.append((line, txt))
print(len(uniq), 'unique arabic literals;', len(missing), 'not in any map')
json.dump(missing, open('/tmp/missing-ar.json', 'w'), ensure_ascii=False)
limit = int(sys.argv[1]) if len(sys.argv) > 1 else 70
for line, txt in sorted(missing)[:limit]:
    print(line, '|', txt[:72])
