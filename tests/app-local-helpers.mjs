// كل دالة في app.js بتستخدم مساعد محلي (زي r2) لازم تكون معرّفاه في نفس الدالة.
// العيب اللي الملف ده بيمنعه: workshopMonthProfit كانت بتنادي r2 من غير تعريف،
// فشاشة المصاريف كانت بتقع بـ«ReferenceError: r2 is not defined» وملف الأرباح كان بيطلع فاضي.
import { readFileSync } from 'node:fs';

let pass = 0;
const fails = [];
const ok = (c, n, x = '') => { if (c) pass++; else fails.push(n + (x ? ' — ' + x : '')); };

const src = readFileSync(new URL('../app.js', import.meta.url), 'utf8');

// حدود كل دالة مسمّاة: من `function name(` لقوس الإغلاق المطابق
function functions(text) {
  const out = [];
  const re = /(?:^|\n)\s*(?:export\s+)?(?:async\s+)?function\s+([A-Za-z_$][\w$]*)\s*\(/g;
  let m;
  while ((m = re.exec(text))) {
    const open = text.indexOf('{', m.index);
    if (open < 0) continue;
    let depth = 0;
    let end = -1;
    for (let i = open; i < text.length; i++) {
      if (text[i] === '{') depth++;
      else if (text[i] === '}') { depth--; if (depth === 0) { end = i; break; } }
    }
    if (end < 0) continue;
    out.push({ name: m[1], start: m.index, open, end });
  }
  return out;
}

const fns = functions(src);
ok(fns.length > 400, 'اتقريت دوال app.js', String(fns.length));

const HELPERS = ['r2'];
for (const helper of HELPERS) {
  const useRe = new RegExp(`(^|[^\\w$.])${helper}\\s*\\(`, 'g');
  const defRe = new RegExp(`(?:const|let|var)\\s+${helper}\\b|function\\s+${helper}\\s*\\(|(?:^|[^\\w$.])${helper}\\s*=\\s*(?:\\()?`);
  const bad = [];
  let m;
  while ((m = useRe.exec(src))) {
    const at = m.index + m[0].length;
    // أقرب دالة بتحتوي الموضع ده (الأصغر مساحة)
    const owners = fns.filter((f) => f.open < at && at < f.end).sort((a, b) => (a.end - a.open) - (b.end - b.open));
    if (!owners.length) continue; // استخدام على مستوى الموديول — مش موضوعنا
    const fn = owners[0];
    const body = src.slice(fn.open, at);
    if (!defRe.test(body)) bad.push(fn.name);
  }
  ok(bad.length === 0, `دوال بتستخدم ${helper} من غير تعريف`, [...new Set(bad)].join(', '));
}

if (fails.length) {
  console.error(`\n✗ ${fails.length} اختبار فشل من ${pass + fails.length}`);
  for (const f of fails) console.error('  - ' + f);
  process.exit(1);
}
console.log(`✓ ${pass} اختبار ناجح (مساعدات محلية في app.js)`);
