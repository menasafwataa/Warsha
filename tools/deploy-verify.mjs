// بوابة النشر الحيّة: بتقارن الموقع المنشور فعلاً بالنسخة اللي في الريبو.
// السبب: بوابة version-sync بتقارن الملفات في الريبو بس. في v587..v591 الموقع
// كان بينشر index.html قديم (const V = '587') فالصفحة كانت بتطلب app.bundle.js?v=587
// والمتصفح والـCDN بيخدموا النسخة المحفوظة لنفس العنوان — يعني الكود الجديد على
// السيرفر ومحدش شايفه، وأي مراجع يقول «الإصلاح فشل». البوابة دي هي اللي بتكشف ده.
//
// الاستخدام: node tools/deploy-verify.mjs [--wait 300]
import { readFileSync } from 'node:fs';

const BASE = process.env.WARSHA_BASE || 'https://menasafwataa.github.io/Warsha/';
const args = process.argv.slice(2);
const waitIdx = args.indexOf('--wait');
const waitSec = waitIdx >= 0 ? Number(args[waitIdx + 1] || 300) : 0;

const repoVersion = JSON.parse(readFileSync(new URL('../version.json', import.meta.url), 'utf8')).version;
const repoIndex = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const repoV = (repoIndex.match(/const V = '(\d+)'/) || [])[1];
const repoApp = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const repoAppV = (repoApp.match(/const APP_VERSION = 'v(\d+)/) || [])[1];

const problems = [];
if (repoVersion !== repoV) problems.push(`version.json (${repoVersion}) ≠ index.html const V (${repoV})`);
if (repoVersion !== repoAppV) problems.push(`version.json (${repoVersion}) ≠ APP_VERSION (${repoAppV})`);
if (problems.length) {
  console.error('✗ الريبو نفسه مش متزامن:\n  ' + problems.join('\n  '));
  process.exit(1);
}

const bust = () => `?v=${Date.now()}${Math.random().toString(36).slice(2, 7)}`;

async function read(url) {
  const res = await fetch(url, { cache: 'no-store', headers: { 'cache-control': 'no-cache' } });
  if (!res.ok) throw new Error(`${url} → HTTP ${res.status}`);
  return res.text();
}

// حجم الحزمة بالبايت الحقيقي (مش عدد الحروف: النص فيه عربي فالحرف بياخد أكتر من بايت)
async function readBytes(url) {
  const res = await fetch(url, { cache: 'no-store', headers: { 'cache-control': 'no-cache' } });
  if (!res.ok) throw new Error(`${url} → HTTP ${res.status}`);
  const buf = await res.arrayBuffer();
  return { bytes: buf.byteLength, text: new TextDecoder().decode(buf) };
}

async function probe() {
  const [verJson, indexHtml] = await Promise.all([
    read(BASE + 'version.json' + bust()),
    read(BASE + 'index.html' + bust())
  ]);
  // الحزمة اللي الصفحة بتطلبها فعلاً — مش app.bundle.js.
  // العيب اللي البوابة دي كانت بتفوّته: index.html بيفضل بيطلب الاسم القديم بالهاش،
  // فالحزمة الجديدة بتتنشر باسم مش متطلبوش، والبوابة تقرا app.bundle.js الجديد وتقول «تمام»
  // والمستخدم بياخد الكود القديم. (حصل فعلاً في v1076.)
  const want = (indexHtml.match(/app\.bundle(?:\.[a-f0-9]+)?\.js/) || ['app.bundle.js'])[0];
  const bundleFile = await readBytes(BASE + want + bust());
  const bundle = bundleFile.text;
  const liveVer = (() => { try { return JSON.parse(verJson).version; } catch { return null; } })();
  const liveV = (indexHtml.match(/const V = '(\d+)'/) || [])[1];
  const liveBuild = (bundle.match(/__BUILD__\s*=\s*["']v(\d+)["']/) || [])[1];
  return { liveVer, liveV, liveBuild, bytes: bundleFile.bytes, want };
}

const deadline = Date.now() + waitSec * 1000;
let out;
for (;;) {
  try {
    out = await probe();
    if (out.liveVer === repoVersion && out.liveV === repoVersion && out.liveBuild === repoVersion) break;
  } catch (err) {
    out = { error: String(err && err.message || err) };
  }
  if (Date.now() >= deadline) break;
  await new Promise((r) => setTimeout(r, 15000));
}

const bad = [];
if (!out || out.error) bad.push('تعذّر قراءة الموقع: ' + (out && out.error));
else {
  if (out.liveVer !== repoVersion) bad.push(`version.json على الموقع = ${out.liveVer} والمتوقع ${repoVersion}`);
  if (out.liveV !== repoVersion) bad.push(`const V في index.html المنشور = ${out.liveV} والمتوقع ${repoVersion} ← الصفحة بتطلب حزمة قديمة`);
  if (out.liveBuild !== repoVersion) bad.push(`علامة __BUILD__ في الحزمة المنشورة = ${out.liveBuild} والمتوقع ${repoVersion}`);
}

if (bad.length) {
  console.error('✗ النشر مش متزامن مع الريبو v' + repoVersion + ':\n  ' + bad.join('\n  '));
  process.exit(1);
}
console.log(`✓ الموقع الحي على v${repoVersion} — version.json و const V و __BUILD__ كلهم نفس الرقم (${out.want} · ${out.bytes} بايت)`);
