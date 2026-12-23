// بناء تجريبي **منفصل** للباقة المدفوعة — عشان تقدر تجرب الميزات المدفوعة من غير كود إنتاج.
//
// ليه ملف لوحده: البناء المنشور بيستخدم المفتاح العام الحقيقي، ومفيش أي باراميتر في الموقع
// بيفتح المدفوع (أي بارامتر زي كده معناه إن أي حد يفتح المدفوع بكلمة). فالطريق النضيف:
// نسخة تانية على جهازك بمفتاح **اختبار**، وكود بيتولّد بنفس المولّد.
//
// الخطوات:
//   node tools/make-license.mjs keygen --out dev/key.json     # مرة واحدة (المفتاح الخاص بره الريبو)
//   node tools/build-dev.mjs                                  # يبني dev/site/ بمفتاح الاختبار
//   node tools/make-license.mjs sign --key dev/key.json --device <كود الجهاز> --exp 2027-12-31
//   cd dev/site && python3 -m http.server 8000                # افتح http://localhost:8000
//   شاشة «الباقة» → الصق الكود → «فعّل الباقة»
//
// dev/ متجاهَل في .gitignore — المفتاح الخاص والبناء التجريبي مايتكومّتش ولا يتنشروا.
import { readFileSync, writeFileSync, cpSync, rmSync, existsSync } from 'node:fs';

const KEY = 'dev/key.json';
const OUT = 'dev/site';
if (!existsSync(KEY)) {
  console.error('مفيش ' + KEY + ' — شغّل الأول:\n  node tools/make-license.mjs keygen --out ' + KEY);
  process.exit(1);
}
const jwk = JSON.parse(readFileSync(KEY, 'utf8'));
// المفتاح العام بيتكوّن من x/y اللي في المفتاح الخاص (JWK الخاص مش بيصدّر spki)
const pubJwk = { kty: 'EC', crv: jwk.crv || 'P-256', x: jwk.x, y: jwk.y };
const pub = await crypto.subtle.importKey('jwk', pubJwk, { name: 'ECDSA', namedCurve: 'P-256' }, true, ['verify']);
const spki = Buffer.from(await crypto.subtle.exportKey('spki', pub)).toString('base64');

// نسخة من التطبيق (من غير اللي مالوش لازمة في بناء تجريبي)
rmSync(OUT, { recursive: true, force: true });
cpSync('.', OUT, {
  recursive: true,
  filter: (src) => !/(^|\/)(\.git|apk|videos|dev|tests)(\/|$)/.test(src)
});

// مفتاح الاختبار بدل مفتاح الإنتاج — في النسخة دي بس
const licPath = OUT + '/license.js';
const lic = readFileSync(licPath, 'utf8');
const replaced = lic.replace(/const PUBLIC_KEY_SPKI = '[^']+';/, `const PUBLIC_KEY_SPKI = '${spki}';`);
if (replaced === lic) { console.error('مش لاقي PUBLIC_KEY_SPKI في license.js'); process.exit(1); }
writeFileSync(licPath, replaced);

// **مهم:** التطبيق بيحمّل الحزمة (app.bundle.<hash>.js) مش ملفات المصدر — فلازم
// نعيد البناء بعد تبديل المفتاح، وإلا الحزمة تفضل بمفتاح الإنتاج والكود يترفض.
const { execFileSync } = await import('node:child_process');
execFileSync(process.execPath, ['tools/build-bundle.mjs'], { cwd: OUT, stdio: 'inherit' });
execFileSync(process.execPath, ['tools/hash-bundle.mjs'], { cwd: OUT, stdio: 'inherit' });
// الحزمة اتنیات — مش محتاجين أدوات البناء ولا الحزم في النسخة اللي هتتشغّل
rmSync(OUT + '/node_modules', { recursive: true, force: true });
rmSync(OUT + '/tools', { recursive: true, force: true });

console.log('✓ المفتاح العام بتاع الاختبار اتحط في ' + licPath);
console.log('  المفتاح العام: ' + spki);
console.log('\nالخطوة اللي بعدها:');
console.log('  node tools/make-license.mjs sign --key ' + KEY + ' --device <كود الجهاز> --exp 2027-12-31');
console.log('  cd ' + OUT + ' && python3 -m http.server 8000');
