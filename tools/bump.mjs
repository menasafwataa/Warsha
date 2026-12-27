// رقم الإصدار في مكان واحد: الترقية بتمشي من هنا وبتكتب الأربع أماكن كلهم.
// قبل كده كان بيتكتب بإيد في أربع ملفات، ومرة واحدة منهم بتنسى — الموقع نشر
// version.json = 589 و index.html = 587، فالصفحة كانت بتطلب حزمة قديمة من الكاش.
import { readFileSync, writeFileSync } from 'node:fs';

const v = String(process.argv[2] || '').replace(/^v/, '');
if (!/^\d+$/.test(v)) {
  console.error('استخدام: node tools/bump.mjs 593');
  process.exit(1);
}
const date = process.argv[3] || new Date().toISOString().slice(0, 10);

const edit = (file, from, to, label) => {
  const s = readFileSync(file, 'utf8');
  // الاختبار على وجود النص مش على تغيّر الملف: الترقية لنفس الرقم كانت بتفشل
  // لأن الناتج = الأصل، فالبوابة كانت بتقول «النص مش موجود» وهو موجود.
  const re = new RegExp(from.source, from.flags.includes('g') ? from.flags : from.flags + 'g');
  if (!re.test(s)) { console.error(`✗ ${label}: النص المطلوب مش موجود في ${file}`); process.exit(1); }
  writeFileSync(file, s.replace(new RegExp(from.source, from.flags.includes('g') ? from.flags : from.flags + 'g'), to));
  console.log(`  ${label} → v${v}`);
};

edit('version.json', /"version"\s*:\s*"\d+"/, `"version": "${v}"`, 'version.json');
edit('sw.js', /const CACHE = 'sanaie-v\d+'/, `const CACHE = 'sanaie-v${v}'`, 'sw.js CACHE');
// التاريخ ممكن يكون عربي («27 ديسمبر 2026») أو رقمي (2026-12-27) — القاعدة القديمة
// كانت بتقبل الأرقام بس، فبقت تفشل على العربي وتوقف قبل __BUILD__ (عيب v1066–v1070).
edit('app.js', /const APP_VERSION = 'v\d+ · [^']*';/, `const APP_VERSION = 'v${v} · ${date}';`, 'APP_VERSION');
edit('index.html', /const V = '\d+';/, `const V = '${v}';`, 'index.html const V');
edit('app.js', /window\.__BUILD__ = 'v\d+';/, `window.__BUILD__ = 'v${v}';`, 'window.__BUILD__');
// الفحص الأخير: الأربع أماكن لازم يقولوا نفس الرقم، وإلا الرفعة تتوقف هنا
const four = [
  ['version.json', JSON.parse(readFileSync('version.json', 'utf8')).version],
  ['sw.js', (readFileSync('sw.js', 'utf8').match(/const CACHE = 'sanaie-v(\d+)'/) || [])[1]],
  ['app.js APP_VERSION', (readFileSync('app.js', 'utf8').match(/const APP_VERSION = 'v(\d+)/) || [])[1]],
  ['app.js __BUILD__', (readFileSync('app.js', 'utf8').match(/window\.__BUILD__ = 'v(\d+)'/) || [])[1]],
  ['index.html const V', (readFileSync('index.html', 'utf8').match(/const V = '(\d+)'/) || [])[1]]
];
const bad = four.filter(([, got]) => String(got) !== v);
if (bad.length) {
  console.error('✗ الأربع أماكن مش على نفس الرقم:');
  for (const [label, got] of four) console.error(`  - ${label}: ${got == null ? 'مش موجود' : got}`);
  process.exit(1);
}
console.log(`✓ v${v} في الأربع أماكن`);
