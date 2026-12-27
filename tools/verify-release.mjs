// بوابة الرفعة: مفيش ملف كود منشور يبقى ناقص أو كله أصفار، ومفيش استيراد بيشاور على ملف مش موجود.
// الدرس (٢٥ ديسمبر): chunk-WOT6VMZA.js اتكوميت ١٠٦ بايت أصفار من v835، والبرنامج بقى
// ما يفتحش لأي حد ببروفايل نضيف — وnode --check على الباندل الكبير نجح فمحدش خد باله.
//
// الاستخدام: node tools/verify-release.mjs [مجلد]   (الافتراضي: .)
import { readFileSync, existsSync, statSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { transformSync } from 'esbuild';

const dir = process.argv[2] || '.';
const problems = [];

const stat = (p) => {
  try { return statSync(p); } catch { return null; }
};

// ١) الباندل اللي index.html بيشاور عليه موجود واسمه متطابق
const index = readFileSync(join(dir, 'index.html'), 'utf8');
const named = [...new Set([...index.matchAll(/app\.bundle(?:\.[0-9a-f]+)?\.js/g)].map((m) => m[0]))];
if (!named.length) problems.push('index.html مفيش فيه أي إشارة لـ app.bundle*.js');
for (const f of named) {
  if (!stat(join(dir, f))) problems.push(`index.html بيشاور على ${f} — الملف مش موجود`);
}

// ٢) كل ملف JS في الرفعة: موجود، حجمه معقول، ومفيهوش بايت صفر
const jsFiles = readdirSync(dir).filter((f) => f.endsWith('.js') && !f.startsWith('.'));
for (const f of jsFiles) {
  const st = stat(join(dir, f));
  if (!st || !st.isFile()) continue;
  const buf = readFileSync(join(dir, f));
  const zeros = buf.reduce((a, b) => a + (b === 0 ? 1 : 0), 0);
  if (zeros > 0) problems.push(`${f}: فيه ${zeros} بايت صفر (حجم ${buf.length}) — ملف باظ`);
  if (buf.length === 0) problems.push(`${f}: حجمه صفر`);
}

// ٣) كل استيراد محلي في الباندل بيشاور على ملف موجود وسليم
const bundle = named.map((f) => join(dir, f)).find((p) => existsSync(p)) || join(dir, 'app.bundle.js');
if (existsSync(bundle)) {
  const src = readFileSync(bundle, 'utf8');
  const imports = [...new Set([...src.matchAll(/from"\.\/([^"]+)"/g)].map((m) => m[1]))];
  for (const imp of imports) {
    const p = join(dir, imp);
    if (!existsSync(p)) { problems.push(`${bundle}: بيستورد ${imp} — الملف مش موجود`); continue; }
    const buf = readFileSync(p);
    if (buf.reduce((a, b) => a + (b === 0 ? 1 : 0), 0) > 0) problems.push(`${bundle}: بيستورد ${imp} — وفيه بايتات صفر`);
    if (buf.length === 0) problems.push(`${bundle}: بيستورد ${imp} — حجمه صفر`);
    // الملف لازم يتفك (parse) فعلًا — الحجم لوحده مش دليل (chunk شرعي ممكن يبقى ١٠٦ بايت)
    try { transformSync(buf.toString('utf8'), { loader: 'js' }); }
    catch (e) { problems.push(`${bundle}: بيستورد ${imp} — مش بيتفك: ${String(e.message).split('\n')[0]}`); }
  }
  try { transformSync(src, { loader: 'js' }); }
  catch (e) { problems.push(`${bundle}: الباندل نفسه مش بيتفك: ${String(e.message).split('\n')[0]}`); }
  console.log(`  الاستيرادات المحلية: ${imports.length ? imports.join(' · ') : 'مفيش (حزمة واحدة)'}`);
}

// ٤) رقم النسخة واحد في كل الأماكن اللي البرنامج بيعلن منها عن نفسه.
// العيب اللي الحاجز ده اتولد منه (v1066–v1070): __BUILD__ وقف على v1066 والباقي مشي،
// فكل تقرير «verify-live عدّى» كان بيتأكد من index وversion.json والتطبيق بيعلن رقم تاني.
{
  const appSrc = existsSync(join(dir, 'app.js')) ? readFileSync(join(dir, 'app.js'), 'utf8') : '';
  const num = (re, s) => (s.match(re) || [])[1];
  const seen = {
    'version.json': (() => { try { return JSON.parse(readFileSync(join(dir, 'version.json'), 'utf8')).version; } catch { return null; } })(),
    'index.html const V': num(/const V = '(\d+)'/, index),
    'app.js APP_VERSION': num(/const APP_VERSION = 'v(\d+)/, appSrc),
    'app.js __BUILD__': num(/window\.__BUILD__ = 'v(\d+)'/, appSrc)
  };
  const vals = Object.values(seen).filter((x) => x != null);
  const uniq = [...new Set(vals.map(String))];
  if (vals.length !== 4) {
    const missing = Object.entries(seen).filter(([, v2]) => v2 == null).map(([k]) => k);
    problems.push(`رقم النسخة ناقص في: ${missing.join(' · ')}`);
  } else if (uniq.length !== 1) {
    problems.push(`رقم النسخة مش واحد: ${Object.entries(seen).map(([k, v2]) => `${k}=${v2}`).join(' · ')}`);
  } else {
    console.log(`  رقم النسخة واحد في الأربعة: v${uniq[0]}`);
  }
}

if (problems.length) {
  console.error('✗ الرفعة مش سليمة:');
  for (const p of problems) console.error('  - ' + p);
  process.exit(1);
}
console.log(`✓ الرفعة سليمة: ${jsFiles.length} ملف JS، مفيش أصفار، وكل استيراد موجود`);
