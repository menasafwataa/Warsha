// «2. الشكل ✓» لازم تترجم — علامة الصح بتلزق في النص
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const src = readFileSync(new URL('../en-extra.js', import.meta.url), 'utf8');
assert.ok(/const bare = trimmed\.replace\(\/\\s\*✓\\s\*\/g, ' '\)\.trim\(\)/.test(src), 'مفيش تنضيف لعلامة الصح');
assert.ok(/node\.nodeValue = raw\.replace\(key, en\)/.test(src), 'الاستبدال مش على المفتاح الصح');
assert.ok(src.includes("'2. الشكل': '2. Shape'"), 'مفتاح الخطوة التانية ناقص');
assert.ok(src.includes("'4. الزجاج واللون': '4. Glass and colour'"), 'مفتاح الخطوة الرابعة ناقص');
console.log('\n✓ 4 اختبار ناجح (لابل الخطوات بعلامة الصح)\n');
