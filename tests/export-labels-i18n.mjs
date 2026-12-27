// شاشة التصدير كانت بتعرض أسماء التقارير و«2 صف · 4 عمود» عربي في الوضع الإنجليزي.
// القاعدة: اسم التقرير من القاموس بمفتاحه، وأي تقرير جديد من غير مفتاح يقع على اسمه.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dictionary } from '../i18n.js';

const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const exp = readFileSync(new URL('../export.js', import.meta.url), 'utf8');
let pass = 0;
const ok = (n, f) => { f(); pass += 1; console.log('  ✓ ' + n); };

const ar = dictionary('ar');
const en = dictionary('en');
const keys = [...exp.matchAll(/^\s*push\('([A-Za-z]+)', '([^']*)'/gm)].map((m) => ({ key: m[1], name: m[2] }));

ok('لقينا تقارير التصدير', () => {
  assert.ok(keys.length >= 15, `عدد التقارير قليل: ${keys.length}`);
});

ok('كل تقرير ليه مفتاح في القاموس بالعربي والإنجليزي', () => {
  const missing = [];
  for (const { key } of keys) {
    const k = 'exp.ds.' + key;
    if (!ar[k]) missing.push('ar:' + k);
    if (!en[k]) missing.push('en:' + k);
  }
  assert.deepEqual([...new Set(missing)], [], 'مفاتيح ناقصة: ' + [...new Set(missing)].join(', '));
});

ok('اسم التقرير في القاموس العربي زي اسمه في export.js', () => {
  const diff = [];
  for (const { key, name } of keys) {
    const v = ar['exp.ds.' + key];
    if (v && v !== name) diff.push(`${key}: «${v}» ≠ «${name}»`);
  }
  assert.deepEqual(diff, [], diff.join(' · '));
});

ok('الشاشة بتاخد الاسم من القاموس مش من export.js على طول', () => {
  assert.ok(/const dsName = \(d\) =>/.test(app), 'مفيش dsName');
  assert.ok(/esc\(dsName\(d\)\)/.test(app), 'الكارت لسه بيعرض d.name');
});

ok('عدّاد الصفوف/الأعمدة من القاموس بمفرد وجمع', () => {
  assert.ok(/exp\.rowOne/.test(app) && /exp\.colMany/.test(app), 'العدّاد مش من القاموس');
  assert.ok(!/\$\{esc\(d\.rows\.length\)\} صف ·/.test(app), 'لسه فيه «صف · عمود» مكتوب في الشاشة');
  assert.equal(en['exp.rowOne'], 'row');
  assert.equal(en['exp.rowMany'], 'rows');
  assert.equal(en['exp.colOne'], 'column');
  assert.equal(en['exp.colMany'], 'columns');
});

console.log(`\n${pass} tests passed`);
