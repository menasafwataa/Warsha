// سعر المتر في السطر × الأمتار = الإجمالي اللي تحته بالحرف.
// قبل الإصلاح: سعر المتر كان بيتقرّب للعرض والإجمالي بيتحسب من رقم فيه كسور مخفية،
// فـ9,527.95 × 1.68 = 16,006.956 والفاتورة كانت 16,006.95.
import { DEFAULT_SETTINGS } from '../settings.js';
import { emptyDraft, defaultUnit, computeOrder } from '../model.js';
import { settingsForMaterial } from '../materials.js';

let pass = 0;
const fails = [];
const ok = (c, n, x = '') => { if (c) pass++; else fails.push(n + (x ? ' — ' + x : '')); };
const clone = (v) => JSON.parse(JSON.stringify(v));
const order = (S) => {
  const d = emptyDraft(null);
  const u = defaultUnit(settingsForMaterial(S, 'aluminium'), 'sliding');
  u.profileSystem = u.profileSystem || 'mac_jumbo100';
  u.widthCm = 120; u.heightCm = 140;
  d.units = [u];
  d.customer = { name: 'عميل تجربة', phone: '01000000000' };
  return d;
};
const r2 = (n) => Math.round(n * 100) / 100;

// ١) سعر تقديري (من التكلفة + الهامش)
{
  const S = clone(DEFAULT_SETTINGS);
  S.profileChoicesConfirmed = true;
  S.pricing.salePerM2 = 0;
  S.pricing.suggestedMarginPct = 30;
  const c = computeOrder(order(S), S);
  for (const l of c.lines || []) {
    if (l.total == null) continue;
    ok(r2(l.areaM2 * l.pricePerM2) === r2(l.total), 'تقديري: الضرب = الإجمالي', `${l.pricePerM2} × ${l.areaM2} = ${r2(l.areaM2 * l.pricePerM2)} ≠ ${l.total}`);
    ok(l.pricePerM2 === r2(l.pricePerM2), 'تقديري: سعر المتر قرشين بالكتير', String(l.pricePerM2));
  }
}

// ٢) سعر متسجل
{
  const S = clone(DEFAULT_SETTINGS);
  S.profileChoicesConfirmed = true;
  S.pricing.salePerM2 = 9527.95;
  const c = computeOrder(order(S), S);
  for (const l of c.lines || []) {
    if (l.total == null) continue;
    const back = r2(l.areaM2 * l.pricePerM2 + (l.finishAdditions || 0));
    ok(back === r2(l.total), 'متسجل: الأمتار × السعر + الإضافات = الإجمالي', `${l.pricePerM2} × ${l.areaM2} + ${l.finishAdditions || 0} = ${back} ≠ ${l.total}`);
  }
  ok(c.total != null, 'الإجمالي محسوب', String(c.total));
  ok(c.total === r2((c.lines || []).reduce((a, l) => a + (l.total || 0), 0)), 'إجمالي الأمر = مجموع السطور', String(c.total));
}

if (fails.length) {
  console.error(`\n✗ ${fails.length} اختبار فشل من ${pass + fails.length}`);
  for (const f of fails) console.error('  - ' + f);
  process.exit(1);
}
console.log(`✓ ${pass} اختبار ناجح (حساب السطر)`);
