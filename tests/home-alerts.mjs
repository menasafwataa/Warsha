// تنبيهات الرئيسية: كانت ٣ أشرطة فوق بعض (نسخة متأخرة + فواتير مكررة + خزنة ناقصة)
// وتزق الشاشة لتحت. دلوقتي شريط واحد + سطر «+N حاجة كمان».
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const i18n = readFileSync(new URL('../i18n.js', import.meta.url), 'utf8');

let pass = 0;
const ok = (n, f) => { f(); pass += 1; console.log('  ✓ ' + n); };

const home = app.slice(app.indexOf('function viewHome('), app.indexOf('function viewConsumables('));

ok('التنبيهات متجمّعة في قايمة واحدة', () => {
  assert.ok(/const alerts = \[\];/.test(home), 'مفيش تجميع');
  for (const k of ['home.snapshotFailed', 'home.backupStale', 'dup.banner', 'cashfix.banner']) {
    assert.ok(home.includes(k), k + ' مش في التنبيهات');
  }
});

ok('بيظهر شريط واحد بس + سطر الباقي', () => {
  const bars = (home.match(/class="stalebar"/g) || []).length;
  assert.equal(bars, 2, 'عدد الأشرطة: ' + bars);
  assert.ok(/alerts\[0\]/.test(home), 'مفيش شريط أول');
  assert.ok(/home\.alertsBar/.test(home), 'مفيش سطر الباقي');
});

ok('سطر الباقي بيقول فيه كام حاجة ويفتح شاشة التصرف', () => {
  assert.ok(/t\('home\.alertsBar', \{ n: arDigits\(more\) \}\)/.test(home), 'العدد مش محسوب');
  assert.ok(/href="#\/settings\/danger"/.test(home), 'مش بيروح مكان التصرف');
});

ok('مفيش تنبيه بيتبلّع: التلاتة لسه في الكود', () => {
  assert.ok(/dupHomes\.count/.test(home) && /cashFixHome\.count/.test(home) && /stale\.show/.test(home) && /snapBroken/.test(home));
});

ok('النص في اللغتين', () => {
  assert.equal(i18n.split("'home.alertsBar'").length - 1, 2);
});

console.log(`\n✓ ${pass} اختبار ناجح (تنبيهات الرئيسية)`);
