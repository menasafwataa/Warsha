// الشيت ما يتفتحش مرتين، وكل الشيتات تتقفل بعد الحفظ.
import fs from 'node:fs';
import assert from 'node:assert/strict';

const app = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');
let pass = 0;
const ok = (n, f) => { f(); pass += 1; console.log('  ✓ ' + n); };

ok('دوسة تانية على «تسجيل دفعة» ما تفتحش شيت تاني', () => {
  assert.ok(/if \(document\.querySelector\('\.sheet'\)\) return;/.test(app), 'مفيش حماية من فتح شيتين');
});

ok('بعد الحفظ كل الشيتات تتقفل', () => {
  assert.ok(/document\.querySelectorAll\('\.sheet'\)\.forEach\(\(el\) => el\.remove\(\)\);\s*\n\s*toast\(isChq/.test(app), 'الشيت اللي تحت بيفضل مفتوح');
});

console.log(`\n✓ ${pass} اختبار ناجح (شيت التحصيل مرة واحدة)`);
