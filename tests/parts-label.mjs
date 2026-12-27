// أسماء الأجزاء في ورقة أمر التشغيل الإنجليزية: قاموس واحد، حروف صغيرة، ومصطلح واحد لكل جزء.
// العيب اللي الملف ده بيمنعه: سطر واحد كان بيطلع «Frame + sash width + Kick» (حالات مختلفة)،
// و«MAC · حلق + درفة عرض» كان بيسيب «حلق» عربي لأن القسمة كانت على + بس.
import { partsLabel } from '../en-extra.js';

let pass = 0;
const fails = [];
const ok = (c, n, x = '') => { if (c) pass++; else fails.push(n + (x ? ' — ' + x : '')); };
const AR = /[\u0600-\u06FF]/;

ok(partsLabel('حلق + درفة عرض + قائم درفة + قائم تشابك', 'en') === 'frame + sash width + sash stile + interlock stile',
  'سطر أجزاء كامل', partsLabel('حلق + درفة عرض + قائم درفة + قائم تشابك', 'en'));
ok(partsLabel('MAC · حلق + درفة عرض', 'en') === 'MAC · frame + sash width',
  'الفاصل · بيتقسم زي +', partsLabel('MAC · حلق + درفة عرض', 'en'));
ok(partsLabel('كعب', 'en') === 'kick rail', 'كعب = kick rail مش Kick', partsLabel('كعب', 'en'));
ok(!AR.test(partsLabel('حلق + درفة + كعب', 'en')), 'مفيش عربي في السطر المترجم');
ok(partsLabel('حلق', 'ar') === 'حلق', 'العربي زي ما هو');
ok(partsLabel('MAC · frame', 'en') === 'MAC · frame', 'سطر إنجليزي ما بيتغيّرش');
ok(partsLabel('', 'en') === '', 'فاضي');
ok(!AR.test(partsLabel('أبيض', 'en')), 'اللون بيتترجم في الورقة الإنجليزية', partsLabel('أبيض', 'en'));

if (fails.length) {
  console.log('✗ فشل ' + fails.length + ' اختبار (أسماء الأجزاء)');
  for (const f of fails) console.log('  - ' + f);
  process.exit(1);
}
console.log('✓ ' + pass + ' اختبار ناجح (أسماء الأجزاء)');
