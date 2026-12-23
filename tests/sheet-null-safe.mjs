// «عكس» دفعة كان بيفقع الشاشة: Cannot set properties of null (setting 'disabled')
// لأن الهاندلر كان بيعيد querySelector جوه نفسه، ولما الشيت يتشال بيرجع null.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

let pass = 0;
const ok = (n, f) => { f(); pass++; console.log('  ✓ ' + n); };
const src = readFileSync(new URL('../app.js', import.meta.url), 'utf8');

ok('askSheet بيمسك مراجع الأزرار مرة واحدة', () => {
  const i = src.indexOf('function askSheet(');
  const body = src.slice(i, i + 1600);
  assert.ok(/const okBtn = sheet\.querySelector\('#askOk'\);/.test(body), 'مفيش مرجع محفوظ لزرار الحفظ');
  assert.ok(/if \(okBtn\) okBtn\.onclick/.test(body), 'الهاندلر مش محمي');
  assert.ok(!/const btn = sheet\.querySelector\('#askOk'\);\s*\n\s*btn\.disabled/.test(body), 'لسه بيعيد الاستعلام ويكتب على null');
});

ok('amountSheet كمان ما بيكتبش على null', () => {
  const i = src.indexOf('function amountSheet(');
  const body = src.slice(i, i + 3200);
  assert.ok(/if \(btn\) btn\.disabled = true;/.test(body), 'لسه بيكتب على زرار ممكن يكون null');
  assert.ok(/if \(btn\) btn\.disabled = false;/.test(body), 'لسه بيكتب على زرار ممكن يكون null في الفشل');
});

console.log(`\n✓ ${pass} اختبار ناجح (الشيتات ما بتفقعش)`);
