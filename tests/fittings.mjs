import { DEFAULT_SETTINGS } from '../settings.js';
import { kitchenFittings, fittingsOf, FITTING_FIELDS } from '../fittings.js';
import { buildItem } from '../geometry.js';

let pass = 0;
const fails = [];
const ok = (c, n, x = '') => { if (c) pass++; else fails.push(n + (x ? ' — ' + x : '')); };
const S = () => JSON.parse(JSON.stringify(DEFAULT_SETTINGS));

{
  const S2 = S();
  const f = fittingsOf(S2, 'kitchen');
  ok(f.source === 'practice', 'تفاصيل المطبخ مسجّلة «عرف ورش»');
  ok(f.infillOuterMm === 6 && f.leafOnPostMm === 17, 'الأرقام الافتراضية موجودة كبيانات');
  ok(FITTING_FIELDS.length === 6, 'كل حقول الحشو معرّفة باسم ووحدة');
}

{
  const S2 = S();
  const unit = { widthCm: 90, heightCm: 85, leaves: 2 };
  const leaf = { wCm: 44, hCm: 83 };
  const k = kitchenFittings(S2, unit, leaf);
  ok(k.panelW === 42.8, 'الحشو = ٤٤ − ٢×٠٫٦ = ٤٢٫٨ سم', String(k.panelW));
  ok(k.panelH === 81.8, 'ارتفاع الحشو = ٨٣ − ١٫٢ = ٨١٫٨ سم', String(k.panelH));
  ok(k.openingW === 42.3, 'الفتحة = الضلفة − ركوب ١٧ مم = ٤٢٫٣ سم', String(k.openingW));
  ok(k.missing.length === 0, 'مفيش أرقام ناقصة');
}

{
  // الأرقام بتتغير من الشاشة، والحساب بيتبعها
  const S2 = S();
  S2.systems.kitchen.fittings.infillOuterMm = 10;
  const k = kitchenFittings(S2, { widthCm: 90, heightCm: 85, leaves: 2 }, { wCm: 44, hCm: 83 });
  ok(k.panelW === 42, 'لو الحشو الخارجي ١٠ مم: ٤٤ − ٢ = ٤٢ سم', String(k.panelW));
}

{
  const S2 = S();
  S2.systems.kitchen.fittings.leafOnPostMm = '';
  const k = kitchenFittings(S2, { widthCm: 90, heightCm: 85, leaves: 2 }, { wCm: 44, hCm: 83 });
  ok(k.openingW === null, 'لو الرقم مش مسجّل، الناتج مش متسجل مش صفر');
  ok(k.missing.some((m) => m.includes('ركوب')), 'وبيقول أنهي رقم ناقص');
}

{
  // المقاسات بتيجي من نفس محرك التخصيم
  const S2 = S();
  for(const key of ['sashW','sashH','glassW','glassH'])delete S2.profileSystems.ps_kitchen18.rules.kitchen[2][key].estimated; // synthetic workshop inputs
  const b = buildItem({ system: 'kitchen', widthCm: 90, heightCm: 85, leaves: 2, profileSystem: 'ps_kitchen18', glass: 'سنجل 6', color: 'أبيض' }, S2);
  const k = kitchenFittings(S2, { widthCm: 90, heightCm: 85, leaves: 2 }, b.leaves[0]);
  ok(k.leafW === b.leaves[0].wCm, 'مقاس الضلفة من المحرك نفسه');
  ok(k.panelW > 0 && k.panelW < k.leafW, 'الحشو أصغر من الضلفة');
}

if (fails.length) {
  console.error(`\n✗ ${fails.length} اختبار فشل من ${pass + fails.length}`);
  for (const f of fails) console.error('  - ' + f);
  process.exit(1);
}
console.log(`✓ ${pass} اختبار ناجح (حشو الضلفة وركوبها)`);
