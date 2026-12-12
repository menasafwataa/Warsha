// ملف النشر الواحد: لازم يبقى متزامن مع core.js + worker.js، ومن غير أي استيراد.
import { readFileSync } from 'node:fs';

let pass = 0;
const fails = [];
const ok = (c, n, x = '') => { if (c) pass++; else fails.push(n + (x ? ' — ' + x : '')); };

const core = readFileSync(new URL('../server/core.js', import.meta.url), 'utf8');
const worker = readFileSync(new URL('../server/worker.js', import.meta.url), 'utf8');
const bundle = readFileSync(new URL('../server/deploy-worker.js', import.meta.url), 'utf8');

// نفس التحويل اللي عمل الملف: شيل الاستيراد، وشيل كلمة export من التعريفات
const w = worker.replace(/\nimport \{[^}]*\} from '\.\/core\.js';\n/, '\n');
const c = core.replace(/^export (async function|function|const|let|class)/gm, '$1').replace(/^export \{[^}]*\};?\s*$/gm, '');

ok(!/^\s*import\s/m.test(bundle), 'مفيش أي استيراد في ملف النشر');
ok(/export default/.test(bundle), 'فيه export default للـWorker');
ok(bundle.includes(c.trim().slice(0, 400)) || bundle.includes('decideOp'), 'منطق core موجود جوه الملف');
ok(bundle.includes('SESSION_SECRET') && bundle.includes('env.DB'), 'الأسرار والربط زي ما هما');
ok(bundle.length > 12000 && bundle.length < 30000, 'حجم معقول', String(bundle.length));
// لو حد عدّل core أو worker ونسي يعيد توليد الملف، الاختبار بيفشل
const regenerated = c.trim() + '\n\n// ===== الـWorker =====\n\n' + w.trim();
const norm = (s) => s.replace(/\r/g, '').replace(/\n{3,}/g, '\n\n').trim();
ok(norm(bundle).includes(norm(regenerated).slice(0, 2000)), 'الملف متزامن مع المصدر (أول جزء)');
ok(norm(bundle).slice(-2000) === norm(regenerated).slice(-2000), 'الملف متزامن مع المصدر (آخر جزء)');

if (fails.length) {
  console.log('فشل ' + fails.length + ' من ' + (pass + fails.length));
  for (const f of fails) console.log(' - ' + f);
  process.exit(1);
}
console.log('نجح ' + pass + ' اختبار');
