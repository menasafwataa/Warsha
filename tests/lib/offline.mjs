// مساعد الاختبارات: هل الملف متاح أوف لاين؟
// بعد v576 البرنامج بيتحمّل كحزمة واحدة (app.bundle.js) والكاش فيه الحزمة بدل
// ~١٣٠ موديول. فالملف متاح أوف لاين لو: هو في قايمة كاش الـsw، أو وصل من app.js
// في شجرة الاستيراد (يعني متحزّم جوه الحزمة).
import { readFileSync } from 'node:fs';

const root = new URL('../../', import.meta.url);
const read = (f) => readFileSync(new URL(f, root), 'utf8');

export function swPrecaches(file) {
  const sw = read('sw.js');
  const name = file.replace(/^\.\//, '');
  return sw.includes(`'./${name}'`) || sw.includes(`"./${name}"`);
}

// استيراد ثابت أو ديناميكي — esbuild بيحط الاتنين في نفس ملف الحزمة (مفيش splitting)
const importsOf = (src) => [
  ...[...src.matchAll(/from\s+'\.\/([^']+\.js)'/g)].map((m) => m[1]),
  ...[...src.matchAll(/import\(\s*'\.\/([^']+\.js)'/g)].map((m) => m[1])
];

/** كل الملفات اللي بتوصل من app.js بالاستيراد (يعني esbuild بيحطها في الحزمة). */
export function bundledFiles() {
  const seen = new Set();
  const queue = ['app.js'];
  while (queue.length) {
    const f = queue.pop();
    if (seen.has(f)) continue;
    seen.add(f);
    let src = '';
    try { src = read(f); } catch (e) { continue; }
    for (const dep of importsOf(src)) if (!seen.has(dep)) queue.push(dep);
  }
  return seen;
}

export function inBundle(file) {
  return bundledFiles().has(file.replace(/^\.\//, ''));
}

// الحزمة بقت مقسومة: app.bundle.js + chunk-*.js. الـchunks مش في قايمة التثبيت
// (الكتالوج ٣٥٦ كيلو ما ينفعش ينزل مع أول فتح)، لكن الـsw بيكاش أي ملف .js بيعدّي
// بنجاح (شبكة الأول + كاش)، فبعد أول فتح للشاشة بيشتغل أوف لاين.
const isChunk = (f) => /^chunk-[A-Z0-9]+\.js$/i.test(String(f).replace(/^\.\//, ''));

function swCachesCodeAtRuntime() {
  const sw = read('sw.js');
  const cachesJs = /CODE_RE\s*=\s*\/.*js/.test(sw);
  return cachesJs && /networkFirst/.test(sw) && /c\.put\(req/.test(sw);
}

/** متاح أوف لاين: في كاش الـsw، أو جوه الحزمة، أو chunk بيتكاش أول ما يتحمّل. */
export function availableOffline(file) {
  if (isChunk(file)) return swCachesCodeAtRuntime();
  return swPrecaches(file) || inBundle(file);
}
