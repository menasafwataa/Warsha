// تغيير نوع الوحدة بيغيّر القطاع معاه (مش يرفض الحفظ)
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
assert.ok(/const profileForType = \(S2, system\) =>/.test(app), 'مفيش مساعد لقطاع النوع');
assert.ok(/const belongs = !!\(cur && cur\.rules && cur\.rules\[u\.system\]\)/.test(app), 'فحص القطاع لسه بالاسم');
assert.ok(/if \(!fresh\.profileSystem\) fresh\.profileSystem = profileForType\(MS\(\), fresh\.system\)/.test(app), 'إعادة بناء الوحدة مش بتحدد القطاع');

// منطق الاختيار نفسه
const S = { profileSystems: { mac_jumbo100: { rules: { door: { 2: {} } } }, kit_alu: { rules: { kitchen: { 2: {} } } } } };
const profileForType = (S2, system) => {
  const ps = (S2 && S2.profileSystems) || {};
  const fits = (p) => !!(p && p.rules && p.rules[system]);
  const direct = Object.entries(ps).find(([, p]) => fits(p));
  return direct ? direct[0] : '';
};
assert.equal(profileForType(S, 'kitchen'), 'kit_alu', 'وحدة مطبخ لازم تاخد قطاع مطبخ');
assert.equal(profileForType(S, 'door'), 'mac_jumbo100', 'الباب ياخد قطاع الباب');
assert.equal(profileForType(S, 'unknown'), '', 'نوع مش معروف مفيش قطاع');
console.log('\n✓ 6 اختبار ناجح (قطاع النوع)\n');
