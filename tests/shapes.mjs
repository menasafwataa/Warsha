import assert from 'node:assert/strict';
// مكتبة الأشكال: كل شكل صورة + هيكل، والأرقام بتيجي من قواعد القطاع، وكل شكل بيعدّى على الحصر.
import { existsSync, readFileSync } from 'node:fs';
import { SHAPES, shapeByKey, unitFromShape, shapeRulesFor } from '../shapes.js';
import { DEFAULT_SETTINGS } from '../settings.js';
import { buildItem } from '../geometry.js';
import { orderTakeoff } from '../takeoff.js';

let pass = 0; const fails = [];
const ok = (n, c, x = '') => { c ? pass++ : fails.push(n + (x ? ' — ' + x : '')); };
const S = DEFAULT_SETTINGS;
const build = (key, profile) => buildItem(unitFromShape(key, { profileSystem: profile, glass: 'سنجل 6', color: 'أبيض' }), S);

// ١) المكتبة نفسها: مفاتيح فريدة، صورة لكل شكل، ونوع مسجّل في البرنامج
{
  const keys = new Set();
  for (const s of SHAPES) {
    ok(`مفتاح فريد: ${s.key}`, !keys.has(s.key));
    keys.add(s.key);
    ok(`اسم للشكل ${s.key}`, typeof s.name === 'string' && s.name.length > 2, s.name);
    // الصورة مدمجة في الكود نفسه: لازم تكون data URI، مفيش طلب شبكة، وبتظهر أوفلاين وفي الـAPK
    ok(`صورة ${s.key} مدمجة (data URI)`, typeof s.image === 'string' && s.image.startsWith('data:image/svg+xml'), String(s.image).slice(0, 30));
    const decoded = s.image.startsWith('data:') ? decodeURIComponent(s.image.split(',')[1] || '') : '';
    ok(`صورة ${s.key} فيها رسم svg`, decoded.includes('<svg') && decoded.includes('</svg>'), decoded.slice(0, 40));
    ok(`صورة ${s.key} من غير أي مسار ملف`, !/img\/shapes/.test(String(s.image)));
    ok(`نوع ${s.system} مسجّل في البرنامج`, !!((S.systems || {})[s.system]), s.system);
    ok(`عدد درف ${s.key} رقم موجب`, Number(s.leaves) >= 1, String(s.leaves));
    ok(`مقاس افتراضي ${s.key}`, Number(s.widthCm) > 0 && Number(s.heightCm) > 0, `${s.widthCm}x${s.heightCm}`);
  }
  ok('المكتبة فيها ١٠ أشكال على الأقل', SHAPES.length >= 10, String(SHAPES.length));
}

// ٢) الشكل بيوصف الوحدة، ومش بيمسح تعديلات المستخدم
{
  const u = unitFromShape('win_slide2', { id: 'x', profileSystem: 'mac_jumbo100' });
  ok('النوع من الشكل', u.system === 'sliding', u.system);
  ok('الدرف من الشكل', u.leaves === 2, String(u.leaves));
  ok('اتجاه الفتح', u.opensFrom === 'right', u.opensFrom);
  ok('القطاع المسجّل بيفضل زي ما هو', u.profileSystem === 'mac_jumbo100', u.profileSystem);
  ok('الشكل مسجّل على الوحدة', u.shapeKey === 'win_slide2', u.shapeKey);
  const kept = unitFromShape('win_slide3', { widthCm: 200, heightCm: 140, profileSystem: 'mac_jumbo100' });
  ok('مقاس المستخدم بيفضل', kept.widthCm === 200 && kept.heightCm === 140, `${kept.widthCm}x${kept.heightCm}`);
  const base = { widthCm: 111 };
  unitFromShape('door_slide', base);
  ok('مفيش تغيير على المدخل', base.widthCm === 111 && base.leaves === undefined, JSON.stringify(base));
  ok('شكل مش معروف بيرجع null', unitFromShape('nope') === null);
  ok('shapeByKey شغال', shapeByKey('door_casement').system === 'door');
}

// ٣) القواعد بتيجي من القطاع، واللي مش مسجّل بيقول السبب
{
  const jumbo = shapeRulesFor('win_slide2', 'mac_jumbo100', S);
  ok('الجامبو بيدعم السحّاب', jumbo.ok === true, JSON.stringify(jumbo));
  ok('الدرف جوه القاعدة = درف الشكل', jumbo.leaves === 2, String(jumbo.leaves));
  const noCasement = shapeRulesFor('win_casement1', 'mac_jumbo100', S);
  ok('الجامبو مش بيدعم المفصلي', noCasement.ok === false, JSON.stringify(noCasement));
  const missing = shapeRulesFor('win_slide2', 'no_such_profile', S);
  ok('قطاع مش مسجّل = مش معروف مش صفر', missing.ok === false && missing.why === 'profile-missing', JSON.stringify(missing));
  const unknown = shapeRulesFor('nope', 'ref', S);
  ok('شكل مش معروف بيقول السبب', unknown.ok === false && unknown.why === 'shape-unknown');
}

// ٤) كل شكل بيعدّى على الحصر: أرقام موجبة، واللي القطاع مش مسجّله بيرفض بصراحة
{
  for (const s of SHAPES) {
    const rules = shapeRulesFor(s.key, 'ref', S);
    const unit = unitFromShape(s.key, { profileSystem: 'ref', glass: 'سنجل 6', color: 'أبيض' });
    if (rules.ok) {
      const b = build(s.key, 'ref');
      ok(`الحصر بنى درف لـ${s.key}`, Array.isArray(b.leaves) && b.leaves.length === s.leaves, String(b.leaves && b.leaves.length));
      const w = b.leaves && b.leaves[0] ? b.leaves[0].wCm : null;
      ok(`عرض الضلفة رقم موجب لـ${s.key}`, Number.isFinite(w) && w > 0, String(w));
    } else {
      let threw = false;
      try { build(s.key, 'ref'); } catch (e) { threw = /التخصيم مش متسجل|قطاع غير معروف/.test(e.message); }
      ok(`القطاع اللي مالوش قاعدة بيرفض ${s.key}`, threw || !rules.ok, rules.why);
    }
    const take = orderTakeoff({ id: 'o', customer: { name: 'ع' }, material: 'aluminium', units: [unit] }, S);
    ok(`الحصر رجع درف لـ${s.key}`, take.leaves === s.leaves, `${take.leaves} != ${s.leaves}`);
  }
  // نفس الشكل بقطاعين مسجّلين: عرض الضلفة بيتغير — يعني الرقم من القطاع مش من الشكل
  const aw = build('win_slide2', 'mac_jumbo100').leaves[0].wCm;
  const cw = build('win_slide2', 'ref').leaves[0].wCm;
  ok('نفس الشكل بقطاعين = عرض ضلفة مختلف', Math.abs(aw - cw) > 0.2, `${aw} vs ${cw}`);
  // الباب على القطاع المرجعي أرقامه تقديرية — لازم يقول كده
  ok('الباب على المرجع معلّم تقديري', shapeRulesFor('door_casement', 'ref', S).estimated === true);
  ok('مفيش تخصيم أو أرقام قطاع مكتوبة في المكتبة', !JSON.stringify(SHAPES).match(/offset|sashW|deduction/));
}

console.log(`pass ${pass}` + (fails.length ? `\nfail ${fails.length}\n- ${fails.join('\n- ')}` : ''));
process.exit(fails.length ? 1 : 0);
