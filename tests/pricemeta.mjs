import assert from 'node:assert/strict';
// عمر السعر وسجل التغيير: كل سعر من إمتى، والقديم ما بيتلمسش.
import { PRICE_TTL_DAYS, daysBetween, priceAge, applyPrice, historyFor, pushHistory } from '../pricemeta.js';
import { invoiceFromOrder } from '../invoice.js';

let pass = 0; const fails = [];
const ok = (n, c, x = '') => { c ? pass++ : fails.push(n + (x ? ' — ' + x : '')); };

// ١) العمر: ٢٩ يوم جديد، ٣٠ يوم قديم
{
  ok('٢٩ يوم = لسه جديد', priceAge({ at: '2026-11-15T00:00:00Z' }, '2026-12-14T00:00:00Z').stale === false);
  ok('٣٠ يوم = قديم', priceAge({ at: '2026-11-14T00:00:00Z' }, '2026-12-14T00:00:00Z').stale === true);
  ok('السقف ٣٠ يوم', PRICE_TTL_DAYS === 30);
  ok('من غير تاريخ = قديم', priceAge({}, '2026-12-14T00:00:00Z').stale === true);
  ok('من غير تاريخ = never', priceAge(null, '2026-12-14T00:00:00Z').never === true);
  ok('حساب الأيام', daysBetween('2026-12-01T00:00:00Z', '2026-12-14T00:00:00Z') === 13, String(daysBetween('2026-12-01T00:00:00Z', '2026-12-14T00:00:00Z')));
}

// ٢) تغيير سعر بيتسجل بالقديم والجديد والتاريخ والمصدر
{
  const s0 = { pricing: {} };
  const r1 = applyPrice(s0, { key: 'pricing.salePerM2', value: 3000, at: '2026-11-01T00:00:00Z', source: 'إدخال الورشة' });
  ok('أول تسجيل بيعمل سجل', !!r1.entry && r1.entry.from === null && r1.entry.to === 3000, JSON.stringify(r1.entry));
  const r1b = applyPrice(r1.settings, { key: 'pricing.salePerM2', value: 3000, at: '2026-11-02T00:00:00Z', source: 'نفس الرقم' });
  ok('تسجيل نفس السعر مابيعملش سطر', r1b.entry === null, JSON.stringify(r1b.entry));
  const r2 = applyPrice(r1.settings, { key: 'pricing.salePerM2', value: 3600, at: '2026-12-14T00:00:00Z', source: 'مصدر منشور', sourceUrl: 'https://example.com/prices', estimated: true });
  ok('التغيير التاني اتسجل', !!r2.entry && r2.entry.from === 3000 && r2.entry.to === 3600, JSON.stringify(r2.entry));
  ok('المصدر محفوظ', r2.entry.source === 'مصدر منشور' && r2.entry.sourceUrl.startsWith('https://'), JSON.stringify(r2.entry));
  ok('معلم تقديري', r2.entry.estimated === true);
  ok('آخر تحديث اتغير', r2.settings.priceMeta['pricing.salePerM2'].at === '2026-12-14T00:00:00Z');
  ok('السجل الأحدث الأول', historyFor(r2.settings, 'pricing.salePerM2')[0].to === 3600);
  ok('السجل فيه التغييرين', historyFor(r2.settings, 'pricing.salePerM2').length === 2);
  const same = applyPrice(r2.settings, { key: 'pricing.salePerM2', value: 3600, at: '2026-12-15T00:00:00Z', source: 'نفس الرقم' });
  ok('نفس الرقم ما بيعملش سجل جديد', same.entry === null && historyFor(same.settings, 'pricing.salePerM2').length === 2);
}

// ٣) السجل محدود الحجم
{
  let h = [];
  for (let i = 0; i < 320; i++) h = pushHistory(h, { key: 'k', from: i, to: i + 1, at: '2026-12-14T00:00:00Z' });
  ok('السجل محدود بـ٣٠٠', h.length === 300, String(h.length));
  ok('الأحدث في الأول', h[0].to === 320, String(h[0].to));
}

// ٤) القاعدة المهمة: تغيير السعر ما بيلمسش فاتورة قديمة
{
  const order = { id: 'o1', total: 5000, customer: { name: 'ع' }, units: [], items: [] };
  const inv = invoiceFromOrder(order, 1, { settings: {} });
  ok('الفاتورة اتاخدت بإجماليها وقتها', Number(inv.total) === 5000, String(inv.total));
  const r = applyPrice({ pricing: { salePerM2: 3000 } }, { key: 'pricing.salePerM2', value: 9999, at: '2026-12-14T00:00:00Z', source: 'تغيير' });
  ok('السعر الجديد اتسجل', r.entry.to === 9999);
  ok('الفاتورة القديمة فضلت ٥٠٠٠', Number(inv.total) === 5000, String(inv.total));
  ok('الأمر القديم فضل ٥٠٠٠', Number(order.total) === 5000);
}

console.log(`pass ${pass}` + (fails.length ? `\nfail ${fails.length}\n- ${fails.join('\n- ')}` : ''));
process.exit(fails.length ? 1 : 0);
