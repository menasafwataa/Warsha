// مكتبة أشكال السوق المصري: كل شكل صورة بتختارها، وهي اللي بتحدد هيكل الوحدة
// (كام درفة، اتجاه الفتح، زجاج، شبك) — **من غير أي رقم مكتوب هنا**.
//
// القاعدة اللي بتحمي الحساب: الشكل بيقول «إيه»، والقطاع بيقول «قد إيه».
// عرض الضلفة والتخصيم والقطع والإكسسوار كلهم بييجوا من قواعد القطاع
// (settings.profileSystems[...].rules + geometry.js) وقت الحصر، فمفيش رقم بيتكتب مرتين.
//
// كل شكل لازم يعدّي على الحصر: tests/shapes.mjs بيبني كل شكل بقطاع حقيقي ويتأكد
// إن الضلفة والزجاج والقطع طلعوا أرقام موجبة، وإن تغيير القطاع بيغيّر الأرقام.

import { rulesFor } from './geometry.js';

export const SHAPES = [
  {
    key: 'win_slide2', name: 'شباك سحّاب درفتين', system: 'sliding',
    leaves: 2, opening: 'slide', widthCm: 120, heightCm: 120, glass: true, screen: true,
    image: 'img/shapes/win-slide2.svg'
  },
  {
    key: 'win_slide3', name: 'شباك سحّاب ٣ درف', system: 'sliding',
    leaves: 3, opening: 'slide', widthCm: 180, heightCm: 120, glass: true, screen: true,
    image: 'img/shapes/win-slide3.svg'
  },
  {
    key: 'win_slide4', name: 'شباك سحّاب ٤ درف', system: 'sliding',
    leaves: 4, opening: 'slide', widthCm: 240, heightCm: 120, glass: true, screen: true,
    image: 'img/shapes/win-slide4.svg'
  },
  {
    key: 'win_casement1', name: 'شباك مفصلي درفة', system: 'casement',
    leaves: 1, opening: 'right', widthCm: 60, heightCm: 120, glass: true, screen: false,
    image: 'img/shapes/win-casement1.svg'
  },
  {
    key: 'win_casement2', name: 'شباك مفصلي درفتين', system: 'casement',
    leaves: 2, opening: 'right', widthCm: 120, heightCm: 120, glass: true, screen: false,
    image: 'img/shapes/win-casement2.svg'
  },
  {
    key: 'door_casement', name: 'باب مفصلي', system: 'door',
    leaves: 1, opening: 'right', widthCm: 90, heightCm: 220, glass: true, screen: false,
    image: 'img/shapes/door-casement.svg'
  },
  {
    key: 'door_double', name: 'باب مفصلي درفتين', system: 'door',
    leaves: 2, opening: 'right', widthCm: 160, heightCm: 220, glass: true, screen: false,
    image: 'img/shapes/door-double.svg'
  },
  {
    key: 'door_slide', name: 'باب سحّاب', system: 'sliding_door',
    leaves: 2, opening: 'slide', widthCm: 180, heightCm: 220, glass: true, screen: false,
    image: 'img/shapes/door-slide.svg'
  },
  {
    key: 'win_fixed', name: 'شباك ثابت (زجاج في حلق)', system: 'fixed',
    leaves: 1, opening: 'fixed', widthCm: 100, heightCm: 120, glass: true, screen: false,
    image: 'img/shapes/win-fixed.svg'
  },
  {
    key: 'win_pivot', name: 'شباك محوري', system: 'pivot_h',
    leaves: 1, opening: 'pivot', widthCm: 100, heightCm: 120, glass: true, screen: false,
    image: 'img/shapes/win-pivot.svg'
  }
];

export const SHAPE_OPENINGS = { slide: 'سحّاب', right: 'مفصلي يمين', left: 'مفصلي شمال', fixed: 'ثابت', pivot: 'محوري' };

export const shapeByKey = (key) => SHAPES.find((s) => s.key === key) || null;

/** الشكل بيوصف الوحدة: الهيكل من الشكل، والمقاسات اللي المستخدم عدّلها بتفضل زي ما هي. */
export function unitFromShape(shapeKey, base = {}) {
  const s = shapeByKey(shapeKey);
  if (!s) return null;
  return {
    ...base,
    system: s.system,
    kind: s.leaves > 1 ? 'window2' : 'window',
    leaves: s.leaves,
    opensFrom: s.opening === 'left' ? 'left' : 'right',
    shapeKey: s.key,
    widthCm: Number(base.widthCm) > 0 ? base.widthCm : s.widthCm,
    heightCm: Number(base.heightCm) > 0 ? base.heightCm : s.heightCm,
    glass: s.glass ? (base.glass || 'سنجل 6') : '',
    screen: !!s.screen
  };
}

/**
 * قواعد القطاع اللي الشكل محتاجها: هل القطاع المسجّل عنده قاعدة للنوع ده؟
 * بيرجع {ok, why, leavesDiv, accessories} — من غير ما يخترع أرقام.
 */
export function shapeRulesFor(shapeKey, profileSystem, settings = {}) {
  const s = shapeByKey(shapeKey);
  if (!s) return { ok: false, why: 'shape-unknown' };
  const sys = (settings.systems || {})[s.system];
  if (!sys) return { ok: false, why: 'system-missing', system: s.system };
  const prof = (settings.profileSystems || {})[profileSystem];
  if (!prof) return { ok: false, why: 'profile-missing' };
  // نفس الدالة اللي الحصر بيستخدمها — عشان الشاشة والحساب ما يختلفوش أبدًا
  const r = rulesFor(sys, prof, s.system, s.leaves);
  const rules = (r && r.rules) || {};
  const ok = !!(rules.sashW && rules.sashH && rules.glass && rules.glass.w && rules.glass.h);
  return {
    ok,
    why: ok ? null : 'no-deduction',
    system: s.system,
    leaves: s.leaves,
    estimated: !!r.estimated || !!r.derived || !!r.fallback,
    sourceLabel: r.sourceLabel || '',
    accessories: ((rules.accessories || (sys.leaves || {}).accessories) || []).map((a) => a.key)
  };
}

/** الشكل ده محتاج كام درفة على القطاع ده — من غير ما نكتب رقم في الكود */
export function leavesForShape(shapeKey, profileSystem, settings = {}) {
  const r = shapeRulesFor(shapeKey, profileSystem, settings);
  return r.ok ? r.leavesDiv : null;
}
