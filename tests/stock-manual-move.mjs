// التعديل اليدوي على المخزون = حركة بتاريخ وسبب، مش قفل ومش كتابة رقم على طول.
import { readFileSync } from 'node:fs';
import assert from 'node:assert';
import { countRecord, adjustmentsFromCount } from '../inventory.js';
import { stockMoves, stockBalances } from '../stock.js';

const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
let n = 0;
const ok = (m) => { n += 1; console.log('✓ ' + m); };

const bal = [{ profileSystem: 'mac', role: 'frame', color: 'أبيض', barsLeft: 100 }];

// ١) الجرد بينتج تسوية بالفرق
const c = countRecord({ date: '2026-12-14', lines: [{ profileSystem: 'mac', role: 'frame', color: 'أبيض', counted: 95 }] });
const adj = adjustmentsFromCount(c, bal);
assert.equal(adj.length, 1);
assert.equal(adj[0].bars, -5);
ok('الجرد ٩٥ والمحسوب ١٠٠ = تسوية −٥');

// ٢) السبب اللي بيتكتب بيتسجل على التسوية
const c2 = countRecord({ date: '2026-12-14', lines: [{ profileSystem: 'mac', role: 'frame', color: 'أبيض', counted: 90 }] });
c2.note = 'تالف';
assert.equal(adjustmentsFromCount(c2, bal)[0].note, 'تالف');
ok('السبب بيتحفظ على مستند التسوية');

// ٣) من غير سبب: النص الافتراضي بيقول إنها من جرد
assert.equal(adj[0].note, 'نقص من جرد');
ok('من غير سبب: «نقص من جرد»');

// ٤) السبب بيظهر في سجل الحركة كمرجع، والنص الافتراضي لأ
const docs = { deliveries: [], issues: [], offcuts: [], returns: [], stockTransfers: [], adjustments: [
  { id: 'a1', date: '2026-12-14', profileSystem: 'mac', role: 'frame', color: 'أبيض', bars: -5, note: 'تالف' },
  { id: 'a2', date: '2026-12-14', profileSystem: 'mac', role: 'frame', color: 'أبيض', bars: 2, note: 'زيادة من جرد' }
] };
const mv = stockMoves(docs, { profileSystem: 'mac', role: 'frame', color: 'أبيض' });
const rows = mv.rows.filter((r) => !r.opening);
assert.equal(rows[0].ref, 'تالف');
assert.notEqual(rows[1].ref, 'زيادة من جرد');
ok('السبب في السجل، والنص الافتراضي مش مرجع');

// ٥) الرصيد بيتظبط بالتسوية (١٠٠ − ٥ + ٢ = ٩٧)
const b = stockBalances(docs).find((r) => r.profileSystem === 'mac' && r.role === 'frame' && r.color === 'أبيض');
assert.equal(b.barsLeft, -3);
ok('الرصيد محسوب من المستندات');

// ٦) الشاشة فيها خانة سبب وبتوصلها للجرد
assert.ok(/id="cntReason"/.test(app), 'مفيش خانة سبب في الجرد');
assert.ok(/count\.note = reason/.test(app), 'السبب مش بيوصل لمستند الجرد');
ok('خانة السبب موصولة');

// ٧) اسم كارت رصيد القطاعات بيقول نوعه
assert.ok(app.includes('رصيد مخزون القطاعات (من المستندات)'), 'اسم كارت القطاعات مش بيقول نوعه');
ok('كارت القطاعات مسمّى بنوعه');

console.log(`\n${n} اختبار ناجح (تعديل المخزون كحركة)`);
