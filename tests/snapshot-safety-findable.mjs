// وعد «هتتحفظ نسخة أمان قبل الاسترجاع» لازم المستخدم يلاقيها بعد كده.
// كان: النسخة بتتحفظ فعلًا (sanaie-snapshots) وتتقرا تاني، بس الشاشة بتقول «رجعت البيانات»
// وخلاص — مفيش مكان يقول النسخة فين ولا زرار ينزّلها، والقايمة كانت بتسمّي كل النسخ
// «يدوية» فنسخة الأمان مش مميزة عن نسخة عملها بإيده.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const i18n = readFileSync(new URL('../i18n.js', import.meta.url), 'utf8');
let pass = 0;
const ok = (n, f) => { f(); pass += 1; console.log('  ✓ ' + n); };

ok('نسخة الأمان بترجع مع نتيجة الاسترجاع (id + تاريخ + حجم)', () => {
  assert.ok(/safety: safety \|\| null \}/.test(app), 'restorePayload مش بيرجّع نسخة الأمان');
  assert.ok(/return \{ id: rec\.id, at: rec\.at, records, bytes: rec\.bytes \};/.test(app), 'نسخة الأمان من غير تاريخ');
});

ok('بعد الاسترجاع الشاشة بتقول النسخة فين وبتدي زرار تنزيل', () => {
  const at = app.indexOf("const fresh = $('#restoreOut');");
  assert.ok(at > 0, 'مفيش موضع رسالة الاسترجاع');
  const block = app.slice(at, at + 1400);
  assert.ok(/snap\.safetySaved/.test(block), 'مفيش سطر بيقول النسخة اتحفظت إمتى وفيها كام سجل');
  assert.ok(/id="safetyDl"/.test(block), 'مفيش زرار تنزيل للنسخة');
  assert.ok(/downloadSnapshot\(r\.safety\.id/.test(block), 'الزرار مش بينزّل النسخة نفسها');
  assert.ok(/snap\.safetyWhere/.test(block), 'مفيش مكان بيقول النسخة محفوظة فين');
});

ok('قايمة النسخ في الإعدادات فيها تاريخ وحجم وتنزيل لكل نسخة', () => {
  assert.ok(/data-snapdownload=/.test(app), 'مفيش زرار تنزيل في القايمة');
  assert.ok(/snapSize\(s\.bytes\)/.test(app), 'الحجم مش معروض');
  assert.ok(/snapKind\(s\.kind\)/.test(app), 'نوع النسخة مش معروض صح');
  assert.ok(/box\.querySelectorAll\('\[data-snapdownload\]'\)/.test(app), 'زرار التنزيل مش متوصل');
});

ok('نسخة الأمان مالهاش اسم «يدوية» — كل نوع له اسمه', () => {
  const k = app.indexOf('const snapKind = (kind)');
  const body = app.slice(k, k + 500);
  assert.ok(/'before-restore'/.test(body), 'نوع before-restore مش متسمّى');
  assert.ok(/'before-reset'/.test(body), 'نوع before-reset مش متسمّى');
  assert.ok(/'before-migration'/.test(body), 'نوع before-migration مش متسمّى');
  assert.ok(!/kind === 'auto' \? t\('set\.auto'\) : t\('set\.manual'\)/.test(app), 'لسه في اسمين بس');
});

ok('مسار الاسترجاع المشفّر كمان بيتحقق من نسخة الأمان قبل الاستبدال', () => {
  const at = app.indexOf('restore.onclick=async()=>{');
  const block = app.slice(at, at + 900);
  assert.ok(/safetySnapshot\('before-restore'\)/.test(block), 'لسه بياخد نسخة من غير تحقق');
  assert.ok(/if \(!safety\)/.test(block), 'مفيش بوابة إيقاف');
  assert.ok(/backup\.safetyFailed/.test(block), 'مفيش رسالة بتقول ليه اتوقف');
});

ok('كل النصوص موجودة بالعربي والإنجليزي', () => {
  for (const key of ['snap.kindBeforeRestore', 'snap.kindBeforeReset', 'snap.kindBeforeMigration',
    'snap.download', 'snap.downloaded', 'snap.gone', 'snap.safetySaved', 'snap.safetyDownload',
    'snap.safetyWhere', 'snap.listTitle', 'snap.safetyKeep', 'backup.safetyFailed']) {
    const hits = i18n.split(`'${key}'`).length - 1;
    assert.equal(hits, 2, `المفتاح ${key} مش في اللغتين (${hits})`);
  }
});

ok('سطر الاحتفاظ مكتوب تحت القايمة على الشاشة', () => {
  const at = app.indexOf("t('snap.listTitle')");
  const block = app.slice(at, at + 400);
  assert.ok(/t\('snap\.safetyKeep'\)/.test(block), 'السطر مش تحت عنوان القايمة');
});

console.log(`  ${pass} checks`);
