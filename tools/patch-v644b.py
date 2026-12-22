p = '/workspace/Warsha/app.js'
s = open(p, encoding='utf-8').read()
old = "const MONTH_NAMES_AR = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];"
new = old + "\nconst MONTH_NAMES_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];"
assert old in s
s = s.replace(old, new)
open(p, 'w', encoding='utf-8').write(s)
print('month names added')
