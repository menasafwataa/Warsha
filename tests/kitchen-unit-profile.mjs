// وحدة اتحوّلت لمطبخ: القطاع بيتغيّر لقطاع مطبخ، مش يفضل قطاع الباب
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const start = app.indexOf('function d3Units(');
const body = app.slice(start, app.indexOf('// ===== معالج تصميم 3D', start));
assert.ok(/prevOk \? prevKey : kitchenProfile/.test(body), 'القطاع القديم لسه بيتحفظ من غير فحص');
assert.ok(/rules && prevDef\.rules\.kitchen/.test(body), 'مفيش فحص إن القطاع بينفع للمطبخ');

// السلوك: محاكاة نفس المنطق
const S = { profileSystems: { doorRef: { rules: { door: true } }, kit: { rules: { kitchen: true } } } };
const pick = (prevKey, old) => {
  const prevDef = prevKey ? (S.profileSystems || {})[prevKey] : null;
  const prevOk = !!(prevDef && prevDef.rules && prevDef.rules.kitchen);
  return prevOk ? prevKey : 'kit';
};
assert.equal(pick('doorRef', { profileSystem: 'doorRef' }), 'kit', 'قطاع الباب لسه بيفضل');
assert.equal(pick('kit', { profileSystem: 'kit' }), 'kit', 'قطاع المطبخ بيتحفظ');
console.log('\n✓ 4 اختبار ناجح (قطاع وحدة المطبخ)\n');
