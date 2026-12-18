// اختبارات التكلفة والربح لكل أمر: المصنعية والإكسسوار جوه التكلفة، والربح «مش معروف» لما سعر ناقص.
// بتتشغل بـ: node tests/profit.mjs
import { computeOrder, emptyDraft, defaultUnit, orderRecord } from '../model.js';
import { DEFAULT_SETTINGS } from '../settings.js';

let pass = 0;
const fails = [];
const ok = (c, n, x = '') => { if (c) pass++; else fails.push(n + (x ? ' — ' + x : '')); };
const eq = (a, b, n) => ok(String(a) === String(b), n, `متوقع ${b}، طلع ${a}`);

const base = () => {
  const S = JSON.parse(JSON.stringify(DEFAULT_SETTINGS));
  S.accessories['كاوتش'].kgPerM = 0.15; // ورشة مضبوطة: وزن المتر متسجل
  S.profileSystems.mac_jumbo100.pricePerM = 500;         // سعر شراء القطاع
  S.pricing = { ...(S.pricing || {}), salePerM2: 900 };  // سعر البيع
  S.labour = { fabricationPerM2: 50, installPerM2: 40, paintPerM2: 0 };
  S.glass['سنجل 6'] = { ...(S.glass['سنجل 6'] || {}), name: 'سنجل 6', pricePerM2: 300 };
  return S;
};
const orderOf = (S) => ({
  ...emptyDraft(null, 'aluminium'),
  customer: { name: 'ع' },
  units: [{ ...defaultUnit(S, 'sliding'), widthCm: 150, heightCm: 100, count: 1, leaves: 2, profileSystem: 'mac_jumbo100' }]
});

// ===== ١) المصنعية جوه التكلفة، والربح = البيع − التكلفة =====
{
  const S = base();
  const q = computeOrder(orderOf(S), S);
  ok(q.cost.labour > 0, 'المصنعية داخلة التكلفة', String(q.cost.labour));
  ok(q.cost.known === true, 'التكلفة معروفة لما كل الأسعار متسجلة');
  ok(q.profit && q.profit.known === true, 'الربح معروف');
  const expected = Math.round((q.total - q.cost.total) * 100) / 100;
  eq(q.profit.amount, expected, 'الربح = البيع − التكلفة');
}

// ===== ٢) الإكسسوار بند تكلفة ظاهر =====
{
  const S = base();
  const q = computeOrder(orderOf(S), S);
  ok(q.cost.accessories >= 0, 'الإكسسوار بند في التكلفة');
  ok(typeof q.cost.total === 'number', 'إجمالي التكلفة رقم');
  const sum = q.cost.aluminium + q.cost.waste.amount + q.cost.sheets + q.cost.glass + q.cost.accessories + q.cost.labour + q.cost.wages + q.cost.extras;
  ok(Math.abs(sum - q.cost.core) < 1.5, 'التكلفة الأساسية = مجموع بنودها', `${sum} vs ${q.cost.core}`);
}

// ===== ٣) أجرة مصنعية مش متسجلة = التكلفة ناقصة والربح «مش معروف» (مش صفر) =====
{
  const S = base();
  S.labour = { fabricationPerM2: null, installPerM2: null, paintPerM2: null };
  const q = computeOrder(orderOf(S), S);
  eq(q.cost.known, false, 'التكلفة مش معروفة');
  ok(q.cost.missing.some((m) => /مصنعية/.test(m)), 'الناقص بيقول مصنعية', q.cost.missing.join(' · '));
  ok(q.profit.amount === null, 'الربح null مش صفر', String(q.profit.amount));
  eq(q.profit.known, false, 'الربح مش معروف');
  ok(q.profit.missing.length > 0, 'سبب النقص موجود');
}

// ===== ٤) سعر شراء القطاع مش متسجل = الربح مش معروف =====
{
  const S = base();
  S.profileSystems.mac_jumbo100.pricePerM = 0;
  S.profileSystems.mac_jumbo100.pricePerKg = null;
  const q = computeOrder(orderOf(S), S);
  eq(q.cost.known, false, 'قطاع من غير سعر شراء = تكلفة مش معروفة');
  ok(q.profit.amount === null, 'الربح مش معروف');
}

// ===== ٥) الأمر المحفوظ بيحفظ التكلفة والربح ومعرفتهم =====
{
  const S = base();
  const draft = orderOf(S);
  const rec = orderRecord(draft, computeOrder(draft, S));
  ok(rec.costTotal > 0, 'التكلفة محفوظة');
  eq(rec.costKnown, true, 'الأمر عارف إن التكلفة كاملة');
  ok(rec.profit != null, 'الربح محفوظ');
  eq(rec.profitKnown, true, 'الربح معروف في الأمر');

  const S2 = base();
  S2.labour = { fabricationPerM2: null, installPerM2: null, paintPerM2: null };
  const rec2 = orderRecord(draft, computeOrder(draft, S2));
  eq(rec2.costKnown, false, 'الأمر عارف إن التكلفة ناقصة');
  ok(rec2.profit === null, 'ربح الأمر الناقص null مش صفر', String(rec2.profit));
  eq(rec2.profitKnown, false, 'الربح مش معروف');
  ok(rec2.costMissing.some((m) => /مصنعية/.test(m)), 'سبب النقص محفوظ على الأمر');
}

console.log(`${pass} نجح${fails.length ? `\n✗ ${fails.length} فشل\n  - ` + fails.join('\n  - ') : ''}`);
if (fails.length) process.exit(1);
