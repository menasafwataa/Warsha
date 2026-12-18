// اختبارات كتالوج الإكسسوارات والزجاج: الصنف وسعره ومخزونه، ربطه ببند تكلفة،
// والمطلوب من الأمر مقارنة بالمخزون.
// بتتشغل بـ: node tests/accessories.mjs
import { DEFAULT_SETTINGS } from '../settings.js';
import {
  CATEGORIES, categoryName, catalogOf, newCatalogItem, upsertItem, removeItem,
  applyCatalogPrices, parseLink, linkValue, needsForItems
} from '../accessories.js';

let pass = 0;
const fails = [];
const ok = (c, n, x = '') => { if (c) pass++; else fails.push(n + (x ? ' — ' + x : '')); };
const eq = (a, b, n) => ok(String(a) === String(b), n, `متوقع ${b}، طلع ${a}`);
const S = () => JSON.parse(JSON.stringify(DEFAULT_SETTINGS));

{
  const it = newCatalogItem({ name: 'مفصلة هيدروليك', code: 'HF-01', category: 'hinges', price: 180, stock: 12 });
  eq(it.name, 'مفصلة هيدروليك', 'الاسم');
  eq(it.code, 'HF-01', 'الكود');
  eq(it.category, 'hinges', 'التصنيف');
  eq(it.price, 180, 'السعر');
  eq(it.stock, 12, 'المخزون');
  ok(it.id.startsWith('ac-'), 'لكل صنف معرّف');
  eq(newCatalogItem({ name: 'صنف' }).unit, 'قطعة', 'الوحدة الافتراضية قطعة');
  eq(newCatalogItem({ name: 'صنف', price: -5 }).price, 0, 'السعر السالب = مش متسجل');
  eq(categoryName('hinges'), 'مفصلات', 'اسم التصنيف بالعربي');
  eq(CATEGORIES.length, 13, 'تصنيفات الإكسسوار (بعد ما اتضافت الكالون/العجل/الشبك/الكلبسات/المجاري/الطرمبات)');
}

{
  const s = S();
  const a = upsertItem(s, { name: 'مقبض ألمنيوم', category: 'handles', price: 75, stock: 20 });
  eq(catalogOf(s).length, 1, 'الصنف اتضاف');
  const b = upsertItem(s, { ...a, price: 90, stock: 5 });
  eq(catalogOf(s).length, 1, 'نفس المعرّف = تعديل مش صنف جديد');
  eq(catalogOf(s)[0].price, 90, 'السعر اتعدّل');
  eq(catalogOf(s)[0].stock, 5, 'المخزون اتعدّل');
  ok(removeItem(s, b.id), 'الصنف اتمسح');
  eq(catalogOf(s).length, 0, 'الكتالوج رجع فاضي');
}

{
  const s = S();
  // مستهلك مربوط: سعره هو اللي بيدخل التكلفة
  const before = s.accessories['مفصلات'].price;
  const item = upsertItem(s, { name: 'مفصلة', category: 'hinges', price: 145, linkType: 'accessory', linkKey: 'مفصلات' });
  const out = applyCatalogPrices(s);
  eq(s.accessories['مفصلات'].price, 145, 'سعر المستهلك بقى سعر الصنف');
  ok(out.changed.some((c) => c.kind === 'مستهلك' && c.price === 145), 'التغيير متسجل باسم البند', JSON.stringify(out.changed));
  ok(before !== 145, 'الاختبار بيغيّر رقم فعلاً');
  // زجاج مربوط
  const glassKey = Object.keys(s.glass)[0];
  upsertItem(s, { name: 'زجاج سنجل', category: 'glass', price: 320, linkType: 'glass', linkKey: glassKey });
  applyCatalogPrices(s);
  eq(s.glass[glassKey].pricePerM2, 320, 'سعر الزجاج بقى سعر الصنف');
  // صنف من غير ربط أو من غير سعر ما بيمسش حاجة
  const accPrice = s.accessories['مفصلات'].price;
  upsertItem(s, { name: 'بند حر', price: 999 });
  upsertItem(s, { name: 'بند بصفر', price: 0, linkType: 'accessory', linkKey: 'مفصلات' });
  applyCatalogPrices(s);
  eq(s.accessories['مفصلات'].price, accPrice, 'الصنف من غير ربط/سعر ما بيغيّرش التكلفة');
  ok(item.id, 'الصنف ليه معرّف');
}

{
  eq(parseLink('accessory:مفصلات').linkKey, 'مفصلات', 'الربط بمستهلك');
  eq(parseLink('glass:سنجل 6').linkType, 'glass', 'الربط بزجاج');
  eq(parseLink('').linkType, null, 'من غير ربط');
  eq(linkValue({ linkType: 'glass', linkKey: 'سنجل 6' }), 'glass:سنجل 6', 'قيمة الاختيار');
  eq(linkValue({}), '', 'صنف مش مربوط');
}

{
  const s = S();
  upsertItem(s, { name: 'مفصلة', unit: 'قطعة', price: 145, stock: 10, linkType: 'accessory', linkKey: 'مفصلات' });
  const glassKey = Object.keys(s.glass)[0];
  upsertItem(s, { name: 'زجاج سنجل', unit: 'م²', price: 320, stock: 0, linkType: 'glass', linkKey: glassKey });
  upsertItem(s, { name: 'بند حر', unit: 'قطعة', price: 50, stock: 3 });          // مش مربوط: مش بيظهر
  const items = [
    { accessories: [{ key: 'مفصلات', qty: 3.2 }], glassPanels: [{ glassKey, wCm: 100, hCm: 50, count: 2 }] },
    { accessories: [{ key: 'مفصلات', qty: 2 }], glassPanels: [{ glassKey, wCm: 50, hCm: 50, count: 1 }] }
  ];
  const need = needsForItems(items, s);
  eq(need.rows.length, 2, 'بندين مربوطين بس');
  const hinge = need.rows.find((r) => r.name === 'مفصلة');
  eq(hinge.qty, 6, 'المفصلات بتتقرّب لفوق بالقطعة (٥٫٢ → ٦)');
  eq(hinge.stock, 10, 'المخزون ظاهر');
  eq(hinge.short, 0, 'المخزون كافي');
  eq(hinge.cost, 870, 'تكلفة المفصلات ٦ × ١٤٥');
  const glass = need.rows.find((r) => r.name === 'زجاج سنجل');
  eq(glass.qty, 1.25, 'الزجاج بالمتر المربع (١ + ٠٫٢٥)');
  eq(glass.short, 1.25, 'الناقص = المطلوب − المخزون');
  eq(need.shortCount, 1, 'بند واحد ناقص');
  eq(need.cost, 1270, 'إجمالي التكلفة ٨٧٠ + ٤٠٠');
}

{
  const s = S();
  upsertItem(s, { name: 'سيلكون', unit: 'تيوب', price: 60, stock: 4, linkType: 'accessory', linkKey: 'سيلكون' });
  const need = needsForItems([{ accessories: [{ key: 'سيلكون', qty: 2.4 }] }], s);
  eq(need.rows[0].qty, 2.4, 'التيوب بيتحسب بالكسر مش بيتقرّب');
  eq(need.rows[0].short, 0, 'المخزون كافي');
  eq(needsForItems([], s).rows.length, 0, 'أمر من غير بنود = مفيش مطلوب');
}

if (fails.length) {
  console.error(`\n✗ ${fails.length} اختبار فشل من ${pass + fails.length}`);
  for (const f of fails) console.error('  - ' + f);
  process.exit(1);
}
console.log(`✓ ${pass} اختبار ناجح (كتالوج الإكسسوارات والزجاج)`);
