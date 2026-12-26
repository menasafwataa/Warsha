// اسم ملف PDF للتنزيل: كروم بيرمي الاسم العربي ويسمّي الملف «download» من غير امتداد
// (اتقاس: «فاتورة-1.pdf» نزل «download»). الاسم للتنزيل بقى لاتيني، والعربي فضل للمشاركة.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
let pass = 0;
const ok = (n, f) => { f(); pass += 1; console.log('  \u2713 ' + n); };
const at = app.indexOf('async function saveDocPdf(');
const body = app.slice(at, at + 2400);

ok('الدالة بتاخد اسم تنزيل لاتيني منفصل عن اسم المشاركة', () => {
  assert.ok(body.includes("downloadName = ''"), 'مفيش downloadName');
  assert.ok(body.includes('const asciiName'), 'مفيش اسم لاتيني');
});

ok('الحروف غير اللاتينية بتتشال من اسم التنزيل', () => {
  assert.ok(body.includes('\\x20-\\x7E'), 'مفيش تنضيف للحروف غير اللاتينية');
});

ok('فاتورة العميل بتنزل باسم لاتيني فيه رقمها', () => {
  assert.ok(app.includes('downloadName:'), 'مفيش downloadName في نداء الفاتورة');
  assert.ok(app.includes("'invoice-'"), 'اسم تنزيل الفاتورة مش لاتيني');
});

ok('الامتداد pdf مضمون في الاسم اللاتيني', () => {
  assert.ok(body.includes('return ' + '`${downloadName}.pdf`') || body.includes('.pdf`'), 'الامتداد مش مضمون');
});

console.log(`\n${pass} tests passed`);