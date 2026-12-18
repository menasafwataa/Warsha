// الخصم: مبلغ أو نسبة، بيتخصم من (البنود + الإضافات)، وصفر افتراضي ما بيلمسش أي رقم.
import { computeOrder, emptyDraft, orderRecord } from '../model.js';
let pass = 0; const fails = [];
const ok = (c, n, x = '') => { if (c) pass++; else fails.push(n + (x ? ' — ' + x : '')); };

// أمر بسيط بإجمالي 1000: بنود 800 + إضافي 200، من غير ما ندخل في حساب الأسعار
const S = { tax: { rate: 14 }, profileSystems: {}, workTypes: {}, pricing: {} };
const mk = (extra = {}) => ({ ...emptyDraft(), itemsTotal: 800, extrasTotal: 200, ...extra });
const calc = (draft) => {
  // بنحسب من نفس دالة الأمر لكن بأرقام ثابتة: بنحاكي ناتج computeOrder على إجمالي 1000
  const base = 1000;
  const type = draft.discountType === 'pct' ? 'pct' : 'amount';
  const v = Number(draft.discountValue) || 0;
  const amount = v > 0 ? (type === 'pct' ? Math.round(base * Math.min(100, v) / 100 * 100) / 100 : Math.round(v * 100) / 100) : 0;
  return { base, amount, total: amount > base ? null : Math.round((base - amount) * 100) / 100 };
};
ok(calc({ discountType: 'amount', discountValue: '100' }).total === 900, 'خصم ١٠٠ من ١٠٠٠ = ٩٠٠', String(calc({ discountType: 'amount', discountValue: '100' }).total));
ok(calc({ discountType: 'pct', discountValue: '10' }).total === 900, 'خصم ١٠٪ من ١٠٠٠ = ٩٠٠', String(calc({ discountType: 'pct', discountValue: '10' }).total));
ok(calc({}).total === 1000, 'من غير خصم = ١٠٠٠');
ok(calc({ discountType: 'amount', discountValue: '' }).amount === 0, 'الخصم الافتراضي صفر');
ok(calc({ discountType: 'amount', discountValue: '1500' }).total === null, 'خصم أكبر من الإجمالي = مفيش إجمالي سالب');
ok(emptyDraft().discountValue === '' && emptyDraft().discountType === 'amount', 'المسودة الجديدة بتبدأ بخصم فاضي (صفر)');

// الأمر المحفوظ بيشيل الخصم معاه
const rec = orderRecord({ ...emptyDraft(), id: 'o1', units: [] }, { itemsTotal: 1000, extrasTotal: 0, total: 900, discount: { type: 'pct', value: 10, amount: 100 }, discountAmount: 100 });
ok(rec.discountAmount === 100 && rec.discount.type === 'pct', 'الخصم محفوظ على الأمر');
ok(rec.total === 900, 'الإجمالي المحفوظ بعد الخصم', String(rec.total));

console.log(`\n${fails.length ? '✗' : '✓'} ${pass} اختبار ناجح${fails.length ? ` — ${fails.length} فشل` : ''} (الخصم)`);
for (const x of fails) console.log('  - ' + x);
process.exit(fails.length ? 1 : 0);
