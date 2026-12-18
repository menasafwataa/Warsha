// الشيش الحصيرة: عدد الشرائح من الارتفاع، والإكسسوارات قواعد مش أرقام ثابتة.
import { slatCount, shutterReport, shutterSettings, SHUTTER_DEFAULTS } from '../shutter.js';

let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log('✗ ' + m); } };

ok(slatCount(90, {}) === 28, 'ارتفاع ٩٠ سم بخطوة ٣٫٢ = ٢٨ شريحة');
ok(slatCount(180, {}) === 56, 'ضعف الارتفاع = ضعف الشرائح');
ok(slatCount(0, {}) === 0, 'من غير ارتفاع مفيش شرائح');
ok(slatCount(90, { shutter: { pitchCm: 4.5 } }) === 20, 'خطوة أكبر = شرائح أقل');

const r = shutterReport({ widthCm: 50, heightCm: 90 }, {});
ok(r.rows.length === SHUTTER_DEFAULTS.accessories.length, 'كل بنود الإكسسوارات ظاهرة');
ok(r.rows.find((x) => x.name === 'سدة الشريحة').qty === 28, 'سدة الشريحة = عدد الشرائح');
ok(r.rows.filter((x) => x.name !== 'سدة الشريحة').every((x) => x.qty === 1), 'الباقي كمياته ثابتة');
ok(r.total === 28 + SHUTTER_DEFAULTS.accessories.length - 1, 'المجموع = مجموع البنود');

const custom = shutterSettings({ shutter: { accessories: [{ name: 'حمالة أمان', rule: 'fixed', value: 2 }, { name: 'سدة الشريحة', rule: 'slats', value: 0 }] } });
ok(custom.accessories.length === 2, 'الإعدادات بتستبدل قايمة الإكسسوارات');
const r2 = shutterReport({ widthCm: 50, heightCm: 96 }, { shutter: { accessories: custom.accessories, pitchCm: 3.2 } });
ok(r2.slats === 30 && r2.rows[0].qty === 2, 'القواعد المخصصة بتتطبق (٣٠ شريحة · حمالة ٢)');

console.log(fail ? `✗ ${fail} فشل من ${pass + fail}` : `✓ ${pass} اختبار ناجح`);
process.exit(fail ? 1 : 0);
