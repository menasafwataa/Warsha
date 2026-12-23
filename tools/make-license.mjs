// توليد أكواد تنشيط الباقة المدفوعة — بيتشغّل عند صاحب البرنامج/الموزّع، **مش عند المستخدم**.
//
// ليه ملف لوحده: البرنامج بيتحقق من الكود بمفتاح **عام** جوّاه (license.js)، والتوقيع بيحصل
// بالمفتاح **الخاص** اللي ماينفعش يبقى في الريبو ولا في الموقع. الملف ده هو المكان الوحيد
// اللي بيلمس المفتاح الخاص، وبيتشغّل على جهاز صاحب البرنامج بس.
//
// الاستخدام:
//   # مرة واحدة: توليد زوج مفاتيح جديد (لو مش عندك)
//   node tools/make-license.mjs keygen --out ~/warsha-key.json
//     → بيطبع المفتاح العام (يترمي في license.js في PUBLIC_KEY_SPKI) وبيحفظ الخاص في الملف
//
//   # لكل عميل: توقيع كود
//   node tools/make-license.mjs sign --key ~/warsha-key.json --device C582-A12C-934E-384C-B5C5-94C6 --exp 2027-12-31
//     → بيطبع WSH1.... (ده اللي بيتبعت للعميل)
//
//   --features all | profits,excel,users,branches,video   (الافتراضي all)
import { readFileSync, writeFileSync } from 'node:fs';

const args = process.argv.slice(2);
const cmd = args[0];
const flag = (name, def = '') => {
  const i = args.indexOf('--' + name);
  return i >= 0 && args[i + 1] ? args[i + 1] : def;
};

const b64u = (buf) => Buffer.from(buf).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64u = (s) => Buffer.from(String(s).replace(/-/g, '+').replace(/_/g, '/'), 'base64');

if (cmd === 'keygen') {
  const out = flag('out', 'warsha-key.json');
  const { publicKey, privateKey } = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
  const spki = b64u(await crypto.subtle.exportKey('spki', publicKey));
  const jwk = await crypto.subtle.exportKey('jwk', privateKey);
  writeFileSync(out, JSON.stringify(jwk, null, 2), { mode: 0o600 });
  console.log('المفتاح الخاص اتحفظ في: ' + out + '  (خليه بره الريبو — مايتعملش commit)');
  console.log('\nحط السطر ده في license.js مكان PUBLIC_KEY_SPKI:\n');
  console.log(spki);
  process.exit(0);
}

if (cmd === 'sign') {
  const keyFile = flag('key', 'warsha-key.json');
  const device = flag('device');
  const exp = flag('exp', '');
  const features = flag('features', 'all');
  if (!device) { console.error('لازم --device (كود الجهاز اللي العميل نسخه، بالشرطات أو من غيرها)'); process.exit(1); }
  const fp = String(device).replace(/-/g, '').trim().toUpperCase();
  if (fp.length < 8) { console.error('كود الجهاز قصير — انسخه من شاشة «الباقة» كامل'); process.exit(1); }
  const jwk = JSON.parse(readFileSync(keyFile, 'utf8'));
  const privateKey = await crypto.subtle.importKey('jwk', jwk, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const payload = {
    v: 1,
    fp,
    plan: 'pro',
    exp: exp || null,
    features: features === 'all' ? ['*'] : String(features).split(',').map((x) => x.trim()).filter(Boolean)
  };
  const data = new TextEncoder().encode(JSON.stringify(payload));
  const sig = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, privateKey, data);
  const code = `WSH1.${b64u(new TextEncoder().encode(JSON.stringify(payload)))}.${b64u(new Uint8Array(sig))}`;
  console.log(JSON.stringify(payload));
  console.log('\nكود التنشيط:\n' + code);
  process.exit(0);
}

console.log('استخدام:\n  node tools/make-license.mjs keygen --out warsha-key.json\n  node tools/make-license.mjs sign --key warsha-key.json --device C582-A12C-934E --exp 2027-12-31 [--features all]');
process.exit(1);
