// الورق بيتقص: محاذاة الكانفس لازم تتظبط بعد ما المقاس يتحدد، والمبالغ على الشمال
// لازم تتحاذى يسار — وإلا بتطلع برة الصورة والعميل بياخد ورقة ناقصة.
import { readFileSync } from 'node:fs';

let pass = 0;
const fails = [];
const ok = (c, n, x = '') => { if (c) pass++; else fails.push(n + (x ? ' — ' + x : '')); };

const share = readFileSync(new URL('../share.js', import.meta.url), 'utf8');
const thermal = readFileSync(new URL('../thermal.js', import.meta.url), 'utf8');

const iResize = share.indexOf('cv.width = W');
const iAlign = share.indexOf("ctx.textAlign = 'right'");
ok(iResize >= 0, 'share.js بيحدد مقاس الصورة');
ok(iAlign > iResize, 'محاذاة صورة المشاركة بعد المقاس', `${iAlign} > ${iResize}`);

const iThermalResize = thermal.indexOf('cv.width = dots');
const iThermalAlign = thermal.indexOf("ctx.textAlign = 'right'");
ok(iThermalAlign > iThermalResize, 'محاذاة الإيصال بعد المقاس');

// كل مبلغ على الإيصال بيتحاذى يسار
ok(/ctx\.textAlign = 'left'/.test(thermal), 'الإيصال بيحاذي المبالغ يسار');
const bad = thermal.split('\n').filter((l) => /ctx\.fillText\(egp\(/.test(l) && /\bpad,/.test(l));
ok(bad.length === 0, 'مفيش مبلغ مرسوم يمين عند pad', bad.join(' / '));

if (fails.length) {
  console.error(`\n✗ ${fails.length} اختبار فشل من ${pass + fails.length}`);
  for (const f of fails) console.error('  - ' + f);
  process.exit(1);
}
console.log(`✓ ${pass} اختبار ناجح (محاذاة الورق)`);
