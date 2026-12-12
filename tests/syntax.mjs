// فحص صياغة حقيقي: الملفات بتتقرأ كـ ES module زي ما المتصفح بيقراها.
// (node --check لوحده مابيكشفش خطأ زي ${t('x')} جوه نص مقتبس بعلامة واحدة)
import { execFileSync } from 'node:child_process';
import { readdirSync, copyFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

let pass = 0;
const fails = [];
const ok = (c, n, x = '') => { if (c) pass++; else fails.push(n + (x ? ' — ' + x : '')); };

const files = readdirSync(new URL('..', import.meta.url))
  .filter((f) => f.endsWith('.js'))
  .sort();

ok(files.length > 30, 'عدد الملفات', String(files.length));
// بننسخ الملف بامتداد .mjs عشان node يقراه كـ module زي المتصفح
const dir = mkdtempSync(join(tmpdir(), 'warsha-syntax-'));
for (const f of files) {
  try {
    const tmp = join(dir, f.replace(/\.js$/, '.mjs'));
    copyFileSync(new URL('../' + f, import.meta.url).pathname, tmp);
    execFileSync(process.execPath, ['--check', tmp], { stdio: 'pipe' });
    pass++;
  } catch (e) {
    const msg = String(e.stderr || e.message).split('\n').filter((l) => l.trim()).slice(-2).join(' ');
    fails.push('صياغة غلط في ' + f + ': ' + msg);
  }
}

if (fails.length) {
  console.error(`\n✗ ${fails.length} اختبار فشل من ${pass + fails.length}`);
  for (const x of fails) console.error('  - ' + x);
  process.exit(1);
}
console.log(`✓ ${pass} اختبار ناجح (صياغة الملفات)`);
