// الليزر البلوتوث: تحويل القراءة لوحدات البرنامج، رفض اللي برة المدى، ورجوع يدوي آمن.
import { parseReading, toCm, toMm, readingForField, readingNote, LASER_PROFILES, LASER_STATUS, bluetoothSupported, MIN_MM, MAX_MM, profileById } from '../laser.js';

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
  ok(parseReading('0.01 m').error === 'out-of-range', '١ سم مرفوض');
  ok(parseReading('0').error === 'zero', 'صفر مرفوض');
  ok(parseReading('abc').error === 'no-number', 'نص من غير رقم');
  ok(parseReading('').error === 'no-number', 'فاضي');
  ok(MIN_MM === 50 && MAX_MM === 50000, 'المدى ٥ سم — ٥٠ متر');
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

if (fails.length) {
  console.error(`\n✗ ${fails.length} اختبار فشل من ${pass + fails.length}`);
  for (const f of fails) console.error('  - ' + f);
  process.exit(1);
}
console.log(`✓ ${pass} اختبار ناجح (الليزر)`);
