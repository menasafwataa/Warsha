// حاجز الملفات اليتيمة: مفيش ملف JS في الرفعة مش مستورد من أي مكان.
// السبب (٢٧ ديسمبر): gh-pages كان شايل ٣٨٤ ميجا JS — كل رفعة بتسيب حزمتها وchunksها
// وراها، والشجرة وصلت ٤٧ chunk البرنامج بيستورد ٤ منهم بس. الحاجز ده بيمنع التكرار.
import { readFileSync, readdirSync, existsSync } from 'node:fs';

const root = new URL('..', import.meta.url);
const read = (f) => readFileSync(new URL(f, root), 'utf8');
const files = readdirSync(root);

let fail = 0;
const ok = (m) => { console.log('✓ ' + m); };
const bad = (m) => { fail += 1; console.log('✗ ' + m); };

const bundleName = (read('index.html').match(/app\.bundle\.[0-9a-f]+\.js/) || [])[0];
if (!bundleName) { bad('مفيش اسم حزمة في index.html'); process.exit(1); }
const bundle = read(bundleName);
const index = read('index.html');
const sw = existsSync(new URL('sw.js', root)) ? read('sw.js') : '';
const haystack = bundle + '\n' + index + '\n' + sw;

// ١) كل chunk على القرص لازم يكون مستورد
const chunks = files.filter((f) => /^chunk-.*\.js$/.test(f));
const orphans = chunks.filter((f) => !haystack.includes(f));
if (orphans.length) {
  const bytes = orphans.reduce((a, f) => a + read(f).length, 0);
  bad(`${orphans.length} chunk يتيم (${bytes} بايت): ${orphans.slice(0, 8).join(' · ')}`);
} else {
  ok(`كل الـchunks مستوردة (${chunks.length})`);
}

// ٢) حزمة واحدة بس على القرص (القديمة كانت بتتجمع مع كل رفعة)
const bundles = files.filter((f) => /^app\.bundle\.[0-9a-f]+\.js$/.test(f));
if (bundles.length > 1) bad(`فيه ${bundles.length} حزمة على القرص: ${bundles.join(' · ')}`);
else ok('حزمة واحدة على القرص');

// ٣) الحجم المنشور (حزمة + chunks) وحجم المصادر — عشان أي زيادة تبان في التقرير
// ٤) تقرير الحجم — عشان أي زيادة تبان
const shipped = read(bundleName).length + chunks.reduce((a, f) => a + read(f).length, 0);
const sources = files.filter((f) => f.endsWith('.js') && !/^(chunk-|app\.bundle)/.test(f)).reduce((a, f) => a + read(f).length, 0);
console.log(`   اللي المتصفح بيحمّله: ${shipped} بايت (حزمة ${read(bundleName).length} + ${chunks.length} chunk)`);
console.log(`   المصادر على القرص: ${sources} بايت`);

if (fail) { console.error(`✗ ${fail} مشكلة في ملفات الرفعة`); process.exit(1); }
console.log('✓ الرفعة مفيهاش ملفات يتيمة');
