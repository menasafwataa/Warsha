import { DEFAULT_SETTINGS } from '../settings.js';
import { orderTakeoff } from '../takeoff.js';

let pass = 0;
const fails = [];
const ok = (c, n, x = '') => { if (c) pass++; else fails.push(n + (x ? ' — ' + x : '')); };
const S = () => JSON.parse(JSON.stringify(DEFAULT_SETTINGS));

const win = { id: 'u1', system: 'sliding', widthCm: 240, heightCm: 120, count: 2, leaves: 4, profileSystem: 'mac_jumbo100', glass: 'سنجل 6', color: 'أبيض' };
const kitchen = { id: 'u2', system: 'kitchen', widthCm: 90, heightCm: 85, count: 3, leaves: 2, profileSystem: 'ps_kitchen18', glass: 'سنجل 6', color: 'أبيض', tier: 'base', kind: 'door', accessoryQty: { درج: 4 } };
const fridge = { id: 'u3', system: 'fridge_base', widthCm: 70, heightCm: 220, count: 1, leaves: 2, profileSystem: 'ps_kitchen18', tier: 'tall', kind: 'fridge' };

{
  const t = orderTakeoff({ units: [win] }, S());
  ok(t.leaves === 8, 'الضلف = ٤ درف × عدد ٢ = ٨', String(t.leaves));
  ok(t.totals.bars > 0, 'الأعواد محسوبة من تقرير المواد', String(t.totals.bars));
  ok(t.bars.every((b) => b.code !== undefined), 'كل صف عود فيه كود القطاع');
  ok(t.barsByProfile.length >= 1 && t.barsByProfile[0].bars > 0, 'الأعواد مجمّعة على القطاع واللون');
}

{
  const t = orderTakeoff({ units: [kitchen] }, S());
  ok(t.leaves === 6, 'مطبخ ٢ درفة × ٣ = ٦ ضلف', String(t.leaves));
  ok(t.drawers === 12, 'الأدراج = ٤ × ٣ = ١٢', String(t.drawers));
  // الرخامة = السطح + الظهر بالمساحة (ظهر ١٠ سم افتراضي من الإعدادات): ٢٫٧ + ٣ م × ٠٫١٠
  ok(Math.abs(t.marbleM - 2.97) < 0.01, 'الرخامة = سطح ٢٫٧ + ظهر ٠٫٢٧ = ٢٫٩٧', String(t.marbleM));
  ok(t.appliances === 0, 'وحدة مطبخ عادية مش جهاز');
}

{
  const t = orderTakeoff({ units: [fridge] }, S());
  ok(t.appliances === 1, 'قاعدة ثلاجة بتتحسب جهاز');
  ok(t.marbleM === 0, 'الثلاجة دور عالي — مش رخامة');
}

{
  const t = orderTakeoff({ units: [] }, S());
  ok(t.leaves === 0 && t.bars.length === 0, 'أمر فاضي: الحصر أصفار');
  ok(t.notes.length > 0, 'الأمر الفاضي بيقول سببه');
}

{
  const t = orderTakeoff({ units: [win, kitchen, fridge] }, S());
  ok(t.leaves === 8 + 6 + 2, 'المجموع على كل الوحدات', String(t.leaves));
  ok(t.appliances === 1 && t.drawers === 12, 'الأجهزة والأدراج مجموعين صح');
  ok(t.totals.units === 3, 'عدد الوحدات');
}

if (fails.length) {
  console.error(`\n✗ ${fails.length} اختبار فشل من ${pass + fails.length}`);
  for (const f of fails) console.error('  - ' + f);
  process.exit(1);
}
console.log(`✓ ${pass} اختبار ناجح (حصر أمر الشغل)`);
