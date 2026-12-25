// معادلة التكسيم بالنص: من نفس أرقام القواعد اللي المحرك بيستخدمها، عشان الورشة تشوف
// الرقم جاي من فين بدل ما يبقى صندوق أسود. الأرقام بالمليمتر زي الكتالوجات.
import { arDigits } from './model.js';
import { getLang } from './i18n.js';

const BASE_AR = { W: 'العرض', H: 'الارتفاع', sashW: 'عرض الضرفة', sashH: 'ارتفاع الضرفة' };
const TARGET_AR = { sashW: 'عرض الضرفة', sashH: 'ارتفاع الضرفة', glassW: 'عرض الزجاج', glassH: 'ارتفاع الزجاج' };
// الوضع الإنجليزي: نفس المعادلة بكلمات إنجليزي — الأرقام والرموز زي ما هي.
const BASE_EN = { W: 'width', H: 'height', sashW: 'sash width', sashH: 'sash height' };
const TARGET_EN = { sashW: 'sash width', sashH: 'sash height', glassW: 'glass width', glassH: 'glass height' };
const isEn = () => { try { return getLang() === 'en'; } catch (e) { return false; } };
const num = (n) => arDigits(String(Math.round(Math.abs(Number(n)) * 10) / 10).replace('.', '٫'));

/** معادلة قاعدة واحدة كنص: «عرض الضرفة = (العرض ÷ ٢) + (٥ مم × نقاط التشابك) − ٧ مم» */
export function equationFor(key, rule) {
  if (!rule) return null;
  const en = isEn();
  const target = (en ? TARGET_EN[key] : TARGET_AR[key]) || key;
  const base = (en ? BASE_EN[rule.base] : BASE_AR[rule.base]) || rule.base || '—';
  const mmUnit = en ? 'mm' : 'مم';
  // الأرقام في القواعد بالسنتيمتر، والعرض في الشاشة بالمليمتر زي الكتالوجات
  const mm = (cm) => num((Number(cm) || 0) * 10);
  const parts = [base];
  const plus=n=>`${n>0?'+':'−'} ${mm(n)} ${mmUnit}`;
  if(rule.preAdd)parts.push(plus(rule.preAdd));
  const off=Number(rule.offset)||0;
  if(off)parts.push(plus(off));
  if(rule.perJoint)parts.push(`${rule.perJoint>0?'+':'−'} (${mm(rule.perJoint)} ${mmUnit} × ${en ? 'interlock points' : 'نقاط التشابك'})`);
  let head=parts.join(' ');
  if(rule.div)head=`(${head}) ÷ ${rule.div==='leaves'?(en ? 'number of leaves' : 'عدد الدرف'):num(rule.div)}`;
  const post=Number(rule.postAdd)||0;
  if(post)head+=` ${plus(post)}`;
  if(rule.addPerLeaf)head+=` ${plus(rule.addPerLeaf)} ${en ? '(if more than one leaf)' : '(لو أكتر من درفة)'}`;
  return { key, target, text: `${target} = ${head}`, offsetMm: (off + post) * 10 };
}

/** كل معادلات قطاع لنوع شغل وعدد درف. بيرجع قايمة جاهزة للعرض. */
export function equationLines(profile, type, leaves) {
  const rules = (profile && profile.rules) || {};
  const byType = rules[type];
  const pick=byType?.[leaves] || byType?.n || {};
  const strict=profile?.strictDeductions || ['kitchen','sliding_door'].includes(type) || profile?.deductionId==='ps_large';
  return Object.keys(TARGET_AR).flatMap(k=>{
    const spec=pick[k];
    if (strict && (!spec||spec.estimated)) return [{key:k,text:`${(isEn()?TARGET_EN[k]:TARGET_AR[k])}: ${isEn() ? 'not recorded' : 'مش متسجل'}`,missing:true}];
    return spec?[equationFor(k,spec)]:[];
  });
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
  if (profile.rulesSource === 'workshop' || profile.source === 'workshop') return 'مخصص للورشة — أرقامها هي';
  if (lib && lib.source === 'official') return 'رسمي — ' + (lib.sourceLabel || lib.name || 'كتالوج');
  if (lib && lib.source === 'community') return 'مجتمعي — ' + (lib.sourceLabel || lib.name || '');
  if (lib && lib.source === 'practice') return 'عرف ورش — مفيش جدول منشور';
  return 'تقدير — محتاج معايرة على وحدة جاهزة';
}

/** سطر الأساس: الخصم من الحلق ولا من الفتحة — بيتكتب تحت المعادلة. */
export function basisNote(profile) {
  if (!profile) return '';
  if (profile.basis === 'opening') {
    const grow = Number(profile.frameGrowMm) || 0;
    return `الخصم من الفتحة — الحلق = الفتحة + ${arDigits(String(grow))} مم، والدرفة بتتحسب من الفتحة`;
  }
  return 'الخصم من الحلق — الحلق مقصوص على المقاس الكامل (مفيش فراغ تثبيت مطبوع)';
}
