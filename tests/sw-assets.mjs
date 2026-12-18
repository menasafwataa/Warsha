// كل موديول بيستورده app.js لازم يكون في قايمة التثبيت بتاعة الـservice worker،
// وإلا التطبيق بيفتح أونلاين وبيقع أوفلاين (ده اللي كان بيحصل مع ٢٩ موديول).
import { readFileSync, readdirSync } from 'node:fs';

let pass = 0, fail = 0;
const ok = (c, m, x = '') => { if (c) pass++; else { fail++; console.log('✗ ' + m + (x ? ' — ' + x : '')); } };

const root = new URL('..', import.meta.url);
const app = readFileSync(new URL('app.js', root), 'utf8');
const sw = readFileSync(new URL('sw.js', root), 'utf8');

const imports = new Set([...app.matchAll(/from '\.\/([^']+\.js)'/g)].map((m) => m[1]));
const listed = new Set([...sw.matchAll(/'\.\/([^']+\.js)'/g)].map((m) => m[1]));
const missing = [...imports].filter((f) => !listed.has(f)).sort();

ok(imports.size > 100, 'عدد الموديولات المستوردة', String(imports.size));
ok(missing.length === 0, 'كل موديول مستورد موجود في قايمة التثبيت', missing.slice(0, 8).join(', '));

// وكل ملف .js في الجذر المفروض يكون متسجل
const files = readdirSync(root).filter((f) => f.endsWith('.js'));
const notListed = files.filter((f) => !listed.has(f) && !['sw.js'].includes(f));
ok(notListed.length === 0, 'كل ملفات الجذر مسجلة', notListed.slice(0, 8).join(', '));

console.log(fail ? `✗ ${fail} فشل من ${pass + fail}` : `✓ ${pass} اختبار ناجح`);
process.exit(fail ? 1 : 0);
