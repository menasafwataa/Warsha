// طلب شراء المورد: زجاج بالمتر + إكسسوار ناقص بس، والسعر الناقص يفضل «مش معروف».
import { supplyRequest } from '../accessories.js';

let pass = 0; const fails = [];
const ok = (n, c, x = '') => { c ? pass++ : fails.push(n + (x ? ' — ' + x : '')); };

const full = supplyRequest({
  orderId: 'o1',
  needs: { rows: [
    { name: 'عجل', code: 'W1', short: 4, unit: 'قطعة', price: 50 },
    { name: 'كالون', code: 'L1', short: 0, unit: 'قطعة', price: 80 },
    { name: 'مفصلة', code: 'H1', short: 6, unit: 'قطعة', price: 0 }
  ] },
  glass: { byType: [{ name: 'سنجل ٦', areaM2: 3.24 }, { name: 'دوبل ٦', areaM2: 0 }] }
});

ok('الزجاج المطلوب اتطلب', full.lines.some((l) => l.kind === 'glass' && l.qty === 3.24), JSON.stringify(full.lines[0]));
ok('الزجاج الفاضي مش بيتطلب', !full.lines.some((l) => l.kind === 'glass' && l.name === 'دوبل ٦'));
ok('الإكسسوار المتاح مش بيتطلب', !full.lines.some((l) => l.name === 'كالون'));
ok('الناقص بيتطلب بكميته', (full.lines.find((l) => l.name === 'عجل') || {}).qty === 4);
ok('بند سعره مش مسجل = سعر مش معروف', full.total === null, String(full.total));
ok('وفيه ملاحظة توضح كده', /مش مسجل/.test(full.note));

const priced = supplyRequest({ orderId: 'o2', needs: { rows: [{ name: 'عجل', short: 2, unit: 'قطعة', price: 50 }] }, glass: { byType: [] } });
ok('لما كل الأسعار موجودة الإجمالي بيتحسب', priced.total === 100, String(priced.total));
ok('الطلب مربوط بالأمر', priced.orderId === 'o2');

console.log(`${pass} نجح${fails.length ? `\n✗ ${fails.length} فشل\n  - ` + fails.join('\n  - ') : ''}`);
if (fails.length) process.exit(1);
