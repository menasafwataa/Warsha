// التحويل بين المستودعات بأكتر من صنف في نفس المستند
import assert from 'node:assert/strict';
import { stockTransferRecord, transferProblems, transferBars, transferNeeds } from '../warehouses.js';

const doc = stockTransferRecord({
  fromId: 'w1', toId: 'w2', date: '2026-12-19',
  lines: [
    { profileSystem: 'ps1', role: 'frame', color: 'أبيض', bars: 4 },
    { profileSystem: 'ps1', role: 'sash', color: '', bars: 2 },
    { profileSystem: 'ps2', role: 'frame', color: 'أبيض', bars: 3 }
  ]
});
assert.equal(doc.lines.length, 3, 'التلات بنود اتحفظوا في نفس التحويل');
assert.equal(transferBars(doc), 9, 'الإجمالي مجموع البنود');
assert.deepEqual(transferProblems(doc), [], 'مستند سليم');

// بند بصفر أو بلا بنود: سبب واضح
assert.ok(transferProblems({ fromId: 'w1', toId: 'w2', lines: [{ profileSystem: 'ps1', bars: 0 }] }).includes('bars'));
assert.ok(transferProblems({ fromId: 'w1', toId: 'w2', lines: [] }).includes('lines'));

// نفس الصنف متكرر: المطلوب بيتجمع للمقارنة مع رصيد المصدر
const needs = transferNeeds([
  { profileSystem: 'ps1', role: 'frame', color: 'أبيض', bars: 3 },
  { profileSystem: 'ps1', role: 'frame', color: 'أبيض', bars: 4 },
  { profileSystem: 'ps2', role: 'frame', color: '', bars: 1 }
]);
assert.equal(needs['ps1|frame|أبيض'], 7, 'المجموع على نفس الصنف');
assert.equal(needs['ps2|frame|'], 1);

console.log('\n✓ 7 اختبار ناجح (تحويل بأكتر من صنف)\n');
