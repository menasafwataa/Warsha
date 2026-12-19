// وصل المزامنة بالتطبيق: مفيش مزامنة = التطبيق زي ما هو، ومفيش أي حاجة بتفشل.
import { DEFAULT_SERVER, SYNC_STORES, syncConfigured, syncInfo, statusText, noteLocalWrite, enqueueEverything, conflictsList, syncNow } from '../synclocal.js';
import { readFileSync } from 'node:fs';
import { availableOffline } from './lib/offline.mjs';

let pass = 0;
const fails = [];
const ok = (c, n, x = '') => { if (c) pass++; else fails.push(n + (x ? ' — ' + x : '')); };

// ١) قبل أي تفعيل: مقفولة، والحالة مفهومة، ومفيش أي استثناء
{
  ok(syncConfigured() === false, 'المزامنة مقفولة من الأول');
  const st = statusText();
  ok(st.key === 'off' && st.label.includes('مش مفعّل'), 'الحالة: مش مفعّل', JSON.stringify(st));
  const info = syncInfo();
  ok(info.configured === false && info.pending === 0 && info.conflicts === 0, 'الأرقام صفر قبل التفعيل');
  let threw = false;
  try { noteLocalWrite('customers', { id: 'c1', name: 'x' }); } catch (e) { threw = true; }
  ok(!threw, 'تسجيل تعديل قبل التفعيل مش بيرمي خطأ');
  ok(noteLocalWrite('customers', { id: 'c1' }) === null, 'بيرجع null بهدوء');
  ok(noteLocalWrite('settings', { key: 'x' }) === null, 'المخازن اللي مش متزامنة بتتجاهل');
  const n = await enqueueEverything();
  ok(n === 0, 'مفيش رفع قبل التفعيل', String(n));
  const r = await syncNow();
  ok(r.skipped === true, 'زامن دلوقتي قبل التفعيل = مفيش حاجة، من غير خطأ');
  ok(conflictsList().length === 0, 'مفيش تعارضات');
}

// ٢) المخازن اللي بتتزامن: الفلوس والأساسيات
{
  const need = ['customers', 'orders', 'invoices', 'payments', 'returns', 'purchases', 'expenses', 'suppliers', 'deliveries'];
  ok(need.every((k) => SYNC_STORES[k]), 'كل مخازن الشغل متزامنة', JSON.stringify(Object.keys(SYNC_STORES)));
  ok(SYNC_STORES.invoices === 'invoice' && SYNC_STORES.orders === 'order', 'أسماء الأنواع صح');
  ok(DEFAULT_SERVER.startsWith('https://') && DEFAULT_SERVER.includes('workers.dev'), 'عنوان السيرفر متسجل جوّه البرنامج', DEFAULT_SERVER);
}

// ٣) الربط في الكود نفسه (لو اتشال، الاختبار بيفشل)
{
  const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  ok(/db\.onWrite\(\(store, value, deleted\) => \{ noteLocalWrite/.test(app), 'كل كتابة محلية بتتسجل للمزامنة');
  ok(/syncBoot\(\)\.then\(\(\) => startAutoSync\(\)\)/.test(app), 'المزامنة بتتجهز عند فتح التطبيق');
  ok(/\[\/\^\\\/settings\\\/sync\$\/, \(\) => viewSyncSettings\(\)\]/.test(app), 'شاشة المزامنة ليها مسار');
  ok(/function viewSyncSettings\(\)/.test(app), 'شاشة المزامنة موجودة');
  ok(/href="#\/settings\/sync"/.test(app), 'الشاشة موصولة من الإعدادات');
  const dbjs = readFileSync(new URL('../db.js', import.meta.url), 'utf8');
  ok(/const VERSION = 17;/.test(dbjs), 'نسخة القاعدة اترفعت لـ١٧ (مخازن الإكسسوار)');
  ok(/syncops/.test(dbjs) && /syncdocs/.test(dbjs) && /syncconflicts/.test(dbjs) && /syncmeta/.test(dbjs), 'مخازن المزامنة موجودة');
  ok(/export const put = .*\n?\s*\.then\(\(r\) => \{ if \(opts\.sync !== false\) notifyWrite/.test(dbjs), 'الكتابة بتعدي على الهوك');
  // مخزن syncmeta مفتاحه id: أي كتابة بمفتاح تاني بتفشل في المتصفح
  const sync = readFileSync(new URL('../synclocal.js', import.meta.url), 'utf8');
  ok(!/db\.put\(META, \{ key:/.test(sync), 'مفيش كتابة بمفتاح key في syncmeta');
  ok(/db\.put\(META, \{ id: 'config'/.test(sync) && /id: 'cursor'/.test(sync), 'المفاتيح مكتوبة بالشكل الصح');
  const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  ok(availableOffline('synclocal.js'), 'ملف المزامنة متاح أوف لاين (جوه الحزمة أو في كاش الـsw)');
  const i18n = readFileSync(new URL('../i18n.js', import.meta.url), 'utf8');
  ok(/'sync\.offNote'/.test(i18n) && /'sync\.pairNote'/.test(i18n), 'نصوص المزامنة في القاموس');
}

// ٤) النقل عبر HTTP بيقبل عنوان متغيّر (نص أو دالة)
{
  const { fetchTransport } = await import('../sync.js');
  const calls = [];
  const origFetch = globalThis.fetch;
  globalThis.fetch = async (url, opts) => { calls.push({ url: String(url), opts }); return { ok: true, json: async () => ({ ok: true }) }; };
  try {
    const t1 = fetchTransport('https://srv.example/', async () => 'tok');
    await t1.push({ ops: [] });
    ok(calls[0].url === 'https://srv.example/api/sync/push', 'العنوان النصي شغال', calls[0].url);
    ok(calls[0].opts.headers.authorization === 'Bearer tok', 'التوكن بيتبعت');
    const t2 = fetchTransport(() => 'https://srv2.example', async () => '');
    await t2.pull({ cursor: 5 });
    ok(calls[1].url === 'https://srv2.example/api/sync/pull?cursor=5', 'الدالة بتترجم لعنوان', calls[1].url);
    const t3 = fetchTransport(() => 'https://srv3.example', async () => '');
    await t3.pull({ cursor: 0 });
    ok(!calls[2].opts.headers.authorization, 'مفيش توكن = مفيش هيدر');
  } finally { globalThis.fetch = origFetch; }
}

// ٥) المستند اللي جاي من السحابة بيتكتب في مخزن التطبيق، ومن غير حلقة رفع
{
  const src = readFileSync(new URL('../synclocal.js', import.meta.url), 'utf8');
  ok(/const STORE_OF = Object\.fromEntries/.test(src), 'فيه ربط نوع المستند بالمخزن');
  ok(/if \(remote && store\)/.test(src) && /db\.put\(store,\{\.\.\.d\.doc/.test(src), 'المستند بيتكتب في مخزن التطبيق');
  ok(/\{sync:false\}/.test(src), 'مفيش حلقة: المستند الجاي مش بيتسجل تعديل محلي');
}

if (fails.length) {
  console.log('فشل ' + fails.length + ' من ' + (pass + fails.length));
  for (const f of fails) console.log(' - ' + f);
  process.exit(1);
}
console.log('نجح ' + pass + ' اختبار');
