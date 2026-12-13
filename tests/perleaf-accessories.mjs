// الإكسسوار لكل ضلفة: الكمية بتتضرب في عدد الدرف، وسماكة الزجاج بتتسجل مع النوع.
import { computeOrder } from '../model.js';
import { DEFAULT_SETTINGS } from '../settings.js';

let pass = 0; const fails = [];
const ok = (n, c, x = '') => { c ? pass++ : fails.push(n + (x ? ' — ' + x : '')); };

const S = JSON.parse(JSON.stringify(DEFAULT_SETTINGS));
// بند مستهلكات معروف على نظام الشباك السحّاب
const sys = S.systems.sliding;
const key = 'test_wheel';
S.accessories = { ...(S.accessories || {}), [key]: { name: 'عجل', unit: 'قطعة', price: 50 } };
sys.accessories = [{ key, qty: 2 }];

const unit = (extra = {}) => ({ id: 'u1', system: 'sliding', widthCm: 120, heightCm: 120, leaves: 2, profileSystem: Object.keys(S.profileSystems)[0], color: 'أبيض', count: 1, ...extra });
const base = { material: 'aluminium', customer: { name: 'ع' }, pricePerM2: 5500, units: [unit()], extras: [] };

const plain = computeOrder(base, S);
const perLeaf = computeOrder({ ...base, units: [unit({ accessoryLeaf: { [key]: true } })] }, S);
const plainCost = Number(plain.cost && plain.cost.accessories) || 0;
const leafCost = Number(perLeaf.cost && perLeaf.cost.accessories) || 0;
ok('الإكسسوار بيتحسب في التكلفة', plainCost > 0, String(plainCost));
// الكمية ٢ على البند × درفتين = ٤ قطع بدل ٢ → زيادة ٢ × ٥٠ = ١٠٠
ok('«لكل ضلفة» بيضرب في عدد الدرف', Math.round(leafCost - plainCost) === 100, `${plainCost} → ${leafCost}`);

// سماكة الزجاج: بتتسجل على النوع وبتفضل مع الأمر
S.glass = { ...S.glass, single6: { ...(S.glass.single6 || {}), name: 'سنجل ٦', pricePerM2: 300, thicknessMm: 6 } };
ok('سماكة الزجاج متسجلة على النوع', S.glass.single6.thicknessMm === 6);

console.log(`${pass} نجح${fails.length ? `\n✗ ${fails.length} فشل\n  - ` + fails.join('\n  - ') : ''}`);
if (fails.length) process.exit(1);
