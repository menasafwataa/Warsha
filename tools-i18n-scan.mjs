// عدّاد النصوص العربية المكتوبة جوه كود الشاشات (مش في i18n.js).
// بيستخدمه tests/i18n-coverage.mjs كـ«سقف» بينزل مع كل رفعة، وأي زيادة بتفشل الاختبار.
import { readFileSync, readdirSync } from 'node:fs';

export const SCREEN_FILES = ['app.js'];

const ARABIC = /[\u0600-\u06FF]/;
const IGNORE_LINE = /^\s*(\/\/|\*|\/\*)/;

/** بيستخرج النصوص العربية من سطور الكود (مش الكومنتات). */
export function arabicLiterals(src) {
  const out = [];
  const lines = src.split('\n');
  lines.forEach((line, i) => {
    if (IGNORE_LINE.test(line)) return;
    const noComment = line.replace(/\/\/.*$/, '');
    const re = /'([^'\\]*(?:\\.[^'\\]*)*)'|"([^"\\]*(?:\\.[^"\\]*)*)"|`([^`\\]*(?:\\.[^`\\]*)*)`/g;
    let m;
    while ((m = re.exec(noComment))) {
      const text = m[1] ?? m[2] ?? m[3] ?? '';
      if (ARABIC.test(text)) out.push({ line: i + 1, text: text.slice(0, 80) });
    }
  });
  return out;
}

export function scanFile(path) {
  return arabicLiterals(readFileSync(path, 'utf8'));
}

if (process.argv[1] && process.argv[1].endsWith('tools-i18n-scan.mjs')) {
  let total = 0;
  for (const f of SCREEN_FILES) {
    const hits = scanFile(f);
    total += hits.length;
    console.log(`${f}: ${hits.length}`);
    if (process.argv.includes('--list')) for (const h of hits.slice(0, 60)) console.log(`  ${h.line}: ${h.text}`);
  }
  console.log('TOTAL', total);
}
