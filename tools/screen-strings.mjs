// يساعد على ترحيل شاشة: يطلّع النصوص العربية المكتوبة بالإيد جوه دالة view*.
import { readFileSync } from 'node:fs';
const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const name = process.argv[2];
const i = app.indexOf('function ' + name + '(');
if (i < 0) { console.log('not found'); process.exit(1); }
const j = app.indexOf('\nfunction ', i + 10);
const body = app.slice(i, j < 0 ? app.length : j);
const lines = body.split('\n');
const out = [];
lines.forEach((ln, n) => {
  const trimmed = ln.trim();
  if (trimmed.startsWith('//') || trimmed.startsWith('*') || trimmed.startsWith('/*')) return;
  // نص جوه template أو quotes، من غير t(...)
  const re = /'([^']*[\u0600-\u06FF][^']*)'|>([^<>{}]*[\u0600-\u06FF][^<>{}]*)</g;
  let m;
  while ((m = re.exec(ln))) {
    const s = (m[1] || m[2] || '').trim();
    if (!s) continue;
    if (/t\('[^']*'/.test(ln.slice(Math.max(0, m.index - 40), m.index))) continue;
    out.push(`${n + 1}: ${s}`);
  }
});
console.log(out.join('\n'));
console.log('--- count: ' + out.length);
