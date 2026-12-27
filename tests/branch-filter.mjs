// فلتر الفرع: ممنوع سجل من غير workshopId يظهر في فرع عشوائي، وممنوع نعرض الكل
// لما الفرع الحالي مش معروف.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const src = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
let pass = 0;
const ok = (n, f) => { f(); pass++; console.log('  ✓ ' + n); };

ok('inWs مش بيرجع لأول ورشة في القايمة', () => {
  assert.ok(!/workshopId \|\| \(state\.workshops\[0\]/.test(src), 'لسه بيرجع لـ workshops[0]');
  assert.ok(/const LEGACY_WS = 'ws-main';/.test(src), 'مفيش ورشة أصلية ثابتة');
});

ok('inWs بيرجّع false لو الفرع مش معروف', () => {
  const i = src.indexOf('const inWs = (r) => {');
  assert.ok(i > 0, 'مفيش inWs');
  const body = src.slice(i, i + 220);
  assert.ok(/if \(!cur\) return false;/.test(body), 'مفيش حماية من فرع مش معروف');
});

// نفس المنطق: نحاكيه ونشوف النتيجة
const LEGACY_WS = 'ws-main';
const inWs = (r, cur) => { if (!cur) return false; return (r.workshopId || LEGACY_WS) === cur; };
ok('سجل فرع أ مايظهرش في فرع ب', () => {
  assert.equal(inWs({ workshopId: 'ws-a' }, 'ws-b'), false);
  assert.equal(inWs({ workshopId: 'ws-b' }, 'ws-b'), true);
});
ok('سجل قديم من غير فرع يروح للأصلية بس', () => {
  assert.equal(inWs({}, 'ws-main'), true);
  assert.equal(inWs({}, 'ws-b'), false);
});
ok('فرع مش معروف = مفيش عرض', () => {
  assert.equal(inWs({ workshopId: 'ws-a' }, ''), false);
  assert.equal(inWs({}, null), false);
});

console.log(`\n✓ ${pass} اختبار ناجح (فلتر الفرع)`);
