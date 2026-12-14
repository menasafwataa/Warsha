// لو الكتابة فشلت (مساحة خلصت / التخزين مقفول) لازم يبقى فيه إشعار — ممنوع فشل صامت.
import { readFileSync } from 'node:fs';
import { onWriteError } from '../db.js';

let pass = 0;
const fails = [];
const ok = (c, n, x = '') => { if (c) pass++; else fails.push(n + (x ? ' — ' + x : '')); };

// الهوك متسجل ومقروء
let got = null;
onWriteError((store, err) => { got = { store, name: err && err.name }; });
ok(typeof onWriteError === 'function', 'في نقطة ربط لفشل الكتابة');

const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
ok(/db\.onWriteError\(/.test(app), 'app.js بيركّب الإشعار');
ok(/function storageErrorBar/.test(app), 'في شريط خطأ للتخزين');
ok(/role', 'alert'/.test(app), 'الشريط إعلان مقروء للقارئ الصوتي');
ok(/المساحة خلصت/.test(app), 'رسالة المساحة واضحة');
ok(/askPersistentStorage/.test(app) && /navigator\.storage\.persist/.test(app), 'بيطلب تخزين دائم عشان المتصفح ما يمسحش البيانات');

const dbSrc = readFileSync(new URL('../db.js', import.meta.url), 'utf8');
ok(/notifyWriteError\(store, t\.error\)/.test(dbSrc), 'فشل معاملة الكتابة بيتبلّغ');
ok(/notifyWriteError\(store, e\)/.test(dbSrc), 'فشل الكتابة المتزامن بيتبلّغ');

if (fails.length) {
  console.error(`\n✗ ${fails.length} اختبار فشل من ${pass + fails.length}`);
  for (const f of fails) console.error('  - ' + f);
  process.exit(1);
}
console.log(`✓ ${pass} اختبار ناجح (حماية التخزين)`);
