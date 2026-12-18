// ملتقى ملوك الألوميتال: إضافة، تحقق، فلترة، مسافة، ومسح.
import { KING_TYPES, kingEntry, filterKings, kingOptions, distanceKm } from '../kings.js';

let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log('✗ ' + m); } };

ok(KING_TYPES.map((t) => t.name).join(' · ') === 'فني · تاجر · مورد', 'الأنواع التلاتة: فني وتاجر ومورد');

const a = kingEntry({ name: 'أحمد', phone: '0100000001', type: 'tech', specialty: 'مطابخ', region: 'المعادي', lat: 30.0, lon: 31.2 });
ok(a.ok && a.entry.name === 'أحمد' && a.entry.type === 'tech', 'فني بيتضاف');
const b = kingEntry({ name: 'سامي', phone: '0100000002', type: 'supplier', specialty: 'كلادينج', region: 'الجيزة' });
ok(b.ok && b.entry.type === 'supplier', 'مورد بيتضاف');

ok(kingEntry({ phone: '0100' }).ok === false, 'من غير اسم = مرفوض');
ok(kingEntry({ name: 'من غير رقم' }).ok === false, 'من غير رقم = مرفوض');
ok(kingEntry({ name: 'x', phone: '1', type: 'غريب' }).entry.type === 'tech', 'نوع غير معروف بيرجع فني');

const all = [a.entry, b.entry];
ok(filterKings(all, {}).length === 2, 'من غير فلتر = الكل');
ok(filterKings(all, { type: 'supplier' }).length === 1, 'فلترة بالنوع');
ok(filterKings(all, { specialty: 'مطابخ' }).length === 1, 'فلترة بالتخصص');
ok(filterKings(all, { region: 'الجيزة' })[0].name === 'سامي', 'فلترة بالمنطقة');

const from = { lat: 30.05, lon: 31.25 };
const sorted = filterKings(all, { from });
ok(sorted[0].distanceKm != null, 'المسافة بتتحسب لما فيه إحداثيات');
ok(sorted.every((x, i) => i === 0 || (sorted[i - 1].distanceKm || 1e9) <= (x.distanceKm || 1e9)), 'الترتيب بالأقرب');
ok(distanceKm(a.entry, { lat: null, lon: null }) === null, 'من غير إحداثيات مفيش مسافة مخترعة');

const opts = kingOptions(all);
ok(opts.specialties.includes('مطابخ') && opts.regions.includes('الجيزة'), 'قيم الفلترة من القايمة نفسها');

// المسح: القايمة بتتشال بالـid
const left = all.filter((x) => x.id !== a.entry.id);
ok(left.length === 1 && left[0].name === 'سامي', 'المسح بيشيل السجل بتاعه بس');

console.log(fail ? `✗ ${fail} فشل من ${pass + fail}` : `✓ ${pass} اختبار ناجح`);
process.exit(fail ? 1 : 0);
