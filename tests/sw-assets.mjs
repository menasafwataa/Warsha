// الأوف لاين بعد v576: البرنامج بيتحمّل كحزمة واحدة (app.bundle.js)، فالكاش فيه
// الحزمة مش ~١٣٠ موديول. الاختبار بيتأكد إن كل موديول مستورد فعلاً جوه الحزمة
// (يعني موجود أوف لاين)، وإن قايمة التثبيت صغيرة ومفيهاش تكرار.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { availableOffline, swPrecaches } from './lib/offline.mjs';

let pass = 0, fail = 0;
const ok = (c, m, x = '') => { if (c) pass++; else { fail++; console.log('✗ ' + m + (x ? ' — ' + x : '')); } };

const root = new URL('..', import.meta.url);
const app = readFileSync(new URL('app.js', root), 'utf8');
const sw = readFileSync(new URL('sw.js', root), 'utf8');

const imports = new Set([...app.matchAll(/from '\.\/([^']+\.js)'/g)].map((m) => m[1]));
const notOffline = [...imports].filter((f) => !availableOffline(f)).sort();

ok(imports.size > 100, 'عدد الموديولات المستوردة', String(imports.size));
ok(notOffline.length === 0, 'كل موديول مستورد متاح أوف لاين (جوه الحزمة)', notOffline.slice(0, 8).join(', '));

// كل ملف .js في الجذر لازم يكون إما متحزّم أو مسجّل — ملف جديد مايتنسيش
// app.bundle.js (النسخة المصدر) مبقتش بتتحزّم — الصفحة بتستورد النسخة اللي باسمها hash
const files = readdirSync(root).filter((f) => f.endsWith('.js') && f !== 'sw.js' && f !== 'app.bundle.js');
const orphans = files.filter((f) => !availableOffline(f)).sort();
ok(orphans.length === 0, 'كل ملفات الجذر متحزّمة أو مسجلة', orphans.slice(0, 8).join(', '));

// الحزمة موجودة ومش فاضية
let bundleSize = 0;
try { bundleSize = statSync(new URL('app.bundle.js', root)).size; } catch (e) { bundleSize = 0; }
ok(bundleSize > 1_000_000, 'الحزمة موجودة وحجمها معقول', String(bundleSize));

// قايمة التثبيت: الحزمة والصفحة والستايل والأيقونات والخطوط بس — مفيش ١٣٠ موديول
const listed = [...sw.matchAll(/'\.\/([^']+)'/g)].map((m) => m[1]);
const moduleEntries = listed.filter((f) => f.endsWith('.js') && !/^app\.bundle(\.[0-9a-f]{8})?\.js$/.test(f));
ok(listed.some((f) => /^app\.bundle(\.[0-9a-f]{8})?\.js$/.test(f)), 'الحزمة في قايمة التثبيت');
ok(moduleEntries.length === 0, 'قايمة التثبيت مفيهاش موديولات منفصلة (الحزمة فيها كل حاجة)', moduleEntries.slice(0, 6).join(', '));
ok(listed.length <= 20, 'قايمة التثبيت صغيرة (أول فتح مش بينزّل البرنامج مرتين)', String(listed.length));

console.log(fail ? `✗ ${fail} فشل من ${pass + fail}` : `✓ ${pass} اختبار ناجح`);
process.exit(fail ? 1 : 0);
