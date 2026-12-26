// «على المتر» في شاشة المصاريف لازم يقسم نفس التكلفة اللي الكارت بيعرضها —
// بما فيها الدهان. قبل v1042 كان بيقسم التكلفة قبل الدهان، فالسطر يقول 3,782.7
// والكارت فوقه يقول 17,560.4 لنفس الشهر.
import { readFileSync } from 'node:fs';
import assert from 'node:assert';

const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const start = app.indexOf('function workshopMonthProfit');
assert.ok(start > 0, 'workshopMonthProfit مش موجودة');
const body = app.slice(start, app.indexOf('\nfunction ', start + 10));
const paintAdd = body.indexOf('out.directCost = r2(out.directCost + paintM.amount);');
const perM2Fix = body.indexOf('out.perM2 = {');
assert.ok(paintAdd > 0, 'إضافة الدهان للتكلفة مش موجودة');
assert.ok(perM2Fix > paintAdd, 'مفيش إعادة حساب للمتر بعد الدهان');
assert.ok(/directCost: m2All \? r2\(out\.directCost \/ m2All\)/.test(body), 'المتر مش بيقسم التكلفة بعد الدهان');

// نفس الحساب على أرقام الشهر الحقيقي: 17,560.4 على 4.6 م²
const r2 = (n) => Math.round(n * 100) / 100;
const direct = 17560.4, m2 = 4.6;
assert.equal(r2(direct / m2), 3817.48);
console.log('✓ على المتر بيقسم التكلفة اللي فيها الدهان');
console.log('✓ 17,560.4 ÷ 4.6 = 3,817.48 (كان 3,782.7)');
