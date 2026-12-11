// معادلة التخصيم بالنص: من نفس أرقام القواعد اللي المحرك بيستخدمها، عشان الورشة تشوف
// الرقم جاي من فين بدل ما يبقى صندوق أسود. الأرقام بالمليمتر زي الكتالوجات.
import { arDigits } from './model.js';

const BASE_AR = { W: 'العرض', H: 'الارتفاع', sashW: 'عرض الضرفة', sashH: 'ارتفاع الضرفة' };
const TARGET_AR = { sashW: 'عرض الضرفة', sashH: 'ارتفاع الضرفة', glassW: 'عرض الزجاج', glassH: 'ارتفاع الزجاج' };
const num = (n) => arDigits(String(Math.round(Math.abs(Number(n)) * 10) / 10).replace('.', '٫'));

/** معادلة قاعدة واحدة كنص: «عرض الضرفة = (العرض ÷ ٢) + (٥ مم × نقاط التشابك) − ٧ مم» */
export function equationFor(key, rule) {
  if (!rule) return null;
  const target = TARGET_AR[key] || key;
  const base = BASE_AR[rule.base] || rule.base || '—';
  // الأرقام في القواعد بالسنتيمتر، والعرض في الشاشة بالمليمتر زي الكتالوجات
  const mm = (cm) => num((Number(cm) || 0) * 10);
  const parts = [];
  let head = base;
  if (rule.preAdd) head = `(${base} + ${mm(rule.preAdd)} مم)`;
  if (rule.div) head = `(${head} ÷ ${rule.div === 'leaves' ? 'عدد الدرف' : num(rule.div)})`;
  parts.push(head);
  if (rule.perJoint) parts.push(`+ (${mm(rule.perJoint)} مم × نقاط التشابك)`);
  if (rule.addPerLeaf) parts.push(`+ (${mm(rule.addPerLeaf)} مم × عدد الدرف)`);
  const off = Number(rule.offset) || 0;
  if (off) parts.push(`${off > 0 ? '+' : '−'} ${mm(off)} مم`);
  return { key, target, text: `${target} = ${parts.join(' ')}`, offsetMm: off * 10 };
}

/** كل معادلات قطاع لنوع شغل وعدد درف. بيرجع قايمة جاهزة للعرض. */
export function equationLines(profile, type, leaves) {
  const rules = (profile && profile.rules) || {};
  const byType = rules[type];
  if (!byType) return [];
  const pick = byType[leaves] || byType.n || byType[String(leaves)];
  if (!pick) return [];
  return Object.entries(pick)
    .filter(([k]) => k !== 'source' && k !== 'sourceLabel')
    .map(([k, r]) => equationFor(k, r))
    .filter(Boolean);
}

/** مصدر مجموعة القواعد نفسها (من مينا / جدول مجتمعي / كتالوج) لو متسجل. */
export function ruleSetSource(profile, type, leaves) {
  const byType = (profile && profile.rules && profile.rules[type]) || {};
  const pick = byType[leaves] || byType.n || byType[String(leaves)];
  if (!pick) return null;
  return { source: pick.source || null, label: pick.sourceLabel || '' };
}

/** مصدر الأرقام اللي بتتكتب جنب المعادلة. */
export function equationSource(profile, lib) {
  if (!profile) return '';
  if (profile.rulesSource === 'workshop') return 'من الورشة';
  if (lib && lib.source === 'official') return 'قياسي — ' + (lib.sourceLabel || lib.name || 'كتالوج');
  if (lib && lib.source === 'community') return 'مجتمعي — ' + (lib.sourceLabel || lib.name || '');
  return 'تقدير — محتاج معايرة على وحدة جاهزة';
}
