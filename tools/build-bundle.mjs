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
  // splitting: الكتالوج (٤٦٠ كيلو) بقى chunk منفصل بيتحمّل لما تفتح شاشته بس،
  // فمش بيدخل في أول تحميل للبرنامج.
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
