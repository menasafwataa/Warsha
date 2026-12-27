// قرار مينا: أول مرحلة إنتاج تخلص والأمر لسه «مقاس» → «تصنيع» لوحده.
// شروط: ما ترجعش لورا · التغيير اليدوي بيغلب التلقائي · التلقائي بيتسجل في سجل الأمر.
import assert from 'node:assert';
import { autoAdvanceFromProduction } from '../production.js';

const base = { id: 'o1', stage: 'new', status: 'new' };

// ١) أول مرحلة تخلص → تصنيع، وبسجل auto
let r = autoAdvanceFromProduction(base, 'cut', '2026-12-27T10:00:00Z');
assert.equal(r.stage, 'making', 'الحالة ما اتقدّمتش');
assert.equal(r.status, 'making', 'status ما اتزامنش');
assert.equal(r.stageHistory.length, 1);
assert.equal(r.stageHistory[0].stage, 'making');
assert.equal(r.stageHistory[0].auto, true, 'التغيير التلقائي مش متسجل');

// ٢) مرحلة تانية مش الأولى → مفيش تقدّم
r = autoAdvanceFromProduction(base, 'assembly', '2026-12-27T10:00:00Z');
assert.equal(r.stage, 'new', 'مرحلة مش أولى حرّكت الحالة');

// ٣) ما ترجعش لورا: أمر «تركيب» أو «تم» ما بيتغيّرش
for (const st of ['making', 'installing', 'done']) {
  r = autoAdvanceFromProduction({ id: 'o2', stage: st, status: st }, 'cut', '2026-12-27T10:00:00Z');
  assert.equal(r.stage, st, 'الحالة رجعت لورا من ' + st);
}

// ٤) التغيير اليدوي بيغلب التلقائي
r = autoAdvanceFromProduction({ id: 'o3', stage: 'new', status: 'new', stageManualAt: '2026-12-26T09:00:00Z' }, 'cut', '2026-12-27T10:00:00Z');
assert.equal(r.stage, 'new', 'التلقائي غلب التغيير اليدوي');

// ٥) مفيش تكرار في السجل لو اتشغّل مرتين
let twice = autoAdvanceFromProduction(base, 'cut', '2026-12-27T10:00:00Z');
twice = autoAdvanceFromProduction(twice, 'cut', '2026-12-27T11:00:00Z');
assert.equal(twice.stageHistory.length, 1, 'السجل اتكرر');
assert.equal(twice.stage, 'making', 'الحالة اتغيّرت في التكرار');

console.log('✓ 9 اختبار ناجح (تقدّم الحالة التلقائي من الإنتاج)');
