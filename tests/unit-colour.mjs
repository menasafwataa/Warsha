// لون الوحدة في 3D: اللون اللي المستخدم اختاره لازم يوصل للراسم.
import { unitColorOf } from '../view3d.js';
let pass = 0; const fails = [];
const ok = (c, n, x = '') => { if (c) pass++; else fails.push(n + (x ? ' — ' + x : '')); };
const S = { profileSystems: { ps1: { finishes: [
  { name: 'أبيض', hex: '#f2f2f2' }, { name: 'أسود', hex: '#2b2b2b' }, { name: 'رصاصي', hex: '#9aa3a8' }, { name: 'بني', hex: '#6b4423' }
] } } };
const eq = (a, b) => a.length === b.length && a.every((v, i) => Math.round(v) === b[i]);

ok(eq(unitColorOf({ profileSystem: 'ps1', color: 'أبيض' }, S), [242, 242, 242]), 'أبيض');
ok(eq(unitColorOf({ profileSystem: 'ps1', color: 'أسود' }, S), [43, 43, 43]), 'أسود');
ok(eq(unitColorOf({ profileSystem: 'ps1', color: 'بني' }, S), [107, 68, 35]), 'بني');
ok(eq(unitColorOf({ profileSystem: 'ps1', color: 'رمادي' }, S), [154, 163, 168]), 'رمادي = رصاصي');
ok(eq(unitColorOf({ profileSystem: 'ps1', color: 'أحمر' }, S), [201, 206, 212]), 'لون مش في القايمة بيرجع للون القطاع');
ok(eq(unitColorOf({ profileSystem: 'ps1' }, S), [201, 206, 212]), 'من غير لون = لون القطاع');
ok(eq(unitColorOf({ colorHex: '#ff0000' }, S), [255, 0, 0]), 'hex مباشر بيفوز');
ok(eq(unitColorOf({ colourRef: { hex: '#00ff00' } }, S), [0, 255, 0]), 'hex من نسخة الكتالوج');
// لونين مختلفين لازم يدّوا لونين مختلفين — ده جوهر البج
const a = unitColorOf({ profileSystem: 'ps1', color: 'أبيض' }, S);
const b = unitColorOf({ profileSystem: 'ps1', color: 'أسود' }, S);
ok(!eq(a, b), 'اللونين المختلفين مش نفس اللون');

console.log(`\n${fails.length ? '✗' : '✓'} ${pass} اختبار ناجح${fails.length ? ` — ${fails.length} فشل` : ''} (لون الوحدة)`);
for (const x of fails) console.log('  - ' + x);
process.exit(fails.length ? 1 : 0);
