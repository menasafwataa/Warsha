// كل شاشة ليها اسمها: ممنوع شاشتين بنفس العنوان، وكل شاشة ليها طريق من الواجهة.
import { readFileSync } from 'node:fs';
import assert from 'node:assert';

const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
let n = 0;
const ok = (m) => { n += 1; console.log('✓ ' + m); };

// ١) عناوين الشاشات مكررة؟
const titles = [...app.matchAll(/setHeader\('([^']+)'/g)].map((m) => m[1]);
const seen = new Map();
for (const t of titles) seen.set(t, (seen.get(t) || 0) + 1);
const dup = [...seen.entries()].filter(([, c]) => c > 1);
assert.deepEqual(dup, [], 'شاشات بنفس العنوان: ' + dup.map(([t, c]) => `${t}×${c}`).join(', '));
ok(`مفيش شاشتين بنفس العنوان (${titles.length} شاشة)`);

// ٢) شاشتين المطبخ مختلفتين في الاسم ومربوطتين من الواجهة
assert.ok(/setHeader\('مطبخ سريع'/.test(app), 'شاشة المطبخ السريع مش موجودة');
assert.ok(/setHeader\('مطبخ بالتفصيل'/.test(app), 'شاشة المطبخ بالتفصيل مش موجودة');
assert.ok(/href: '#\/kitchen-simple'/.test(app), 'المطبخ السريع ملوش طريق من الرئيسية');
assert.ok(/href="#\/kitchen-quick"/.test(app), 'المطبخ بالتفصيل ملوش طريق من الواجهة');
ok('المطبخ السريع والمطبخ بالتفصيل: اسمين مختلفين وطريقين للوصول');

// ٣) رجوع شاشة التفصيل بيروح للمطبخ السريع مش للرئيسية
assert.ok(/setHeader\('مطبخ بالتفصيل', '#\/kitchen-simple'\)/.test(app), 'سهم الرجوع بيروح للرئيسية');
ok('سهم الرجوع من التفصيل بيرجع للمطبخ السريع');

console.log(`\n${n} اختبار ناجح (عناوين الشاشات)`);
