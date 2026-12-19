// ورقة الرول: كروم بيرفض `size: 80mm auto` (الجزء التاني لازم يكون مقاس) وبيسقط القاعدة،
// فالورقة كانت بتطلع Letter والإيصال عمود صغير في الركن.
import fs from 'node:fs';
import assert from 'node:assert/strict';

const src = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');
let pass = 0;
const ok = (n, f) => { f(); pass += 1; console.log('  ✓ ' + n); };

ok('مفيش `auto` في مقاس الورقة', () => {
  assert.equal(/size:\s*\d+mm\s+auto/.test(src), false, 'لسه فيه size: <mm> auto');
});

ok('٨٠ مللي بمقاسين', () => {
  assert.ok(/size: 80mm 200mm/.test(src), 'مفيش مقاس كامل لرول ٨٠');
});

ok('٥٨ مللي بمقاسين', () => {
  assert.ok(/size: 58mm 200mm/.test(src), 'مفيش مقاس كامل لرول ٥٨');
});

ok('الهوامش زي ما هي', () => {
  assert.ok(/size: 80mm 200mm; margin: 3mm;/.test(src), 'هامش ٨٠ اتغيّر');
  assert.ok(/size: 58mm 200mm; margin: 2mm;/.test(src), 'هامش ٥٨ اتغيّر');
});

console.log(`\n✓ ${pass} اختبار ناجح (مقاس ورقة الرول)`);
