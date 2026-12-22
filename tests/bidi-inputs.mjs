// الخانة لازم تاخد اتجاهها من محتواها: العربي يبدأ من اليمين فما يتقصّش أوله.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const css = readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
assert.ok(/unicode-bidi:\s*plaintext/.test(css), 'قاعدة اتجاه الخانة ناقصة');
assert.ok(/input:not\(\[type="checkbox"\]\):not\(\[type="radio"\]\),\s*textarea\s*\{[^}]*unicode-bidi:\s*plaintext/.test(css), 'القاعدة مش على الخانات');
console.log('\n✓ 2 اختبار ناجح (اتجاه الخانة من محتواها)\n');
