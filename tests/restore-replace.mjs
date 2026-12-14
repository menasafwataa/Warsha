// الاسترجاع بيستبدل، مش بيضيف: ملف قديم على جهاز فيه بيانات ما يعملش نسختين من كل فاتورة.
import { readFileSync } from 'node:fs';
import { backupFileName, backupSummary, checkBackup, makeBackup, encodeBackupFile } from '../backup.js';

let pass = 0;
const fails = [];
const ok = (c, n, x = '') => { if (c) pass++; else fails.push(n + (x ? ' — ' + x : '')); };

const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');

// ١) المسح قبل الكتابة: كل مخزن بيتفضّى قبل ما يتحمّل عليه
const iRestore = app.indexOf('async function restorePayload');
const iEnd = app.indexOf('\nfunction ', iRestore + 10);
const body = app.slice(iRestore, iEnd < 0 ? app.length : iEnd);
ok(/db\.clearStore\(name\)/.test(body), 'كل مخزن بيتفضّى قبل الاسترجاع');
ok(body.indexOf('clearStore') < body.indexOf('db.put(name, rec)'), 'المسح قبل الكتابة', 'ترتيب غلط');
ok(/takeSnapshot\('before-restore'\)/.test(body), 'نسخة أمان قبل المسح');
ok(/استبدال كامل، مش دمج/.test(body), 'التأكيد بيقول إنه استبدال');
ok(/عندك/.test(body) && /الملف فيه/.test(body), 'التأكيد بيوري أرقام اللي عندك واللي في الملف');
ok(/localCounts/.test(body), 'في عدّاد للبيانات الحالية');

// ٢) اسم الملف فيه التاريخ والوقت
const name = backupFileName('ورشتنا', new Date('2026-12-14T06:15:00'));
ok(name === 'نسخة-ورشتنا-2026-12-14-0615.json', 'اسم الملف فيه التاريخ والوقت', name);
ok(!/[\\/:*?"<>|]/.test(name.replace('نسخة-ورشتنا-', '')), 'مفيش حروف ممنوعة في الاسم');

// ٣) نسخة احتياطية حقيقية بتتقرا
const payload = await encodeBackupFile(makeBackup({ invoices: [{ id: 'i1', total: 100 }], customers: [{ id: 'c1', name: 'x' }] }, { workshop: 'ورشتنا' }));
const sum = backupSummary(payload);
ok(typeof sum === 'string' && sum.length > 0, 'ملخص النسخة بيتقري', String(sum).slice(0, 40));
ok(checkBackup(payload).ok, 'الملف سليم');

if (fails.length) {
  console.error(`\n✗ ${fails.length} اختبار فشل من ${pass + fails.length}`);
  for (const f of fails) console.error('  - ' + f);
  process.exit(1);
}
console.log(`✓ ${pass} اختبار ناجح (استرجاع بالاستبدال)`);
