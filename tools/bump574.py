import io
def sub(p, a, b):
    s = io.open(p, encoding='utf-8').read()
    assert a in s, (p, a)
    io.open(p, 'w', encoding='utf-8').write(s.replace(a, b, 1))
sub('/workspace/Warsha/sw.js', 'sanaie-v573', 'sanaie-v574')
sub('/workspace/Warsha/index.html', 'app.bundle.js?v=573', 'app.bundle.js?v=574')
sub('/workspace/Warsha/index.html', "const V = '573';", "const V = '574';")
sub('/workspace/Warsha/version.json', '{"version":"573"}', '{"version":"574"}')
sub('/workspace/Warsha/app.js', "const APP_VERSION = 'v573 · 2026-12-19';", "const APP_VERSION = 'v574 · 2026-12-19';")
print('bumped')
