// التصفير كان بيعتمد على تنزيل ملف، والبرنامج مش قادر يعرف إن المتصفح منع التنزيل.
// لو التنزيل اتلغى والدفتر اتمسح، مفيش نسخة في أي مكان. لازم نسخة جوه الجهاز
// تتكتب وتتقرا تاني قبل أول مسح، وزرار يرجّعها بعد التصفير.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
let pass = 0;
const ok = (n, f) => { f(); pass += 1; console.log('  ✓ ' + n); };

const start = app.indexOf("root.querySelector('#resetBtn').onclick");
const end = app.indexOf('function customerMeasurementsCard', start);
const reset = app.slice(start, end > start ? end : start + 6000);

ok('النسخة الداخلية بتتعمل وتتقرا تاني قبل أي مسح', () => {
  assert.ok(/takeSnapshot\('before-reset'\)/.test(reset), 'مفيش نسخة أمان داخلية');
  const snapAt = reset.indexOf("takeSnapshot('before-reset')");
  const verifyAt = reset.indexOf('getSnapshot(safety.id)');
  const clearAt = reset.indexOf('db.clearStore');
  assert.ok(snapAt > 0 && verifyAt > snapAt, 'النسخة مش بتتقرا تاني');
  assert.ok(clearAt > verifyAt, 'المسح بيحصل قبل التحقق من النسخة');
});

ok('لو النسخة ما اتكتبتش، التصفير بيتوقف ومفيش حاجة بتتمسح', () => {
  const guardAt = reset.indexOf('if (!safety) {');
  const clearAt = reset.indexOf('db.clearStore');
  assert.ok(guardAt > 0, 'مفيش بوابة إيقاف');
  assert.ok(guardAt < clearAt, 'البوابة بعد المسح');
  assert.ok(/t\('saf\.stopped'\)/.test(reset), 'مفيش رسالة بتقول إن التصفير اتوقف');
});

ok('التنزيل محاولة مش شرط', () => {
  assert.ok(/try \{ await downloadBackupNow/.test(reset), 'التنزيل لسه بيمنع التصفير لو فشل');
});

ok('بعد التصفير الشاشة بتعرض النسخة وزرار استرجاع', () => {
  assert.ok(/state\.justReset = \{ id: safety\.id/.test(reset), 'النسخة مش محفوظة للعرض');
  assert.ok(/#undoReset/.test(app), 'مفيش زرار استرجاع');
  assert.ok(/restorePayload\(obj\)/.test(app.slice(app.indexOf('#undoReset'), app.indexOf('#undoReset') + 900)), 'الزرار مش بيرجّع النسخة');
});

ok('النسخة بتتشال بعد استرجاع ناجح (واحدة بس)', () => {
  const at = app.indexOf('#undoReset');
  const block = app.slice(at, at + 900);
  assert.ok(/deleteSnapshot\(state\.justReset\.id\)/.test(block), 'النسخة بتتراكم');
});

console.log(`\n✓ ${pass} اختبار ناجح (نسخة الأمان قبل التصفير)`);
