// أول فتح: الموديولات التقيلة بتتجاب بالتوازي مع app.js (modulepreload)،
// ولازم الرابط يطابق اللي app.js بيستورده بالحرف — وإلا بيحصل تحميل مكرر.
import fs from 'node:fs';
import assert from 'node:assert/strict';

const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const app = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');
let pass = 0;
const ok = (n, f) => { f(); pass += 1; console.log('  ✓ ' + n); };

const preloads = [...html.matchAll(/rel="modulepreload" href="\.\/([^"?]+)(\?[^"]*)?"/g)].map((m) => ({ file: m[1], q: m[2] || '' }));

ok('الموديولات التقيلة متحمّلة مقدمًا', () => {
  const files = preloads.map((p) => p.file);
  for (const f of ['i18n.js', 'market-catalog.js', 'design.js']) {
    assert.ok(files.includes(f), f + ' مش متحمّل مقدمًا');
  }
});

ok('الروابط مطابقة للاستيراد بالحرف (مفيش تحميل مكرر)', () => {
  // الموديول ممكن يكون مستورد من app.js أو من موديول تاني أو dynamically — المهم الاسم نفسه
  const all = fs.readdirSync(new URL('..', import.meta.url)).filter((f) => f.endsWith('.js'));
  const sources = all.map((f) => fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8')).join('\n');
  for (const p of preloads) {
    if (p.file === 'app.js' || p.file === 'app.bundle.js') continue;
    const name = p.file.replace('.', '\\.');
    assert.ok(new RegExp(`'\\./${name}'`).test(sources), p.file + ' مش مستورد بالشكل ده في أي ملف');
    assert.equal(p.q, '', p.file + ' عليه رقم نسخة — الاستيراد من غيره فبيتحمّل مرتين');
  }
});

ok('الحزمة بتتحمّل برقم نسخة، والموديولات لسه موجودة كخطة بديلة', () => {
  const a = preloads.find((p) => p.file === 'app.bundle.js');
  assert.ok(a && /^\?v=\d+$/.test(a.q), 'الحزمة مش برقم نسخة');
  assert.ok(/import\('\.\/app\.js\?v=' \+ V \+ q\)/.test(html), 'مفيش رجوع للموديولات لو الحزمة فشلت');
});

console.log(`\n✓ ${pass} اختبار ناجح (تحميل أول مرة)`);
