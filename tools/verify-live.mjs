// بوابة اللايف: اللي المستخدم بيستلمه فعلًا من GitHub Pages، مش اللي في الريبو.
// بتقارن بايتات الملفات المنشورة بالملفات المحلية، وبتفشل لو أي ملف منشور فيه أصفار
// أو مش موجود أو حجمه مختلف.
//
// الاستخدام: node tools/verify-live.mjs [نسخة متوقعة]
import { readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';

const BASE = 'https://menasafwataa.github.io/Warsha/';
const want = process.argv[2] || '';
const sha = (b) => createHash('sha256').update(b).digest('hex');
const problems = [];

const get = async (path) => {
  const r = await fetch(BASE + path + '?cb=' + Date.now(), { cache: 'no-store' });
  const buf = Buffer.from(await r.arrayBuffer());
  return { status: r.status, buf };
};

// ١) رقم النسخة المنشور
const v = await get('version.json');
let version = '';
try { version = JSON.parse(v.buf.toString('utf8')).version || ''; } catch { /* ignore */ }
if (v.status !== 200) problems.push(`version.json: HTTP ${v.status}`);
else if (want && String(version) !== String(want)) problems.push(`version.json منشور v${version} — المتوقع v${want}`);

// ٢) الباندل اللي index.html بيطلبه + كل استيراداته
const idx = await get('index.html');
if (idx.status !== 200) problems.push(`index.html: HTTP ${idx.status}`);
const html = idx.buf.toString('utf8');
const V = (html.match(/const V = '(\d+)'/) || [])[1] || '';
if (want && V !== String(want)) problems.push(`index.html const V = ${V} — المتوقع ${want}`);

const bundles = [...new Set([...html.matchAll(/app\.bundle(?:\.[0-9a-f]+)?\.js/g)].map((m) => m[0]))];
const seen = new Set();
const check = async (path, depth = 0) => {
  if (seen.has(path) || depth > 3) return;
  seen.add(path);
  const { status, buf } = await get(path);
  if (status !== 200) { problems.push(`${path}: HTTP ${status}`); return; }
  const zeros = buf.reduce((a, b) => a + (b === 0 ? 1 : 0), 0);
  if (zeros > 0) problems.push(`${path}: ${zeros} بايت صفر في المنشور (حجم ${buf.length})`);
  if (buf.length === 0) problems.push(`${path}: حجمه صفر على اللايف`);
  const local = path.split('?')[0];
  if (existsSync(local)) {
    const lb = readFileSync(local);
    if (sha(lb) !== sha(buf)) problems.push(`${path}: المنشور مختلف عن المحلي (محلي ${lb.length} · لايف ${buf.length})`);
  }
  const src = buf.toString('utf8');
  for (const imp of new Set([...src.matchAll(/from"\.\/([^"]+)"/g)].map((m) => m[1]))) {
    await check(imp, depth + 1);
  }
};
for (const b of bundles) await check(b);

console.log(`  المنشور: v${version} · const V ${V} · ملفات مفحوصة: ${[...seen].join(' · ') || '—'}`);
if (problems.length) {
  console.error('✗ اللايف مش سليم:');
  for (const p of problems) console.error('  - ' + p);
  process.exit(1);
}
console.log('✓ اللايف سليم: النسخة والملفات مطابقة للمحلي ومفيش أصفار');
