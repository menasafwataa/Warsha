// سعر الألوان السادة يغلب سعر اللون للتلاتة بس (أبيض · أسود · رصاصي)، وأي لون تاني سعره المسجل يفضل.
import { finishPrice, inheritsPlainPrice, setPlainPrice } from '../finishes.js';
const eq = (l, g, e) => { if (JSON.stringify(g) !== JSON.stringify(e)) { console.log('FAIL', l, g, e); process.exit(1); } };
const S = { profileSystems: { ps1: { name: 'PS1', plainPricePerM2: 1000, finishes: [
  { key: 'white', name: 'أبيض', pricePerM2: 25, kind: 'plain' },
  { key: 'black', name: 'أسود', pricePerM2: 0, kind: 'plain' },
  { key: 'grey', name: 'رصاصي', pricePerM2: 0, kind: 'plain' },
  { key: 'red', name: 'أحمر', pricePerM2: 500, kind: 'special' },
  { key: 'blue', name: 'أزرق', pricePerM2: 0, kind: 'special' },
  { key: 'silver', name: 'فضي', pricePerM2: 0, kind: 'plain' }
] } } };
eq('white-plain-wins', finishPrice(S, 'ps1', 'أبيض'), 1000);
eq('black-plain', finishPrice(S, 'ps1', 'أسود'), 1000);
eq('grey-plain', finishPrice(S, 'ps1', 'رصاصي'), 1000);
eq('red-keeps-own', finishPrice(S, 'ps1', 'أحمر'), 500);
eq('blue-unpriced', finishPrice(S, 'ps1', 'أزرق'), null);
eq('silver-not-in-three', finishPrice(S, 'ps1', 'فضي'), null);
eq('diacritics', inheritsPlainPrice('أبيـض'), true);
eq('no-hamza', inheritsPlainPrice('اسود'), true);
eq('yaa', inheritsPlainPrice('رصاصى'), true);
eq('red-not', inheritsPlainPrice('أحمر'), false);
const S2 = JSON.parse(JSON.stringify(S)); S2.profileSystems.ps1.plainPricePerM2 = 0;
eq('no-plain-white-own', finishPrice(S2, 'ps1', 'أبيض'), 25);
setPlainPrice(S2, 'ps1', 800); eq('after-set', finishPrice(S2, 'ps1', 'أبيض'), 800);
console.log('ok');
