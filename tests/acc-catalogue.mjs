// كتالوج الإكسسوارات: كل صنف معرّف فريد، تصنيفه موجود، وبيتحمّل بنفس المعرّف لو اتحمّل مرتين.
import { ACCESSORY_CATALOGUE, ACC_CATEGORIES, accCatalogueSeeds } from '../accessories-catalogue.js';
import { CATEGORIES, newCatalogItem, categoryName } from '../accessories.js';
import { readFileSync } from 'node:fs';

let pass = 0, fail = 0;
const ok = (n, x) => { pass += 1; console.log('✓', n, x == null ? '' : x); };
const eq = (got, want, name) => {
  const g = JSON.stringify(got), w = JSON.stringify(want);
  if (g === w) ok(name, g); else { fail += 1; console.log('✗', name, 'متوقع', w, 'طلع', g); }
};

const seeds = accCatalogueSeeds();
eq(seeds.length, ACCESSORY_CATALOGUE.length, 'كل أصناف الكتالوج بتطلع في الـseeds');
const ids = seeds.map((s) => s.id);
eq(new Set(ids).size, seeds.length, 'معرّف فريد لكل صنف');
if (ids.every((i) => typeof i === 'string' && i.trim())) ok('مفيش معرّف فاضي'); else { fail += 1; console.log('✗ فيه معرّف فاضي'); }
eq(accCatalogueSeeds().map((s) => s.id), ids, 'المعرّف ثابت لو الكتالوج اتحمّل تاني');

// التصنيفات: كل صنف تصنيفه موجود في CATEGORIES (مش «أخرى» بالغلط)
const catKeys = CATEGORIES.map((c) => c.key);
const bad = seeds.filter((s) => !catKeys.includes(s.category)).map((s) => s.name);
eq(bad, [], 'كل صنف تصنيفه في CATEGORIES');
const notOther = seeds.filter((s) => s.category !== 'other').length;
if (notOther >= seeds.length - 2) ok('معظم الأصناف مصنّفة مش «أخرى»', notOther + '/' + seeds.length);
else { fail += 1; console.log('✗ أصناف كتير واقعة في «أخرى»:', seeds.length - notOther); }
// تصنيفات الكتالوج المعروضة لازم تكون كلها معروفة كمان
const accKeys = ACC_CATEGORIES.map((c) => c.key);
eq(ACCESSORY_CATALOGUE.filter((a) => !accKeys.includes(a.category)).map((a) => a.name), [], 'تصنيفات العرض كلها معروفة');
eq(ACC_CATEGORIES.filter((c) => !catKeys.includes(c.key)).map((c) => c.key), [], 'تصنيفات العرض موجودة في CATEGORIES');

// الصنف بيعدّي على newCatalogItem: كل الحقول اللي التكلفة والمخزون بيقروا
const one = newCatalogItem(seeds[0]);
for (const f of ['id', 'code', 'name', 'category', 'unit', 'price', 'stock']) {
  if (one[f] !== undefined) ok('الصنف فيه ' + f); else { fail += 1; console.log('✗ ناقص', f); }
}
eq(one.id, seeds[0].id, 'newCatalogItem بيحافظ على المعرّف الثابت');
eq(categoryName('locks'), 'كالون', 'تصنيف الكالون له اسم');

// رقم الإصدار في app.js لازم يطابق رقم كاش الـsw (كان v335 والكاش 340)
{
  const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  const appV = (app.match(/const APP_VERSION = 'v(\d+)/) || [])[1];
  const swV = (sw.match(/const CACHE = 'sanaie-v(\d+)'/) || [])[1];
  eq(appV, swV, 'APP_VERSION مطابق لرقم كاش الـsw');
  const idx = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const v = (idx.match(/const V = '(\d+)'/) || [])[1];
  if (v && Number(v) > 0) ok('index.html فيه رقم نسخة للأصول', 'v=' + v); else { fail += 1; console.log('✗ index.html بلا رقم نسخة'); }
}

// الربط بأمر الشغل: الصنف لازم linkType/linkKey عشان يظهر في نواقص أمر وتكلفته
{
  const linked = seeds.filter((x) => x.linkType === 'accessory' && x.linkKey);
  if (linked.length >= 12) ok('أصناف مربوطة بأمر الشغل', linked.length + '/' + seeds.length);
  else { fail += 1; console.log('✗ أصناف مربوطة قليلة:', linked.length); }
  const { needsForItems } = await import('../accessories.js');
  const items = [{ accessories: [{ key: 'مفصلات', qty: 4 }, { key: 'مقبض', qty: 2 }, { key: 'سيلكون', qty: 1.5 }] }];
  const need = needsForItems(items, { accessoryCatalog: seeds.map((x) => ({ ...x })) });
  if (need.rows.length >= 3) ok('النواقص بقت تشوف أصناف الكتالوج', need.rows.length);
  else { fail += 1; console.log('✗ النواقص فاضية:', JSON.stringify(need.rows)); }
}

console.log(fail ? `✗ ${fail} فشل` : `✓ ${pass} اختبار ناجح`);
process.exit(fail ? 1 : 0);
