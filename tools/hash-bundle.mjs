// بيعمل نسخة من الحزمة باسم فيه hash ويكتب الاسم الجديد في index.html وsw.js.
// السبب: حافة GitHub Pages خدمت app.bundle.js **مقطوع** (2,309,392 بدل 2,311,203)،
// واسم ثابت معناه إن الحافة تفضل تخدم نسخة قديمة/مقطوعة. الاسم المتغيّر بيكسر الكاش.
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, copyFileSync, readdirSync, unlinkSync } from 'node:fs';

const buf = readFileSync('app.bundle.js');
const h = createHash('md5').update(buf).digest('hex').slice(0, 8);
const out = `app.bundle.${h}.js`;
copyFileSync('app.bundle.js', out);

// نشيل النسخ القديمة اللي باسمها hash — كل نشر بيسيب ورا اللي قبله
for (const f of readdirSync('.')) {
  if (/^app\.bundle\.[0-9a-f]{8}\.js$/.test(f) && f !== out) { try { unlinkSync(f); } catch (e) { void e; } }
}

const idx = readFileSync('index.html', 'utf8');
writeFileSync('index.html', idx.replace(/app\.bundle(\.[0-9a-f]{8})?\.js/g, out));

const sw = readFileSync('sw.js', 'utf8');
writeFileSync('sw.js', sw.replace(/app\.bundle(\.[0-9a-f]{8})?\.js/g, out));

console.log(`✓ ${out} — ${buf.length} بايت`);
