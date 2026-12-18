// كود التنشيط: بيتحقق منه الجهاز بنفسه (توقيع + بصمة + تاريخ). أي تلاعب في الكود يترفض.
import { deviceParts, deviceFingerprint, parseCode, verifyCode, licenseState, hasPro, shortCode } from '../license.js';

let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log('✗ ' + m); } };

const b64u = (buf) => Buffer.from(buf).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const { publicKey, privateKey } = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
const spki = b64u(await crypto.subtle.exportKey('spki', publicKey));
const sign = async (payload) => {
  const data = new TextEncoder().encode(JSON.stringify(payload));
  const sig = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, privateKey, data);
  return `WSH1.${b64u(new TextEncoder().encode(JSON.stringify(payload)))}.${b64u(sig)}`;
};

const fp = 'ABCD1234EFGH5678IJKL9012';
const good = await sign({ v: 1, fp, plan: 'pro', exp: '2027-12-31', features: ['*'] });

ok(parseCode(good)?.payload?.plan === 'pro', 'الكود بيتفك');
ok((await verifyCode(good, fp, new Date('2026-12-18'), spki)).ok, 'كود سليم لجهاز مطابق = مقبول');
ok((await verifyCode(good, 'OTHERDEVICE', new Date('2026-12-18'), spki)).why === 'device', 'كود جهاز تاني = مرفوض');
ok((await verifyCode(good, fp, new Date('2028-01-01'), spki)).why === 'expired', 'كود منتهي = مرفوض');
ok((await verifyCode(good, fp, new Date('2026-12-18'), 'MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAEVgvIih6qLSCXCbRITbDgKcL8L77oRYiGMPFTu68lJC7VlvkiQm00qj+XrWuHcnmF5wxt4iPS07Xj9Ryq9u+u0A==')).why === 'signature',
  'كود متوقّع بمفتاح تاني = مرفوض');
const tampered = good.replace(/WSH1\.([^.]{4})/, (m, p1) => `WSH1.${p1 === 'AAAA' ? 'BBBB' : 'AAAA'}`);
ok((await verifyCode(tampered, fp, new Date('2026-12-18'), spki)).ok === false, 'كود متلاعب فيه = مرفوض');
ok((await verifyCode('not-a-code', fp)).why === 'shape', 'كود مش على الشكل = مرفوض');

// حالة الباقة
ok(licenseState({}).pro === false, 'من غير كود = مجاني');
const lic = { license: { verified: true, payload: { v: 1, fp, plan: 'pro', exp: '2027-12-31', features: ['*'] } } };
ok(licenseState(lic, new Date('2026-12-18')).pro === true, 'كود سليم = مدفوع');
ok(licenseState(lic, new Date('2028-06-01')).pro === false, 'بعد الانتهاء = رجع مجاني');
ok(hasPro(lic, 'excel') === true, 'الباقة المفتوحة تفتح كل البنود');
const part = { license: { verified: true, payload: { v: 1, fp, plan: 'pro', exp: null, features: ['excel'] } } };
ok(hasPro(part, 'excel') === true && hasPro(part, 'users') === false, 'كود ببنود محددة يفتح المذكور بس');
ok(shortCode('ABCD1234') === 'ABCD-1234', 'كود الجهاز بيتقري بشرطات');
ok(deviceParts('x').includes('x') && (await deviceFingerprint('x')).length === 24, 'بصمة الجهاز ثابتة الطول');

console.log(fail ? `✗ ${fail} فشل من ${pass + fail}` : `✓ ${pass} اختبار ناجح`);
process.exit(fail ? 1 : 0);
// payload معدّل بإيد (من نسخة احتياطية) من غير تحقق = مجاني
{
  const forged = { license: { payload: { v: 1, fp, plan: 'pro', exp: null, features: ['*'] } } };
  const st = licenseState(forged);
  ok(st.pro === false, 'payload من غير verified = مش مدفوع');
  ok(hasPro(forged, 'profits') === false, 'الأرباح مقفولة على payload معدّل');
}
