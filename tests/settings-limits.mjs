// خانات حدود المقاسات السبعة: كل حد بيتقال، ومفيش رقم بيتقبل في السكوت.
import assert from 'node:assert';
import { settingsLimitProblem } from '../settings.js';

const f = (o) => ({ get: (k) => (k in o ? o[k] : '') });

assert.equal(settingsLimitProblem(f({})), null, 'كله فاضي = مسموح');
assert.equal(settingsLimitProblem(f({ limMinSashW: '400', limMaxSashW: '1200' })), null, 'قيم سليمة اتقال عليها غلط');
assert.ok(/أقل عرض درفة/.test(settingsLimitProblem(f({ limMinSashW: '0' }))), 'صفر ما اتقالش عليه حد');
assert.ok(/أكبر عرض درفة/.test(settingsLimitProblem(f({ limMaxSashW: '99999' }))), 'رقم كبير عدّى في السكوت');
assert.ok(/أقل ارتفاع درفة/.test(settingsLimitProblem(f({ limMinSashH: '-5' }))), 'رقم سالب عدّى');
assert.ok(/أقصى عدد درف/.test(settingsLimitProblem(f({ limMaxLeaves: '2.5' }))), 'عدد درف عشري عدّى');
assert.ok(/أقصى عدد درف/.test(settingsLimitProblem(f({ limMaxLeaves: '40' }))), 'عدد درف أكبر من الحد عدّى');
assert.ok(/عرض الدرفة/.test(settingsLimitProblem(f({ limMinSashW: '1500', limMaxSashW: '1000' }))), 'أقل أكبر من أكبر عدّى');
assert.ok(/ارتفاع الدرفة/.test(settingsLimitProblem(f({ limMinSashH: '1500', limMaxSashH: '1000' }))), 'أقل أكبر من أكبر (ارتفاع) عدّى');
assert.ok(/لازم رقم/.test(settingsLimitProblem(f({ limMinFrame: 'abc' }))), 'نص مش رقم عدّى');
assert.ok(/أقل طول باقة/.test(settingsLimitProblem(f({ minOffcutCm: '5000' }))), 'باقة طويلة جداً عدّت');
console.log('✓ اختبارات حدود المقاسات ناجحة');
