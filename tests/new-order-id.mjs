// «أمر جديد» ماياخدش معرّف أمر محفوظ: الحفظ بيعمل أمر جديد، والأمر القديم مايتغيّرش.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
let pass = 0;
const ok = (n, f) => { f(); pass++; console.log('  ✓ ' + n); };

const editor = app.slice(app.indexOf('function viewEditor(orderId)'), app.indexOf('function viewEditor(orderId)') + 4000);
const saveStart = app.indexOf('async function saveDraftInner(');
// لحد أول دالة بعدها — مش طول ثابت، عشان أي إضافة في نص الحفظ ما تفصلش الاختبار عن مكانه
const saveEnd = app.indexOf('\nfunction ', saveStart + 10);
const save = app.slice(saveStart, saveEnd > saveStart ? saveEnd : saveStart + 12000);

ok('شاشة «أمر جديد» بترمي معرّف أمر محفوظ من المسودة', () => {
  assert.ok(/if \(!existing && draft\.id && \(state\.orders \|\| \[\]\)\.some\(\(o\) => o\.id === draft\.id\)\) delete draft\.id;/.test(editor),
    'المسودة لسه بتاخد معرّف أمر محفوظ');
});

ok('الحفظ بيرفض الكتابة فوق أمر محفوظ من شاشة جديدة', () => {
  assert.ok(/if \(!existing && draft\.id && \(state\.orders \|\| \[\]\)\.some\(\(o\) => o\.id === draft\.id\)\) draft\.id = null;/.test(save),
    'الحفظ لسه بياخد معرّف موجود');
});

ok('الحفظ التلقائي بيقف بعد نجاح الحفظ', () => {
  assert.ok(/stopEditorAutoSave\(\);/.test(save), 'الحفظ التلقائي لسه بيرجّع المسودة');
  assert.ok(/editorAutoOff = true;/.test(app), 'مفيش قفل للحفظ التلقائي');
});

ok('المسودة :new بتتمسح بعد الحفظ', () => {
  assert.ok(/`unfinished-order:\$\{wid\(\)\}:new`/.test(save), 'مفتاح :new مش داخل في المسح');
});

console.log(`\n✓ ${pass} اختبار ناجح (معرّف الأمر الجديد)`);
