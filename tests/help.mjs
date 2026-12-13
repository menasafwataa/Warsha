import assert from 'node:assert/strict';
import { HELP_GUIDES, videoFor, guidesWithVideos, setVideo } from '../help.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('  ✓', name); };

t('كل شاشة ليها شرح مكتوب', () => {
  assert.ok(HELP_GUIDES.length >= 8);
  for (const g of HELP_GUIDES) {
    assert.ok(g.name && g.steps.length > 0, g.key);
    assert.ok(g.steps.every((s) => typeof s === 'string' && s.length > 10));
  }
});

t('الشرح بيشتغل من غير فيديو', () => {
  assert.equal(videoFor({}, 'orders'), '');
  assert.equal(guidesWithVideos({}).every((g) => g.video === ''), true);
});

t('رابط يوتيوب بس هو اللي بيتقبل', () => {
  assert.equal(videoFor({ helpVideos: { orders: 'https://www.youtube.com/watch?v=abc' } }, 'orders'), 'https://www.youtube.com/watch?v=abc');
  assert.equal(videoFor({ helpVideos: { orders: 'https://youtu.be/abc' } }, 'orders'), 'https://youtu.be/abc');
  assert.equal(videoFor({ helpVideos: { orders: 'https://example.com/x' } }, 'orders'), '');
  assert.equal(videoFor({ helpVideos: { orders: 'javascript:alert(1)' } }, 'orders'), '');
});

t('حفظ رابط ورابط مش صالح بيشيله', () => {
  const s1 = setVideo({}, 'orders', 'https://youtu.be/abc');
  assert.equal(s1.helpVideos.orders, 'https://youtu.be/abc');
  const s2 = setVideo(s1, 'orders', 'https://example.com/x');
  assert.equal(s2.helpVideos.orders, undefined);
});

t('الحفظ مابيلمسش الأصل', () => {
  const base = { helpVideos: {} };
  setVideo(base, 'stock', 'https://youtu.be/z');
  assert.equal(base.helpVideos.stock, undefined);
});

t('الأدلة بترجع بروابطها', () => {
  const g = guidesWithVideos({ helpVideos: { orders: 'https://youtu.be/abc' } });
  assert.equal(g.find((x) => x.key === 'orders').video, 'https://youtu.be/abc');
  assert.equal(g.find((x) => x.key === 'stock').video, '');
});

console.log(`\n✓ ${pass} اختبار ناجح (مساعدة)`);
