// سعر العميل على الواتساب = نفس شرط الشاشة والورق. سعر مقترح مش معتمد ما يوصلش تليفون العميل.
import { readFileSync } from 'node:fs';
import { quoteTotalForCustomer } from '../quote-sheet.js';
const eq = (l, g, e) => { if (JSON.stringify(g) !== JSON.stringify(e)) { console.log('FAIL', l, g, e); process.exit(1); } };
eq('unapproved', quoteTotalForCustomer({ priceEstimate: true, priceApproved: false, total: 7903.78 }), null);
eq('approved', quoteTotalForCustomer({ priceEstimate: true, priceApproved: true, total: 7903.78 }), 7903.78);
eq('real-price', quoteTotalForCustomer({ priceEstimate: false, total: 1200 }), 1200);
eq('no-total', quoteTotalForCustomer({ priceEstimate: false, total: null }), null);
eq('latest-version-unapproved', quoteTotalForCustomer({ priceEstimate: true, priceApproved: false }, { total: 900 }), null);
const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
if (!/const total = quoteTotalForCustomer\(order, \{ total: \(st\.latest && st\.latest\.total\)/.test(app)) { console.log('FAIL whatsapp-not-using-helper'); process.exit(1); }
if (!/t\('q\.waMsgNoPrice', waBase\)/.test(app)) { console.log('FAIL no-price-message-missing'); process.exit(1); }
const i18n = readFileSync(new URL('../i18n.js', import.meta.url), 'utf8');
const n = (i18n.match(/'q\.waMsgNoPrice'/g) || []).length; if (n !== 2) { console.log('FAIL i18n', n); process.exit(1); }
console.log('ok');
