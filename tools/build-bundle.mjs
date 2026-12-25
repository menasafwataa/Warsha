// حزمة واحدة بدل ~١٢٥ موديول: أول فتح كان بيعمل سلسلة رحلات شبكة (كل موديول
// مستني اللي بيستورده). الحزمة بتخلّيه طلب واحد. الموديولات زي ما هي للتطوير.
import { build } from 'esbuild';
import { statSync } from 'node:fs';

const out = 'app.bundle.js';
const t0 = Date.now();
await build({
  entryPoints: ['app.js'],
  bundle: true,
  format: 'esm',
  target: 'es2020',
  // splitting مقصود: الكتالوج (٤٦٠ كيلو) بيتحمّل لما تفتح شاشته بس، فمش بيدخل في أول تحميل.
  // اللي باظ (٢٥ ديسمبر) مش التقسيم: ملف chunk اتكوميت أصفار وعاش ١٤ نسخة محدش شافه.
  // الحل بوابة: tools/verify-release.mjs قبل الرفع + tools/verify-live.mjs بعده،
  // بيفشلوا لو أي ملف فيه بايت صفر أو استيراد مش موجود. متشيلهاش.
  outdir: '.',
  entryNames: 'app.bundle',
  chunkNames: 'chunk-[hash]',
  splitting: true,
  minify: true,
  legalComments: 'none',
  logLevel: 'warning'
});
const kb = (statSync(out).size / 1024).toFixed(0);
console.log(`✓ ${out} — ${kb} كيلو · ${Date.now() - t0} مللي`);

// بوابة النسخة: رقم واحد ومصدر واحد. لو index.html (const V) و version.json و sw.js
// اختلفوا، البناء بيفشل بدل ما ينشر رقمين لنفس النسخة.
{
  const { readFileSync } = await import('node:fs');
  const idx = readFileSync('index.html', 'utf8');
  const vIdx = (idx.match(/const V = '(\d+)'/) || [])[1] || '';
  const vJson = (JSON.parse(readFileSync('version.json', 'utf8')) || {}).version || '';
  const sw = readFileSync('sw.js', 'utf8');
  const vSw = (sw.match(/sanaie-v(\d+)/) || [])[1] || '';
  const vBuild = (readFileSync(out, 'utf8').match(/__BUILD__\s*=\s*["']v(\d+)["']/) || [])[1] || '';
  const all = [vIdx, String(vJson), vSw, vBuild];
  if (!vIdx || new Set(all).size !== 1) {
    console.error(`✗ رقم النسخة مش واحد: index=${vIdx} version.json=${vJson} sw=${vSw} bundle=${vBuild}`);
    process.exit(1);
  }
  console.log(`✓ رقم النسخة واحد في الأربعة: v${vIdx}`);
}
