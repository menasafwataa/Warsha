// البليسيه والتند: الأرقام من المقاس، والاتجاه وعدد الدرف بيغيّروا الحساب.
import { pleatReport, pleatSettings, awningReport, awningSettings } from '../shading.js';

let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log('✗ ' + m); } };

const h1 = pleatReport({ widthCm: 50, heightCm: 90, direction: 'h', leaves: 1 }, {});
const v1 = pleatReport({ widthCm: 50, heightCm: 90, direction: 'v', leaves: 1 }, {});
ok(h1.lines === 36, 'أفقي: خطوط على الارتفاع (٩٠ ÷ ٢٫٥ = ٣٦)');
ok(v1.lines === 20, 'رأسي: خطوط على العرض (٥٠ ÷ ٢٫٥ = ٢٠)');
ok(h1.lines !== v1.lines, 'اتجاه الفتح بيغيّر عدد الخطوط');

const two = pleatReport({ widthCm: 50, heightCm: 90, direction: 'h', leaves: 2 }, {});
ok(two.leafWidthCm === 25, 'درفتين = نص عرض الوحدة لكل درفة');
ok(two.cords === 4 && h1.cords === 2, 'درفتين = ضعف الحبال');

ok(pleatSettings({ pleat: { pitchCm: 5 } }).pitchCm === 5, 'خطوة السلك من الإعدادات');
ok(pleatReport({ widthCm: 50, heightCm: 90, direction: 'h' }, { pleat: { pitchCm: 5 } }).lines === 18, 'خطوة ٥ سم = ١٨ خط');

const a = awningReport({ widthCm: 120, heightCm: 90, count: 4 }, {});
ok(a.leatherPerBayCm === 38, 'مقاس الجلد في الباكية ١٢٠ سم على ٣ باكيات = ٣٨ سم');
ok(a.bars > 0 && a.leatherMetres > 0, 'الأعواد والجلد محسوبين');
ok(a.cuts.length === 3 && a.cuts[0].count === 4, 'تقرير القص فيه ٣ أنواع قطع بعدد الوحدات');
ok(awningSettings({ awning: { bays: 4 } }).bays === 4, 'عدد الباكيات من الإعدادات');
ok(awningReport({ widthCm: 120, heightCm: 90, count: 1 }, { awning: { bays: 4 } }).leatherPerBayCm === 28.5, '٤ باكيات = ٢٨٫٥ سم للباكية');

console.log(fail ? `✗ ${fail} فشل من ${pass + fail}` : `✓ ${pass} اختبار ناجح`);
process.exit(fail ? 1 : 0);
