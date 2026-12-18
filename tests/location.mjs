// المواقع: إحداثيات + وصف، وروابط الخرايط، وحساب مربّعات الخريطة.
import { locationOf, mapLink, lonToTileX, latToTileY, tileToLon, tileToLat } from '../geo.js';

let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log('✗ ' + m); } };

const full = locationOf({ lat: 30.05, lon: 31.25, placeNote: 'المعادي — شارع ٩' });
ok(full.has && full.label === 'المعادي — شارع ٩', 'الإحداثيات والوصف بيتقروا');
const noteOnly = locationOf({ placeNote: 'المعادي شارع ٩' });
ok(!noteOnly.has && noteOnly.label === 'المعادي شارع ٩', 'وصف بالكلام بس = موقع بالكلام');
const none = locationOf({});
ok(!none.has && none.label === '', 'من غير أي حاجة = مفيش موقع');
ok(locationOf({ lat: 0, lon: 0 }).has === false, 'صفر إحداثي مش موقع');

ok(/30\.05,31\.25/.test(mapLink({ lat: 30.05, lon: 31.25 })), 'رابط الخريطة بالإحداثيات');
const noteLink = mapLink({ placeNote: 'المعادي' });
ok(noteLink.startsWith('https://www.google.com/maps/search/?api=1&query=') && noteLink.length > 50, 'رابط الخريطة بالكلام');
ok(mapLink({}) === null, 'من غير موقع مفيش رابط مخترع');

// حساب المربّعات: بيروح ويرجع لنفس النقطة
const z = 16;
const x = lonToTileX(31.25, z), y = latToTileY(30.05, z);
const lon2 = tileToLon(Math.floor(x) + 0.5, z), lat2 = tileToLat(Math.floor(y) + 0.5, z);
ok(Math.abs(lon2 - 31.25) < 0.01 && Math.abs(lat2 - 30.05) < 0.01, 'تحويل الإحداثيات لمربّعات صح (رايح جاي)');
ok(lonToTileX(0, 1) === 1 && latToTileY(0, 1) === 1, 'خط جرينتش وخط الاستواء في النص');

console.log(fail ? `✗ ${fail} فشل من ${pass + fail}` : `✓ ${pass} اختبار ناجح`);
process.exit(fail ? 1 : 0);
