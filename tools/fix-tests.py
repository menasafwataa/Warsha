import io
base = '/workspace/Warsha/'
p = base + 'tests/invoice-void.mjs'
s = io.open(p, encoding='utf-8').read()
a = """assert.ok(/i\\.voided \\? '<b style="color:#b03030">ملغاة<\\/b>/.test(app), 'القايمة مش بتوري الملغاة');"""
assert a in s
b = """assert.ok(/i\\.voided \\? `<b style="color:#b03030">\\$\\{esc\\(t\\('inv\\.voidedShort'\\)\\)\\}<\\/b>/.test(app), 'القايمة مش بتوري الملغاة');"""
s = s.replace(a, b, 1)
io.open(p, 'w', encoding='utf-8').write(s)

p = base + 'tests/money-visible.mjs'
s = io.open(p, encoding='utf-8').read()
a = """assert.ok(/moneyVisible\\(\\) \\? ` · ليهم/.test(shop), 'شاشة الورشة لسه بتعرض مستحق الصنايعية لكل الأدوار');"""
assert a in s
b = """assert.ok(/moneyVisible\\(\\) \\? ` · \\$\\{esc\\(t\\('hub\\.owed'/.test(shop), 'شاشة الورشة لسه بتعرض مستحق الصنايعية لكل الأدوار');"""
s = s.replace(a, b, 1)
a = """assert.ok(/moneyVisible\\(\\) \\? `مصاريف/.test(shop), 'شاشة الورشة لسه بتعرض مصاريف الشهر لكل الأدوار');"""
assert a in s
b = """assert.ok(/moneyVisible\\(\\) \\? esc\\(t\\('hub\\.expenses'/.test(shop), 'شاشة الورشة لسه بتعرض مصاريف الشهر لكل الأدوار');"""
s = s.replace(a, b, 1)
io.open(p, 'w', encoding='utf-8').write(s)
print('ok')
