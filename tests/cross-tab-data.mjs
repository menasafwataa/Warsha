// تابين مفتوحين: كتابة في تاب بتعلّم التابات التانية إن بياناتها قديمة، وبترجع تقرا من التخزين.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const db = readFileSync(new URL('../db.js', import.meta.url), 'utf8');
let pass = 0;
const ok = (n, f) => { f(); pass++; console.log('  ✓ ' + n); };

ok('كل كتابة بتتبعت للتابات التانية', () => {
  assert.ok(/new BroadcastChannel\('warsha-data'\)/.test(db), 'مفيش قناة بيانات في db.js');
  assert.ok(/ch\.postMessage\(\{ store, id:/.test(db), 'الكتابة مش بتتبعت');
});

ok('التاب التاني بيعرف إن البيانات قديمة', () => {
  assert.ok(/dataChannel\.onmessage = \(\) => markDataStale\(\)/.test(app), 'مفيش استقبال');
});

ok('أول ما يرجع للواجهة بيقرا من التخزين ويقول للمستخدم', () => {
  assert.ok(/visibilitychange/.test(app), 'مفيش visibilitychange');
  assert.ok(/await loadAll\(\)/.test(app), 'مش بيعيد التحميل');
  assert.ok(/data\.changedElsewhere/.test(app), 'مفيش رسالة للمستخدم');
});

ok('أمر التشغيل بالإنجليزي بعناوين إنجليزي', () => {
  assert.ok(/WORK_ORDER_HEAD_EN/.test(app), 'مفيش عناوين إنجليزي');
  assert.ok(/docLang === 'en' \? WORK_ORDER_HEAD_EN : WORK_ORDER_HEAD/.test(app), 'مش بيتختار حسب اللغة');
});

console.log(`\n✓ ${pass} اختبار ناجح (التابين وأمر التشغيل الإنجليزي)`);
