// صيغة تاريخ واحدة: نفس اليوم كان بيتكتب «01/12/2026» في سجل الخزنة و«١ ديسمبر ٢٠٢٦»
// في كشف المورد — على نفس الشاشة. صاحب الورشة بيطبع للعميل، والورقة لازم تكون بصيغة واحدة.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { docDate, docDateAny } from '../branding.js';

const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
let pass = 0;
const ok = (n, f) => { f(); pass += 1; console.log('  ✓ ' + n); };

ok('moveDate بترجع نفس صيغة arDate', () => {
  const at = app.indexOf('function moveDate(d)');
  assert.ok(at > 0, 'moveDate مش موجودة');
  const body = app.slice(at, at + 320);
  assert.ok(/arDate\(d\)/.test(body), 'moveDate لسه بصيغتها');
  assert.ok(!/\$\{t\[2\]\}\/\$\{t\[1\]\}\/\$\{t\[0\]\}/.test(body), 'لسه بترجع dd/mm/yyyy');
});

ok('مفيش صيغة أرقام تاريخ متبقية في الشاشات', () => {
  assert.ok(!/MOVE_MONTHS/.test(app), 'لسه فيه جدول شهور خاص بالحركات');
});

ok('مستندات الطباعة بتاخد التاريخ من دالة واحدة', () => {
  for (const fn of ['function openPrintDoc(', 'function printPaper(', 'function printReport(']) {
    const at = app.indexOf(fn);
    assert.ok(at > 0, `${fn} مش موجودة`);
    const body = app.slice(at, at + 5000);
    assert.ok(/arDate|revDate|moveDate/.test(body), `${fn} مش بيستخدم دالة التاريخ الموحّدة`);
  }
});

ok('رأس الجدول بيتكرر على كل صفحة في الطباعة', () => {
  const at = app.indexOf("style.id = 'printStyle'");
  assert.ok(at > 0, 'مفيش ستايل طباعة');
  const block = app.slice(at, at + 1200);
  assert.ok(/#printHost thead\{display:table-header-group/.test(block), 'رأس الجدول مش بيتكرر');
  assert.ok(/break-inside:avoid/.test(block), 'الصفوف بتتقسم بين صفحتين');
});

ok('تاريخ الورقة المطبوعة بنفس صيغة الشاشة', () => {
  assert.equal(docDate('2026-12-26'), '26 ديسمبر 2026');
  assert.equal(docDate('2026-12-26', 'en'), '26 December 2026');
  assert.equal(docDate('2026-01-05'), '5 يناير 2026');
  assert.equal(docDateAny('26/12/2026'), '26 ديسمبر 2026');
  assert.equal(docDateAny('2026-12-26', 'en'), '26 December 2026');
  assert.ok(!/\d{1,2}\/\d{1,2}\/\d{4}/.test(docDate('2026-12-26')), 'لسه بترجع dd/mm/yyyy');
});

ok('الترجمة بتشتغل تاني بعد بناء المحتوى، وبتسيب بيانات المستخدم', () => {
  assert.ok(/function watchTranslation/.test(app), 'مفيش مراقب للترجمة بعد الرسم');
  assert.ok(/watchTranslation\(\);/.test(app), 'المراقب مش متوصل بالرسم');
  const at = app.indexOf('function watchTranslation');
  const body = app.slice(at, at + 900);
  assert.ok(/getLang\(\) !== 'en'/.test(body), 'المراقب شغال في العربي كمان');
  assert.ok(/translationBusy/.test(body), 'مفيش حماية من حلقة لا نهائية');
  assert.ok(/childList: true, subtree: true/.test(body), 'المراقب مش شايف المحتوى اللي بيتضاف');
});

console.log(`  ${pass} checks`);
