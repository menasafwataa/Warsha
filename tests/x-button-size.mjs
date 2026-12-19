// زراير ✕: مقاس لمس كفاية (>=34px) في كل الشاشات
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const css = readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
const block = css.slice(css.indexOf('.x {'), css.indexOf('.x {') + 260);
const w = Number((block.match(/min-width:\s*(\d+)px/) || [])[1]);
const h = Number((block.match(/min-height:\s*(\d+)px/) || [])[1]);
assert.ok(w >= 34 && h >= 34, `زرار ✕ لسه ${w}×${h}px`);
assert.ok(/\.unit-head \.x \{[^}]*min-height:\s*4[0-9]px/.test(css), 'زرار رأس الوحدة كبير');
console.log('\n✓ 2 اختبار ناجح (مقاس زرار المسح)\n');
