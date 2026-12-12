// الليزر البلوتوث: تحويل القراءة لوحدات البرنامج، رفض اللي برة المدى، ورجوع يدوي آمن.
import { parseReading, toCm, toMm, readingForField, readingNote, LASER_PROFILES, LASER_STATUS, bluetoothSupported, MIN_MM, MAX_MM, profileById, decodeCandidates, bestReading, learnedProfile, DECODE_FORMATS } from '../laser.js';

let pass = 0;
const fails = [];
const ok = (c, n, x = '') => { if (c) pass++; else fails.push(n + (x ? ' — ' + x : '')); };

// ١) تحويل الوحدات
{
  ok(parseReading('1.234 m').mm === 1234, 'متر', JSON.stringify(parseReading('1.234 m')));
  ok(parseReading('123.4cm').mm === 1234, 'سنتيمتر');
  ok(parseReading('1234mm').mm === 1234, 'مليمتر');
  ok(parseReading('1,234 م').mm === 1234, 'فاصلة عربية و«م»', JSON.stringify(parseReading('1,234 م')));
  ok(parseReading('1٫234 متر').mm === 1234, 'فاصلة عشرية عربية', JSON.stringify(parseReading('1٫234 متر')));
  ok(toCm(1234) === 123.4 && toMm(1234) === 1234, 'سم ومم');
  ok(readingForField('1.234 m', 'cm').value === 123.4, 'خانة سم');
  ok(readingForField('1.234 m', 'mm').value === 1234, 'خانة مم');
}

// ٢) خارج المدى بيترفض — مفيش رقم بيتكتب
{
  ok(parseReading('99 m').error === 'out-of-range', '٩٩ متر مرفوض', JSON.stringify(parseReading('99 m')));
  ok(parseReading('25 m').error === 'out-of-range', '٢٥ متر مرفوض (أكبر من ٢٠)');
  ok(parseReading('-3 m').error === 'out-of-range', 'السالب مرفوض');
  ok(parseReading('0.01 m').error === 'out-of-range', '١ سم مرفوض');
  ok(parseReading('0').error === 'out-of-range', 'صفر مرفوض');
  ok(parseReading('abc').error === 'no-number', 'نص من غير رقم');
  ok(parseReading('').error === 'no-number', 'فاضي');
  ok(MIN_MM === 50 && MAX_MM === 20000, 'المدى ٥ سم — ٢٠ متر');
  ok(readingForField('99 m', 'cm').error === 'out-of-range', 'الخانة مابتتكتبش لو برة المدى');
}

// ٣) بايتات من الجهاز (uint16/uint32 صغيرة = مم)
{
  const b16 = new Uint8Array([0x34, 0x04]).buffer; // 1076 مم
  ok(parseReading(b16).mm === 1076, 'uint16 مم', JSON.stringify(parseReading(b16)));
  const b32 = new Uint8Array([0x00, 0x10, 0x00, 0x00]).buffer; // 4096 مم
  ok(parseReading(b32).mm === 4096, 'uint32 مم', JSON.stringify(parseReading(b32)));
}

// ٤) الرجوع اليدوي: مفيش دعم بلوتوث = مفيش زرار، ومفيش تغيير في الإدخال
{
  ok(bluetoothSupported({}) === false, 'متصفح مش داعم');
  ok(bluetoothSupported({ bluetooth: { requestDevice() {} } }) === true, 'متصفح داعم');
  ok(readingNote({ error: 'no-number' }) === '', 'مفيش ملاحظة لو مفيش قراءة');
  ok(readingNote({ value: 123.4 }, (n) => String(n)) === 'من الليزر — 123.4', 'الملاحظة بتقول من الليزر');
}

// ٥) البروفايلات: مفيش ماركة مدّعى إنها شغالة من غير تجربة
{
  ok(LASER_PROFILES.length >= 5, 'الماركات الشائعة موجودة', String(LASER_PROFILES.length));
  for (const b of ['Bosch', 'Mileseey', 'Duka', 'Huepar', 'S2']) {
    ok(LASER_PROFILES.some((p) => p.brand === b), 'ماركة ' + b);
  }
  ok(LASER_PROFILES.every((p) => p.status === LASER_STATUS.needsDevice), 'كلها معلّمة «محتاج تجربة» لحد ما نتأكد');
  ok(LASER_PROFILES.every((p) => typeof p.id === 'string' && p.brand && Array.isArray(p.models)), 'كل بروفايل فيه اسم وماركة وموديلات');
  ok(profileById('bosch').brand === 'Bosch', 'البحث بالمعرّف');
}

// ٦) وضع التعلّم: فك البايتات لكل صيغة
{
  const f32 = new ArrayBuffer(4); new DataView(f32).setFloat32(0, 1.234, true);
  const f32be = new ArrayBuffer(4); new DataView(f32be).setFloat32(0, 1.234, false);
  const f64 = new ArrayBuffer(8); new DataView(f64).setFloat64(0, 2.5, true);
  const u16 = new ArrayBuffer(2); new DataView(u16).setUint16(0, 1234, true);
  const u32 = new ArrayBuffer(4); new DataView(u32).setUint32(0, 1234, true);
  const ascii = new TextEncoder().encode('1.234 m').buffer;
  const u24 = new Uint8Array([0xD2, 0x04, 0x00]).buffer; // 1234 مم
  ok(bestReading(ascii).mm === 1234, 'نص ASCII', JSON.stringify(bestReading(ascii)));
  ok(decodeCandidates(f32).some((c) => c.format === 'float32-le' && Math.round(c.mm) === 1234), 'float32 LE (متر)');
  ok(decodeCandidates(f32be).some((c) => c.format === 'float32-be'), 'float32 BE');
  ok(decodeCandidates(f64).some((c) => c.mm === 2500), 'float64');
  ok(decodeCandidates(u16).some((c) => c.format === 'uint16-le' && c.mm === 1234), 'uint16 LE مم');
  ok(decodeCandidates(u32).some((c) => c.format === 'uint32-le' && c.mm === 1234), 'uint32 LE مم');
  ok(decodeCandidates(u24).some((c) => c.format === 'uint24-le' && c.mm === 1234), 'uint24 LE مم');
  ok(DECODE_FORMATS.length >= 10, 'الصيغ المسجلة', String(DECODE_FORMATS.length));
}

// ٧) الجهاز المش مفهوم بيقول «مش مفهوم» ومفيش تخمين
{
  const junk = new Uint8Array([0, 0, 0, 0]).buffer;
  ok(bestReading(junk) === null, 'أصفار = مش مفهوم');
  ok(decodeCandidates(new Uint8Array([]).buffer).length === 0, 'بايتات فاضية');
  const huge = new ArrayBuffer(4); new DataView(huge).setFloat32(0, 99, true);
  ok(bestReading(huge) === null, 'قراءة ٩٩ متر مرفوضة');
  const neg = new ArrayBuffer(4); new DataView(neg).setFloat32(0, -1.5, true);
  ok(bestReading(neg) === null, 'السالب مرفوض');
  const prof = learnedProfile('Mileseey X5', { format: 'float32-le', unit: 'm' });
  ok(prof && prof.status === 'learned' && prof.parser === 'float32-le', 'بروفايل متعلّم', JSON.stringify(prof));
  ok(learnedProfile('x', null) === null, 'مفيش بروفايل من غير قراءة');
}


if (fails.length) {
  console.error(`\n✗ ${fails.length} اختبار فشل من ${pass + fails.length}`);
  for (const f of fails) console.error('  - ' + f);
  process.exit(1);
}
console.log(`✓ ${pass} اختبار ناجح (الليزر)`);
