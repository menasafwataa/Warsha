// وضع الأوفلاين الكامل: مفيش سيرفر، مفيش نداء شبكة عند الفتح، وبيانات المزامنة القديمة ما بتتمسحش.
import { readFileSync } from 'node:fs';
import assert from 'node:assert';
import { OFFLINE_ONLY, OFFLINE_NOTE } from '../offline-mode.js';
import { availableOffline } from './lib/offline.mjs';

let n = 0;
const ok = (m) => { n += 1; console.log('✓ ' + m); };
const read = (f) => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const app = read('app.js');
const synclocal = read('synclocal.js');
const sw = read('sw.js');
const html = read('index.html');

assert.equal(OFFLINE_ONLY, true);
ok('الوضع أوفلاين بالكامل مفعّل');

// ١) مفيش مزامنة عند فتح البرنامج
assert.ok(/if \(!OFFLINE_ONLY\) syncBoot\(\)/.test(app), 'البرنامج لسه بيشغّل المزامنة عند الفتح');
// استثناء واحد متعمد (قرار مينا، ٢٤ ديسمبر): عدّاد الفتح. مش مزامنة، وما بيتبعتش
// منه أي بيانات عن الشغل، وبيسكت خالص لو مفيش نت. تفاصيله في tests/counter.mjs.
const netCalls = [...app.matchAll(/fetch\(\s*[`'"](https?:[^`'"]+)/g)].map((m) => m[1]);
assert.deepEqual(netCalls, [], 'في نداء شبكة تاني في app.js: ' + netCalls.join(', '));
ok('فتح البرنامج مش بيشغّل مزامنة، ومفيش نداء شبكة في البرنامج نفسه (العدّاد في counter.js بس)');

// ٢) كل دوال المزامنة نايمة في الوضع ده
assert.ok(/export function syncConfigured\(\) \{\s*\n\s*if \(OFFLINE_ONLY\) return false;/.test(synclocal), 'syncConfigured مش متقفل');
assert.ok(/export async function syncBoot\(\) \{\s*\n\s*if \(OFFLINE_ONLY\) return null;/.test(synclocal), 'syncBoot مش متقفل');
assert.ok(/export function startAutoSync[\s\S]{0,120}if \(OFFLINE_ONLY\) return \(\) => \{\};/.test(synclocal), 'المزامنة التلقائية مش متقفلة');
assert.ok(/export async function syncNow[\s\S]{0,120}if \(OFFLINE_ONLY\) return \{ skipped: true, reason: 'offline-only' \};/.test(synclocal), 'syncNow مش متقفل');
ok('المزامنة والتزامن التلقائي والتفعيل كلهم مقفولين');

// ٣) مفيش مسح لبيانات مزامنة قديمة في الوضع ده
assert.ok(/activateDevice[\s\S]{0,90}if \(OFFLINE_ONLY\) throw new Error\('offline-only'\)/.test(synclocal), 'التفعيل ممكن يمسح بيانات مزامنة قديمة');
assert.ok(/pairDevice[\s\S]{0,90}if \(OFFLINE_ONLY\) throw new Error\('offline-only'\)/.test(synclocal), 'الربط ممكن يمسح بيانات مزامنة قديمة');
ok('بيانات المزامنة القديمة ما بتتمسحش (التفعيل والربط مقفولين)');

// ٤) شاشة المزامنة بتشرح السبب بدل ما تفتح
assert.ok(/function viewSyncSettings\(\) \{\s*\n\s*if \(OFFLINE_ONLY\) \{/.test(app), 'شاشة المزامنة لسه بتفتح');
assert.ok(app.includes('id="offlineOnlyNote"'), 'الإعدادات مفيهاش سطر شرح الوضع');
ok('شاشة المزامنة بتقول مفيش سيرفر، والإعدادات بتشرح الوضع');

// ٥) مفيش أي ملف بيتحمّل من نت (خطوط/مكتبات/سكربتات)
const remote = [...html.matchAll(/https?:\/\/[^"'\s)]+/g)].map((m) => m[0]);
assert.deepEqual(remote, [], 'index.html فيه روابط برّه: ' + remote.join(', '));
ok('index.html مفيهوش أي رابط برّه (خطوط ومكتبات محلية)');

// ٦) كل ملفات الكود محفوظة في كاش الـservice worker، وإلا الأوفلاين هيكسر
assert.ok(availableOffline('offline-mode.js'), 'offline-mode.js مش متاح أوفلاين');
ok('offline-mode.js متاح أوفلاين (جوه الحزمة أو في كاش الـsw)');

// ٧) نص الشرح للمستخدم موجود
assert.ok(OFFLINE_NOTE.includes('أوفلاين بالكامل') && OFFLINE_NOTE.includes('نسخة احتياطية'));
ok('نص الشرح بيقول للمستخدم إيه اللي بيحصل');

console.log(`\n${n} اختبار ناجح (وضع أوفلاين بالكامل)`);
