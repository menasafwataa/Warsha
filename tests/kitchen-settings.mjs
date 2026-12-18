// إعدادات المطبخ: مقاس الدرفة من الإعدادات، السماكات، مساحة الركنة، وقوالب الوحدات.
import { kitchenSettings, doorSize, partThicknessMm, cornerAreaCm2, unitTemplate, templateAreaCm2, templateSummary } from '../kitchens.js';

let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log('✗ ' + m); } };

const def = kitchenSettings({});
ok(def.trimMm === 25 && def.fillerGapCm === 4, 'الافتراضيات موجودة');
ok(doorSize(60, 85, {}).wCm === 52.5 && doorSize(60, 85, {}).hCm === 77.5, 'درفة ٦٠×٨٥ = 52.5×77.5');

const wider = kitchenSettings({ kitchen: { doorWidthTrimMm: 5, doorHeightTrimMm: 5 } });
ok(doorSize(60, 85, { kitchen: wider }).wCm === 54.5 && doorSize(60, 85, { kitchen: wider }).hCm === 79.5, 'خصم أقل = درفة أكبر');

const handle = doorSize(60, 85, { kitchen: { integratedHandle: true } });
const handleLow = doorSize(60, 85, { kitchen: { integratedHandle: true, lowClearance: true } });
ok(handle.hCm < 77.5, 'المقبض المدمج بيقص من ارتفاع الدرفة');
ok(handleLow.hCm > handle.hCm, 'الخلوص المنخفض بيرجّع جزء من الارتفاع');

ok(partThicknessMm('shelf', {}) === 18, 'سماكة الرف الافتراضية');
ok(partThicknessMm('shelf', { kitchen: { diffThickness: true, thicknessMm: { shelf: 25, side: 18 } } }) === 25, 'سماكة مختلفة للرف لما الخيار مفعّل');
ok(partThicknessMm('side', { kitchen: { diffThickness: true, thicknessMm: { shelf: 25, side: 18 } } }) === 18, 'الجنب سماكته لوحده');

ok(cornerAreaCm2({}) === 400, 'ركنة ٢٠×٢٠ = ٤٠٠ سم²');
ok(cornerAreaCm2({ kitchen: { corner: { lengthCm: 20, widthCm: 20, wallAngleDeg: 45 } } }) === 200, 'زاوية ٤٥° بتغيّر مساحة الركنة');

const tpl = unitTemplate({ name: 'وحدة ٦٠', parts: [
  { role: 'side', wCm: 60, hCm: 85, count: 2 }, { role: 'shelf', wCm: 56, hCm: 56, count: 2 },
  { role: 'back', wCm: 60, hCm: 85, count: 1 }, { role: 'door', wCm: 52.5, hCm: 77.5, count: 2 }
] });
ok(tpl.parts.length === 4, 'القالب بيحفظ الأجزاء');
ok(templateAreaCm2(tpl) === 29709.5, 'مساحة القالب = مجموع الأجزاء');
ok(/جنب 2/.test(templateSummary(tpl)) && /درفة 2/.test(templateSummary(tpl)), 'ملخص القالب بيقول الأجزاء');
ok(unitTemplate({ name: 'فاضي', parts: [{ role: 'side', wCm: '', hCm: '', count: 2 }] }).parts.length === 0, 'جزء من غير مقاس مش بيتحفظ');

console.log(fail ? `✗ ${fail} فشل من ${pass + fail}` : `✓ ${pass} اختبار ناجح`);
process.exit(fail ? 1 : 0);
