// الكتالوج (٣٥٦ كيلو) بيتحمّل لما تفتح شاشته، مش مع أول فتح للبرنامج.
// التست بيمسك الحاجتين: إنه مش جوه الحزمة الأساسية، وإن الشاشة بتستنّاه
// بدل ما تعرض جدول فاضي.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';

const root = new URL('..', import.meta.url);
const read = (f) => readFileSync(new URL(f, root), 'utf8');
let pass = 0;
const ok = (n, f) => { f(); pass += 1; console.log('  ✓ ' + n); };

const pick = read('catalogpick.js');
const app = read('app.js');

ok('الكتالوج بيتحمّل بالاستيراد المؤجل', () => {
  assert.ok(/import\('\.\/market-catalog\.js'\)/.test(pick), 'مفيش استيراد مؤجل');
  assert.ok(!/^import .*market-catalog/m.test(pick), 'لسه مستورد استاتيك');
});

ok('الحزمة الأساسية مش فيها الكتالوج، والـchunk فيه', () => {
  const bundle = read('app.bundle.js');
  assert.ok(!/MARKET_CATALOG/.test(bundle), 'الكتالوج جوه الحزمة الأساسية');
  const chunks = readdirSync(root).filter((f) => /^chunk-.*\.js$/.test(f));
  const withCatalog = chunks.filter((f) => /price_per_meter/.test(read(f)));
  assert.ok(withCatalog.length >= 1, 'مفيش chunk فيه الكتالوج');
});

ok('الحزمة الأساسية أصغر من ٢٬٦٠٠٬٠٠٠ بايت (كانت ٣٬٢١٣٬٥٤٨)', () => {
  const size = statSync(new URL('app.bundle.js', root)).size;
  assert.ok(size < 2600000, 'الحجم لسه كبير: ' + size);
});

ok('الشاشة بتستنى التحميل وبتقول «بيتحمّل» بدل جدول فاضي', () => {
  assert.ok(/if \(!catalogReady\(\)\)/.test(app), 'الشاشة مش بتستنى');
  assert.ok(/cat\.loading/.test(app), 'مفيش نص تحميل');
});

ok('لو التحميل فشل بتقول السبب مش بتعرض جدول فاضي', () => {
  assert.ok(/cat\.loadFailed/.test(app), 'مفيش رسالة فشل');
});

console.log(`\n✓ ${pass} اختبار ناجح (الكتالوج المؤجل)`);
