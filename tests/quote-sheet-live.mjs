// ورقة عرض السعر بالسعر الحالي (v1028): الورقة اللي بتطلع للعميل = رقم الشاشة.
// العيب اللي الملف ده بيمنعه: سعر المتر اتغيّر من 3,000 لـ3,500، والشاشة بقت 16,600
// والورقة فضلت 14,300 من السطور المحفوظة — ورقة بأقل من الرقم اللي على الشاشة.
import { quoteSheet, quoteSheetLive } from '../quote-sheet.js';

let pass = 0;
const fails = [];
const ok = (c, n, x = '') => { if (c) pass++; else fails.push(n + (x ? ' — ' + x : '')); };

const order = {
  total: 14300,
  pricePerM2: null,
  discountAmount: 0,
  lines: [
    { name: 'شباك', pricePerM2: 3000, total: 7200, areaM2: 2.4 },
    { name: 'باب', pricePerM2: 3000, total: 6600, areaM2: 2.2 }
  ],
  extras: [{ name: 'نقل', amount: 500 }]
};

// نفس الحساب الحي: 3,500 للمتر
const live = {
  lines: [
    { name: 'شباك', pricePerM2: 3500, total: 8400, count: 1, size: '200 × 120', color: 'أبيض', source: 'الورشة' },
    { name: 'باب', pricePerM2: 3500, total: 7700, count: 1, size: '100 × 220', color: 'أبيض', source: 'الورشة' }
  ],
  extras: [{ name: 'نقل', amount: 500, qty: 1 }],
  itemsTotal: 16100,
  extrasTotal: 500,
  discountAmount: 0,
  total: 16600,
  priceLocked: false
};

const settings = { pricing: { salePerM2: 3500 } };

const s = quoteSheetLive(order, live, { settings });
ok(s.total === 16600, 'إجمالي الورقة بالسعر الحالي', String(s.total));
ok(s.rows.reduce((a, r) => a + r.total, 0) === 16600, 'مجموع سطور الورقة = الإجمالي', String(s.rows.map((r) => r.total)));
ok(s.rows.every((r) => r.pricePerM2 == null || r.pricePerM2 === 3500), 'سعر المتر على السطور هو الحالي', JSON.stringify(s.rows.map((r) => r.pricePerM2)));
ok(!s.liveMismatch, 'الورقة = الحساب الحي');
ok(s.mismatch === true, 'الفرق عن المحفوظ مسجّل كاختلاف (وهو سبب السؤال قبل الطباعة)');

// الأمر المحفوظ نفسه ما اتغيّرش
ok(order.total === 14300, 'إجمالي الأمر المحفوظ زي ما هو');
ok(order.lines[0].pricePerM2 === 3000, 'سطور الأمر المحفوظة زي ما هي');

// الورقة المحفوظة القديمة لسه بتخفي الإجمالي لما السطور مش مطابقة للمحفوظ
const old = quoteSheet(order, { settings });
ok(old.total === 14300, 'مسار النسخة المحفوظة ما اتغيّرش', String(old.total));

// خصم: الإجمالي = مجموع السطور ناقص الخصم
const s2 = quoteSheetLive({ ...order, discountAmount: 1000 }, { ...live, discountAmount: 1000, total: 15600 }, { settings });
ok(s2.total === 15600, 'الإجمالي بعد الخصم', String(s2.total));
ok(s2.rows.reduce((a, r) => a + r.total, 0) - s2.discountAmount === s2.total, 'السطور − الخصم = الإجمالي');

// بند سعره مش متسجل: مفيش إجمالي خالص
const s3 = quoteSheetLive(order, { ...live, total: null, priceLocked: true }, { settings });
ok(s3.total === null, 'بند مش متسجل = مفيش إجمالي', String(s3.total));

// سعر مقترح مش معتمد: مفيش أرقام على الورقة
const s4 = quoteSheetLive(order, live, { settings, needsPricing: true });
ok(s4.total === null && s4.rows.every((r) => r.total == null && r.pricePerM2 == null), 'سعر مش معتمد = مفيش أرقام');

if (fails.length) {
  console.log('✗ فشل ' + fails.length + ' اختبار (ورقة عرض السعر بالسعر الحالي)');
  for (const f of fails) console.log('  - ' + f);
  process.exit(1);
}
console.log('✓ ' + pass + ' اختبار ناجح (ورقة عرض السعر بالسعر الحالي)');
