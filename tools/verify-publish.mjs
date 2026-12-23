// فحص نشر: أي ملف الحزمة بتستورده لازم يكون موجود على الموقع (200).
// سبب وجود السكربت: نشر v726 راح من غير chunk-PP2E7DQW.js و chunk-OS7EI3OH.js
// (rsync اتقطع في النص)، فالتطبيق وقف على «بيحمّل…» و__BUILD__ ما ظهرش.
// الاستخدام: node tools/verify-publish.mjs 728
const base = 'https://menasafwataa.github.io/Warsha/';
const want = process.argv[2] || '';
const bust = `?cb=${Date.now()}`;

const head = async (path) => {
  const r = await fetch(base + path + bust, { method: 'GET' });
  return { path, status: r.status, size: (await r.arrayBuffer()).byteLength };
};

const vj = await fetch(base + 'version.json' + bust).then((r) => r.json()).catch(() => null);
console.log('version.json =', JSON.stringify(vj));
let bad = 0;
if (!vj || String(vj.version) !== String(want)) { console.log(`✗ النسخة المنشورة ${vj && vj.version} مش ${want}`); bad += 1; }

// الاسم المتغيّر (app.bundle.<hash>.js) هو اللي الصفحة بتستورده — بنتحقق منه هو
const idxHtml = await fetch(base + bust).then((r) => r.text());
const bundleName = (idxHtml.match(/app\.bundle\.[0-9a-f]{8}\.js/) || idxHtml.match(/app\.bundle\.js/) || ['app.bundle.js'])[0];
const b = await head(bundleName);
console.log(`${b.status === 200 ? '✓' : '✗'} ${bundleName} — ${b.status} · ${b.size} بايت`);
if (b.status !== 200) bad += 1;

const text = await fetch(base + bundleName + bust).then((r) => r.text());
const refs = [...new Set([...text.matchAll(/(?:from\s*|import\s*\(\s*)["']\.\/([^"']+)["']/g)].map((m) => m[1]))];
console.log(`ملفات مستوردة: ${refs.length}`);
for (const ref of refs) {
  const r = await head(ref);
  if (r.status !== 200 || r.size === 0) { console.log(`✗ ${ref} — ${r.status} · ${r.size} بايت`); bad += 1; }
  else console.log(`✓ ${ref} — ${r.size} بايت`);
}
// الحزمة اللي الصفحة بتستوردها لازم تكون **النسخة المطلوبة** جوّاها — مش بس موجودة.
// عيب ٢٣ ديسمبر: index.html كان لسه بيشاور على باندل 770 وversion.json كان 772،
// فكل المستخدمين واخدين نسخة قديمة والفحص القديم (200 بس) عدّاها.
const wantBuild = `v${want}`;
const gotBuild = (text.match(/__BUILD__\s*=\s*["'](v\d+)["']/) || [])[1] || '';
console.log(`${gotBuild === wantBuild ? '✓' : '✗'} __BUILD__ جوّه ${bundleName} = ${gotBuild || '?'} (المطلوب ${wantBuild})`);
if (gotBuild !== wantBuild) bad += 1;

// اسم كاش الـservice worker: لو قديم، الكاش القديم يفضل يخدم نسخة قديمة بعد الريفريش
const swText = await fetch(base + 'sw.js' + bust).then((r) => r.text());
const swCache = (swText.match(/sanaie-v(\d+)/) || [])[1] || '';
console.log(`${swCache === String(want) ? '✓' : '✗'} sw.js CACHE = sanaie-v${swCache || '?'}`);
if (swCache !== String(want)) bad += 1;

const idx = await fetch(base + bust).then((r) => r.text());
const idxV = (idx.match(/const V = '(\d+)'/) || [])[1] || (idx.match(/'(\d{3,4})'/) || [])[1] || '';
console.log(`${idxV === String(want) ? '✓' : '✗'} index.html — ${idx.length} بايت · V='${idxV || '?'}'`);
if (idxV !== String(want)) bad += 1;
if (bad) { console.log(`\n✗ النشر ناقص (${bad} مشكلة) — متقولش خلصت.`); process.exit(1); }
console.log('\n✓ النشر كامل: الحزمة وكل ملفاتها موجودة والنسخة صح.');
