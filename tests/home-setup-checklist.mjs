// الرئيسية فيها تشيك ليست تجهيز لما الورشة لسه ناقصة
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const i18n = readFileSync(new URL('../i18n.js', import.meta.url), 'utf8');
const start = app.indexOf('function viewHome()');
const body = app.slice(start, start + 6000);
assert.ok(/setupGaps\(\)/.test(body), 'الرئيسية مش بتقرا نواقص التجهيز');
assert.ok(/setup\.title/.test(body), 'مفيش كارت تجهيز');
assert.ok(/gaps\.slice\(0, 3\)/.test(body), 'مفيش حد لعدد الخطوات');
assert.ok(i18n.includes("'setup.title': 'جهّز ورشتك'") && i18n.includes("'setup.title': 'Set up your workshop'"), 'المفاتيح ناقصة');
console.log('\n✓ 4 اختبار ناجح (تشيك ليست التجهيز)\n');
