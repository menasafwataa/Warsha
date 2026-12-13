// اختبارات صور ألوان القطاعات: الصورة بتتسجل على اللون نفسه (معرّفها)،
// ولون الـhex بيفضل زي ما هو احتياطي لو مفيش صورة.
// بتتشغل بـ: node tests/photos.mjs
import { DEFAULT_SETTINGS } from '../settings.js';
import { finishesOf, setFinish, addFinish, finishPhotoId, finishCards, ensureFinishes, finishPrice } from '../finishes.js';

let pass = 0;
const fails = [];
const ok = (cond, name, extra = '') => { if (cond) pass++; else fails.push(name + (extra ? ' — ' + extra : '')); };
const S = () => JSON.parse(JSON.stringify(DEFAULT_SETTINGS));

const KEY = Object.keys(DEFAULT_SETTINGS.profileSystems)[0];

{
  const s = S();
  const list = finishesOf(s, KEY);
  const f = list[0];
  ok(f && f.hex, 'اللون ليه كود hex من الأول', JSON.stringify(f));
  ok(!f.photoId, 'من غير صورة في الأول');
}

{
  const s = S();
  const f = finishesOf(s, KEY)[0];
  setFinish(s, KEY, f.key, { photoId: 'fin-test-1' });
  ok(finishPhotoId(s, KEY, f.key) === 'fin-test-1', 'الصورة اتسجلت بالكود');
  ok(finishPhotoId(s, KEY, f.name) === 'fin-test-1', 'الصورة بتتلاقى بالاسم كمان (الأوامر القديمة بالاسم)');
  ok(f.hex === '#f2f2f2', 'كود اللون فضل زي ما هو مع الصورة', String(f.hex));
}

{
  const s = S();
  const f = finishesOf(s, KEY)[0];
  setFinish(s, KEY, f.key, { photoId: 'fin-test-2' });
  setFinish(s, KEY, f.key, { photoId: '' });
  ok(finishPhotoId(s, KEY, f.key) === null, 'شيل الصورة بيرجّع اللون من غير صورة');
  ok(f.hex === '#f2f2f2', 'شيل الصورة ما بيمسحش كود اللون');
}

{
  const s = S();
  const f = finishesOf(s, KEY)[0];
  setFinish(s, KEY, f.key, { photoId: 'fin-test-3', pricePerM2: 120 });
  const card = finishCards(s, KEY).find((c) => c.key === f.key);
  ok(card && card.photoId === 'fin-test-3', 'كارت اللون شايل معرّف الصورة');
  ok(card && finishPrice(s, KEY, f.key) === 120, 'السعر اتسجل مع الصورة من غير تعارض');
}

{
  const s = S();
  const key = addFinish(s, KEY, { name: 'لون جديد بالصورة', pricePerM2: 0 });
  setFinish(s, KEY, key, { photoId: 'fin-test-4' });
  ok(finishPhotoId(s, KEY, key) === 'fin-test-4', 'لون جديد بياخد صورة برضه');
  // ترقية الإعدادات بتملأ الألوان الناقصة من غير ما تلمس اللي فيه صورة
  const changed = ensureFinishes(s);
  ok(typeof changed === 'boolean', 'ensureFinishes لسه شغالة');
  ok(finishPhotoId(s, KEY, key) === 'fin-test-4', 'الصورة فضلت بعد الترقية');
}

if (fails.length) {
  console.error(`\n✗ ${fails.length} اختبار فشل من ${pass + fails.length}`);
  for (const f of fails) console.error('  - ' + f);
  process.exit(1);
}
console.log(`✓ ${pass} اختبار ناجح (صور الألوان)`);
