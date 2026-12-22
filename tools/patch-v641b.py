p = '/workspace/Warsha/app.js'
s = open(p, encoding='utf-8').read()
anchor = "installFormMessages();"
add = """installFormMessages();
// اسم الملف المختار بيتكتب جنب زرار الاختيار العربي (المتصفح بيرسم الاسم بلغته هو)
document.addEventListener('change', (e) => {
  const el = e.target;
  if (!el || el.type !== 'file') return;
  const box = { catFile: 'catFileName', imFile: 'imFileName', logoFile: 'logoPickName' }[el.id];
  if (!box) return;
  const out = document.getElementById(box);
  if (!out) return;
  const f = el.files && el.files[0];
  out.textContent = f ? `الملف المختار: ${f.name}` : 'مفيش ملف مختار';
});"""
assert anchor in s, 'anchor missing'
s = s.replace(anchor, add, 1)
open(p, 'w', encoding='utf-8').write(s)
print('listener added')
