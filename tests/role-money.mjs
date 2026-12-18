// الفني وأمين المخزن مايشوفوش فلوس: أرباح الأمر، تحويل لفاتورة، وحذف الأمر لصاحب الورشة بس.
import { canAccess, ROLE_ROUTES } from '../access.js';
import { readFileSync } from 'node:fs';

let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log('✗ ' + m); } };

ok(!canAccess('tech', '/reports'), 'الفني ممنوع من التقارير');
ok(!canAccess('tech', '/invoice'), 'الفني ممنوع من الفواتير');
ok(!canAccess('store', '/reports'), 'أمين المخزن ممنوع من التقارير');
ok(canAccess('owner', '/reports') && canAccess('owner', '/invoice'), 'صاحب الورشة مسموح للكل');
ok(canAccess('tech', '/order/o1') && canAccess('tech', '/orders'), 'الفني بيفتح الأوامر');

const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
ok(app.includes("canAccess(session.role, '/reports') && hasPro(state.settings, 'profits') ? profitCard(o) : ''"), 'كارت أرباح الأمر متقيّد بصلاحية التقارير وبالباقة');
ok(app.includes("canAccess(session.role, '/invoice') ? '' : inv"), 'زرار تحويل الفاتورة متقيّد بصلاحية الفواتير');
ok(app.includes("session.role === 'owner' ? '<button class=\"btn danger block\" id=\"delOrder\""), 'حذف الأمر لصاحب الورشة بس');
ok(app.includes("if (!canAccess(session.role, '/reports') || !hasPro(state.settings, 'profits')) return '';"), 'كارت الأرباح التاني (orderCostOf) متقيّد كمان');

console.log(fail ? `✗ ${fail} فشل من ${pass + fail}` : `✓ ${pass} اختبار ناجح`);
process.exit(fail ? 1 : 0);
