// عناوين الشاشات بالإنجليزي: كل عنوان مكتوب في setHeader له ترجمة hdr: في القاموس.
import fs from 'node:fs';
import assert from 'node:assert/strict';

const app = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const i18n = fs.readFileSync(new URL('../i18n.js', import.meta.url), 'utf8');
let pass = 0;
const ok = (n, f) => { f(); pass += 1; console.log('  ✓ ' + n); };

const titles = [...new Set([...app.matchAll(/setHeader\('([^']+)'/g)].map((m) => m[1]))];

ok('setHeader بيترجم العنوان في الإنجليزي', () => {
  assert.ok(/const hdrKey = 'hdr:' \+ title;/.test(app), 'مفيش ترجمة للعنوان');
  assert.ok(/hdrTr === hdrKey \? title : hdrTr/.test(app), 'مفيش رجوع للعربي لو الترجمة ناقصة');
});

ok('كل عنوان له ترجمة إنجليزي', () => {
  const missing = titles.filter((x) => !i18n.includes(`'hdr:${x}':`));
  assert.deepEqual(missing, [], 'عناوين من غير ترجمة: ' + missing.join(' · '));
});

ok('مفيش ترجمة فاضية', () => {
  const empty = [...i18n.matchAll(/'hdr:([^']+)':\s*''/g)].map((m) => m[1]);
  assert.deepEqual(empty, [], 'ترجمات فاضية: ' + empty.join(' · '));
});

console.log(`\n✓ ${pass} اختبار ناجح (عناوين بالإنجليزي: ${titles.length} عنوان)`);
