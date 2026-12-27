// التحويل بين المستودعات كان بيبعت لون فاضي، والمخزون مسجل باللون الافتراضي «أبيض»،
// فالمستودع يقول ١٠٠ عود والتحويل يقول «المصدر فيه ٠». نفس قاعدة التوريد والصرف.
import { readFileSync } from 'node:fs';
import assert from 'node:assert';

const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const wh = readFileSync(new URL('../warehouses.js', import.meta.url), 'utf8');

// بند التحويل بيمر على نفس الافتراضي
const m = /const wtTakeRow = \(\) => \{[\s\S]*?color: ([^\n]+)\n/.exec(app);
assert.ok(m, 'مفيش دالة wtTakeRow');
assert.ok(/\|\| DEFAULT_COLOUR/.test(m[1]), 'بند التحويل لسه بيبعت لون فاضي: ' + (m ? m[1].trim() : ''));
// التوريد والصرف والتحويل بيستخدموا نفس الافتراضي
assert.ok(/const DEFAULT_COLOUR = 'أبيض'/.test(app), 'اللون الافتراضي اتغيّر');
assert.ok(/String\(f\.get\('color'\) \|\| ''\)\.trim\(\) \|\| DEFAULT_COLOUR/.test(app), 'التوريد لسه مش على نفس القاعدة');
// الخانة بتقول الافتراضي بدل ما تسيبه مجهول
assert.ok(/id="wtColor" placeholder="\$\{t\('wh\.color'\)\} · \$\{esc\(DEFAULT_COLOUR\)\}"/.test(app), 'خانة لون التحويل ما بتقولش الافتراضي');
// مستند التحويل نفسه بيسجل اللون اللي جاله
assert.ok(/color: l\.color \|\| ''/.test(wh), 'مستند التحويل بقى بيغيّر اللون بنفسه');
console.log('✓ 6 اختبار ناجح (لون التحويل الافتراضي)');
