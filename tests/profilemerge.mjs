// دمج «مكسم» في «Maxim»: قطاع واحد في القايمة، والاسم القديم بيلاقيه، والمستندات القديمة تفضل شغالة.
import { mergeProfiles, findProfileKey, profileNames, countRefs, movedTotal, PROFILE_MERGES } from '../profilemerge.js';
import { profileList } from '../profiles.js';
import { DEFAULT_SETTINGS } from '../settings.js';
import { applyWorkshopPrices, PROVISIONAL_PRICES, normName } from '../workshop-prices.js';

let pass = 0;
const fails = [];
const ok = (c, n, x = '') => { if (c) pass++; else fails.push(n + (x ? ' — ' + x : '')); };

const S = () => JSON.parse(JSON.stringify(DEFAULT_SETTINGS));

// ١) مفيش قطاعين بنفس الاسم في القايمة
{
  const list = profileList(S());
  const names = list.map((p) => normName(p.name));
  ok(new Set(names).size === names.length, 'مفيش اسمين متكررين في القايمة', names.filter((n, i) => names.indexOf(n) !== i).join(','));
  ok(!list.some((p) => /مكسم/.test(p.name)), '«مكسم» مش ظاهر كقطاع لوحده');
  ok(list.some((p) => normName(p.name).toLowerCase() === 'maxim'), 'Maxim ظاهر');
}

// ٢) البحث بـ«مكسم» يلاقي Maxim
{
  const st = S();
  ok(findProfileKey(st, 'مكسم') === 'maxim', 'البحث بـ«مكسم»', String(findProfileKey(st, 'مكسم')));
  ok(findProfileKey(st, 'Maxim') === 'maxim', 'البحث بـMaxim');
  ok(findProfileKey(st, 'maxim مطابخ') === 'maxim', 'الاسم القديم الكامل');
  ok(profileNames('maxim', st.profileSystems.maxim).includes('مكسم'), 'مكسم اسم بديل مسجّل');
}

// ٣) الترحيل بينقل المستندات وبيعدّها (ظاهر مش صامت)
{
  const st = S();
  const docs = {
    orders: [{ id: 'o1', units: [{ profileSystem: 'maksam' }, { profileSystem: 'maxim' }] }],
    deliveries: [{ id: 'd1', profileSystem: 'maksam' }],
    issues: [{ id: 'i1', lines: [{ profileSystem: 'maksam' }] }],
    returns: []
  };
  const before = countRefs(docs);
  ok(movedTotal(before) === 3, '٣ مراجع قديمة', JSON.stringify(before));
  const res = mergeProfiles(st, docs);
  ok(res.moved.maksam.orders === 1 && res.moved.maksam.deliveries === 1 && res.moved.maksam.issues === 1, 'العدد متسجل لكل نوع', JSON.stringify(res.moved));
  ok(res.docs.orders[0].units[0].profileSystem === 'maxim', 'الأمر اتنقل لـMaxim');
  ok(res.docs.deliveries[0].profileSystem === 'maxim', 'التوريد اتنقل');
  ok(res.docs.issues[0].lines[0].profileSystem === 'maxim', 'الصرف اتنقل');
  ok(!res.settings.profileSystems.maksam, 'القطاع القديم اتشال من الإعدادات بعد الترحيل');
  ok(countRefs(res.docs).maksam.orders == null, 'مفيش مراجع قديمة بعد الترحيل');
}

// ٤) السعر ٢١٠ ج/كجم معلَّم سعر معلن
{
  const res = applyWorkshopPrices(S(), { prices: PROVISIONAL_PRICES, source: 'listed', label: 'سعر معلن — ديسمبر ٢٠٢٦' });
  const p = res.settings.profileSystems.maxim;
  ok(p.pricePerKg === 210, 'Maxim ٢١٠ ج/كجم', String(p.pricePerKg));
  ok(p.priceSource === 'listed' && /سعر معلن/.test(p.priceSourceLabel), 'معلَّم سعر معلن', p.priceSourceLabel);
  ok(p.priceSourceName && p.priceSourceName.length > 5, 'اسم المصدر');
}

// ٥) القطاع المدموج مايتشالش من بيانات حد لسه بيستخدمه
{
  ok(PROFILE_MERGES.length === 1 && PROFILE_MERGES[0].from === 'maksam', 'قاعدة الدمج مسجّلة');
  const st = S();
  ok(st.profileSystems.maksam && st.profileSystems.maksam.mergedInto === 'maxim', 'القطاع القديم معلَّم مدموج ومش متمسوح');
}

if (fails.length) {
  console.error(`\n✗ ${fails.length} اختبار فشل من ${pass + fails.length}`);
  for (const f of fails) console.error('  - ' + f);
  process.exit(1);
}
console.log(`✓ ${pass} اختبار ناجح (دمج مكسم في Maxim)`);
