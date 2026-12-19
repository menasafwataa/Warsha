// شريط تذكير النسخة: «آخر نسخة ملف» بيتقرا من المكان اللي بيتكتب فيه فعلًا.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { backupWarning } from '../snapshots.js';

const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
let pass = 0;
const ok = (n, f) => { f(); pass++; console.log('  ✓ ' + n); };

ok('النسخة بتتكتب في مستند الورشة كمان', () => {
  const i = app.indexOf('lastFileAt: new Date().toISOString()');
  assert.ok(i > 0, 'مفيش كتابة لوقت النسخة');
  const around = app.slice(i, i + 600);
  assert.ok(/await saveWorkshop\(\)/.test(around), 'مش بيتكتب في مستند الورشة');
});

ok('التحميل بياخد الأحدث بين settings/main ومستند الورشة', () => {
  assert.ok(/async function syncBackupStamp\(\)/.test(app), 'مفيش مزامنة');
  assert.ok(/String\(a\) > String\(b\)/.test(app), 'مش بيقارن الأحدث');
  assert.ok(/await syncBackupStamp\(\)/.test(app), 'مش بتتنادى بعد التحميل');
});

ok('مفيش نسخة: الشريط بيقول إن فيه نسخة', () => {
  const w = backupWarning(null, { days: 7 });
  assert.equal(w.show, true);
});

ok('نسخة جديدة: الشريط بيختفي', () => {
  const w = backupWarning({ at: new Date().toISOString() }, { days: 7 });
  assert.equal(w.show, false);
});

ok('نسخة قديمة: بيقول بقالها كام يوم', () => {
  const old = new Date(Date.now() - 10 * 86400000).toISOString();
  const w = backupWarning({ at: old }, { days: 7 });
  assert.equal(w.show, true);
  assert.ok(/\d/.test(w.text), w.text);
});

console.log(`\n✓ ${pass} اختبار ناجح (تذكير النسخة)`);
