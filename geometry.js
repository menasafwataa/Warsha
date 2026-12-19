import { handleAccessories } from './designparts.js';

// رسائل القياس بلغة البرنامج. الملف ده بيتحسب في التقارير والاختبارات من غير DOM،
// فمفيش استيراد لـi18n — قاموس صغير جوّه، واللغة بتيجي من app.js.
let GLANG = 'ar';
export function setGeometryLang(l) { GLANG = l === 'en' ? 'en' : 'ar'; }
const GTX = {
  ar: {
    sashW: 'عرض الضلفة', sashH: 'ارتفاع الضلفة', glassW: 'عرض الزجاج', glassH: 'ارتفاع الزجاج',
    sashSize: 'مقاس الضلفة (عرض × ارتفاع)', glassSize: 'مقاس الزجاج (عرض × ارتفاع)',
    forDoor: 'للباب', forSliding: 'للشباك السحّاب', forType: 'للنوع ده',
    leavesOne: 'درفة واحدة', leavesN: (n) => `${n} درفة`,
    missing: (name, parts, what, leaves) => `${name}: ناقص ${parts} ${what} ${leaves}. سجّله في مقاسات القطاع.`,
    h1: (name) => `${name}: سجّل H1 من الكتالوج قبل قص الزجاج.`,
    tooBig: 'التخصيم أكبر من المقاس — راجع المقاس أو التخصيم',
    narrow: 'الدرفة أضيق من ٢٠ سم — قلّل عدد الدرف أو راجع المقاس'
  },
  en: {
    sashW: 'sash width', sashH: 'sash height', glassW: 'glass width', glassH: 'glass height',
    sashSize: 'sash size (width × height)', glassSize: 'glass size (width × height)',
    forDoor: 'for the door', forSliding: 'for the sliding window', forType: 'for this type',
    leavesOne: 'one leaf', leavesN: (n) => `${n} leaves`,
    missing: (name, parts, what, leaves) => `${name}: missing ${parts} ${what} ${leaves}. Record it in the profile deductions.`,
    h1: (name) => `${name}: record H1 from the catalogue before cutting glass.`,
    tooBig: 'The deduction is bigger than the size — check the size or the deduction',
    narrow: 'The sash is narrower than 20 cm — reduce the leaf count or check the size'
  }
};
const gtx = () => GTX[GLANG] || GTX.ar;

// محرك عام: بيقرا نوع الشغل من الإعدادات ويطلع قائمة القص والزجاج.
// مفيش أنواع مثبتة في الكود — أي نوع (درابزين، ساتر، كلادينج...) بيتوصف في settings.systems.
// كل الحساب داخليًا بالمليمتر، والمدخلات والمخرجات بالسنتيمتر زي ما الصنايعي بيقيس.

export const MM_PER_CM = 10;
const r1 = (n) => Math.round(n * 10) / 10;
const toArabic = (n) => String(n).replace(/[0-9]/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]);
const r2 = (n) => Math.round(n * 100) / 100;
const r3 = (n) => Math.round(n * 1000) / 1000;
const toMm = (v) => Math.round(v * MM_PER_CM);

function num(v, label) {
  const n = typeof v === 'string' ? Number(v.trim()) : v;
  if (!Number.isFinite(n)) throw new Error(`${label}: لازم رقم`);
  return n;
}

// القيمة = (الأساس + الزيادة قبل القسمة + الإزاحة + نقاط التشابك × التداخل) ÷ القاسم + زيادة لكل درفة
// preAdd: زيادة بتتضاف على العرض قبل ما يتقسم (زي «ضرفتين داخل ضرفتين: + ٥ مم على العرض قبل القسمة»)
// postAdd: زيادة بتتضاف بعد القسمة (زي «عرض الضرفة = العرض ÷ ٢ − ٦ مم» — القسمة الأول وبعدين الطرح)
export function evalLen(spec, vars, leaves) {
  if (typeof spec === 'number') return spec;
  const base = vars[spec.base];
  if (!Number.isFinite(base)) throw new Error(`أساس غير معروف: ${spec.base}`);
  const joints = Math.max(0, leaves - 1);
  const div = spec.div === 'leaves' ? leaves : (spec.div || 1);
  return (base + (spec.preAdd || 0) + (spec.offset || 0) + joints * (spec.perJoint || 0)) / div
    + (leaves > 1 ? (spec.addPerLeaf || 0) : 0) + (spec.postAdd || 0);
}

export function pickProfileSystem(input, settings) {
  const byType = (settings.defaultProfileSystemByType || {})[input.system];
  const id = input.profileSystem || (settings.profileChoicesConfirmed!==false ? byType || settings.defaultProfileSystem : null);
  if(!id)throw new Error('القطاع مش متسجل للورشة. اختار القطاع قبل حساب القص.');
  const ps = (settings.profileSystems || {})[id];
  if (!ps) throw new Error(`قطاع غير معروف: ${id}`);
  return { id, ...ps };
}

/**
 * عدد درف مش مطبوع في الجدول: بنحسبه من أقرب عدد مطبوع، وبنعلّمه «تقدير محسوب» في الشاشة.
 * الطريقة: كل ضلفة بتاخد نفس النصيب من الإزاحة (إزاحة العدد المطبوع ÷ عدده × العدد المطلوب)،
 * والقسمة على العدد المطلوب. الزجاج بيتحسب من فرق الضلفة نفسها (الفرق بين إزاحة الضلفة وإزاحة
 * الزجاج ÷ عدد الدرف المطبوع)، لأن الفرق ده هو الحلق + الباكته لكل ضلفة ومش بيتغير مع العدد.
 */
export function deriveSet(src, fromLeaves, toLeaves) {
  if (!src || !(fromLeaves > 0) || !(toLeaves > 0) || fromLeaves === toLeaves) return null;
  const scale = toLeaves / fromLeaves;
  const off = (spec) => (spec ? (Number(spec.offset) || 0) * scale : 0);
  const out = {};
  if (src.sashW) out.sashW = { base: src.sashW.base, offset: Math.round(off(src.sashW) * 100) / 100, div: toLeaves };
  if (src.sashH) out.sashH = { ...src.sashH, offset: Number(src.sashH.offset) || 0 };
  if (src.glassW && src.sashW) {
    const perLeaf = ((Number(src.sashW.offset) || 0) - (Number(src.glassW.offset) || 0)) / fromLeaves;
    out.glassW = { base: 'sashW', offset: -Math.round(perLeaf * 100) / 100 };
  }
  if (src.glassH) out.glassH = { ...src.glassH, offset: Number(src.glassH.offset) || 0 };
  return out;
}

/** تخصيمات القطاع للنوع ده: بتتدمج على وصف النوع. لو مفيش، النوع نفسه هو المرجع. */
export function rulesFor(typeDef, ps, type, leaves) {
  const set = (ps.rules || {})[type];
  const key = String(leaves);
  const own = set && (set[key] || set.n);
  const strict = ps.basis==='opening' || ps.strictDeductions || type==='kitchen' || type==='sliding_door' || (type==='door' && ps.id==='mac_sonata45') || ps.id==='ps_large';
  if(strict){
    const measured = field=>own?.[field] && !own[field].estimated ? own[field] : null;
    // المطبخ مالوش جدول منشور، فكل مقاساته تقديرية. قبل كده كان بيرفضها ويرمي الأمر بإجمالي صفر،
    // فالمطبخ ما كانش بيتحسب ولا بيتحوّل فاتورة — بينما نفس النوع التقديري في السحاب بيتحسب عادي.
    // دلوقتي التقديري بيتحسب، وبيطلع معاه وسم «تقديري» عشان الشاشة تحذّر.
    if (type === 'kitchen' && own) {
      const anyOf = (field) => own[field] || null;
      const rules = {
        ...typeDef.leaves,
        sashW: anyOf('sashW'), sashH: anyOf('sashH'),
        glass: { ...(typeDef.leaves?.glass || {}), w: anyOf('glassW'), h: anyOf('glassH') }
      };
      const allEstimated = ['sashW', 'sashH', 'glassW', 'glassH'].every((f) => !own[f] || own[f].estimated);
      return {
        rules, strict, source: own.source, sourceLabel: own.sourceLabel,
        estimated: allEstimated,
        glassNote: allEstimated ? 'مقاسات المطبخ تقديرية — مفيش جدول منشور، راجعها قبل القص' : ''
      };
    }
    return {rules:{...typeDef.leaves,sashW:measured('sashW'),sashH:measured('sashH'),glass:{...(typeDef.leaves?.glass||{}),w:measured('glassW'),h:measured('glassH')}},strict,source:own?.source,sourceLabel:own?.sourceLabel};
  }
  const base = typeDef.leaves || {};
  if (!own && set) {
    // العدد ده مش مطبوع: بنحسبه من أقرب عدد مطبوع وبنعلّمه تقدير محسوب
    const keys = Object.keys(set).filter((k) => k !== 'n' && Number(k) > 0).map(Number).sort((a, b) => a - b);
    if (keys.length) {
      const near = keys.reduce((best, k) => (Math.abs(k - leaves) < Math.abs(best - leaves) ? k : best), keys[0]);
      const derived = deriveSet(set[String(near)], near, leaves);
      if (derived) {
        const mergedD = { ...base };
        for (const k of ['sashW', 'sashH']) if (derived[k]) mergedD[k] = derived[k];
        if (derived.glassW || derived.glassH) {
          mergedD.glass = { ...(base.glass || {}) };
          if (derived.glassW) mergedD.glass.w = derived.glassW;
          if (derived.glassH) mergedD.glass.h = derived.glassH;
        }
        return {
          rules: mergedD, fallback: false, derived: true, estimated: true,
          source: 'estimate',
          sourceLabel: `تقدير محسوب — مفيش جدول ${toArabic(leaves)} درفة، محسوب من جدول ${toArabic(near)} درفة`,
          glassNote: ''
        };
      }
    }
  }
  if (!own) return { rules: base, fallback: ps.id !== 'ref', source: null, sourceLabel: '', glassNote: '' };
  const merged = { ...base };
  for (const k of ['sashW', 'sashH']) if (own[k]) merged[k] = own[k];
  if (own.glassW || own.glassH) {
    merged.glass = { ...(base.glass || {}) };
    if (own.glassW) merged.glass.w = own.glassW;
    if (own.glassH) merged.glass.h = own.glassH;
  }
  return {
    rules: merged, fallback: false,
    estimated: !!(own.glassW && own.glassW.estimated),
    source: own.source || null,
    sourceLabel: own.sourceLabel || '',
    glassNote: own.glassNote || ''
  };
}

export function hingesFor(sashHeightCm) {
  if (sashHeightCm <= 120) return 2;
  if (sashHeightCm <= 180) return 3;
  return 4;
}

export function buildItem(input, settings) {
  const S = settings;
  // توافق قديم: system: 'part' مع part: 'ضلفة' أو 'حلق'
  let type = input.system;
  if (type === 'part') type = input.part === 'حلق' ? 'frame_part' : 'leaf_part';
  const def = (S.systems || {})[type];
  if (!def) throw new Error(`نوع شغل غير معروف: ${type}`);
  if(def.referenceOnly)throw new Error('شباك محوري: القطع مش متاحة آليًا. راجع جدول الكتالوج قبل القص.');

  const ps = pickProfileSystem({ ...input, system: type }, S);
  const offType = ps.suits && !ps.suits.includes(type === 'leaf_part' || type === 'frame_part' ? 'casement' : type);

  const W = num(input.widthCm, 'العرض');
  const H = num(input.heightCm, 'الارتفاع');
  if (W <= 0 || H <= 0) throw new Error('العرض والارتفاع لازم يكونوا أكبر من صفر');
  if (W < 20 || H < 20) throw new Error('مقاس أقل من ٢٠ سم — راجع المقاس');

  const leavesInput = def.leavesCount != null ? def.leavesCount : (input.leaves == null ? 1 : num(input.leaves, 'عدد الدرف'));
  const leaves = num(leavesInput, 'عدد الدرف');
  const count = input.count == null ? 1 : num(input.count, 'العدد');
  if (!Number.isInteger(count) || count < 1) throw new Error('العدد لازم رقم صحيح ١ أو أكثر');
  if (!Number.isInteger(leaves) || leaves < 1) throw new Error('عدد الدرف لازم رقم صحيح ١ أو أكثر');
  if (leaves > 24) throw new Error('عدد درف أكبر من ٢٤ — راجع التقسيم');

  const color = input.color || 'أبيض';
  const glassKey = input.glass || 'سنجل 6';
  if (!(S.glass || {})[glassKey]) throw new Error(`نوع زجاج غير معروف: ${glassKey}`);

  const pieces = [];
  const glassPanels = [];
  const acc = [];
  const leavesOut = [];
  const warnings = [];
  // أساس الخصم: «من الحلق» الحلق على المقاس الكامل، و«من الفتحة» الحلق = الفتحة + زيادة مطبوعة
  const growCm = ps.basis === 'opening' ? (Number(ps.frameGrowMm) || 0) / MM_PER_CM : 0;
  const katra=ps.basis==='opening' && /^katra/.test(ps.id||'');
  const welding=katra && input.weldAllowanceMm!=='' && input.weldAllowanceMm!=null ? Number(input.weldAllowanceMm) : null;
  if(katra && (!Number.isFinite(welding)||welding<0))throw new Error('كاترا برو: سجّل إجمالي بدل لحام الماكينة لكل قطعة بالمليمتر، من غير تخمين.');
  const vars = { W, H, H1: Number(input.deductionH1Mm)>0 ? Number(input.deductionH1Mm)/10 : undefined, joints: leaves - 1 };

  if (offType) warnings.push(`القطاع ${ps.name} مش متعارف عليه في ${def.name} — راجع الاستخدام قبل التنفيذ`);

  const noWeight = new Set();
  const addPiece = (role, lengthCm, count = 1, angle = 45) => {
    if (count <= 0) return;
    const w = (ps.weights || {});
    // الوزن مش شرط للقص: القص والزجاج بيتحسبوا، والتكلفة بس اللي بتفضل «مش متسجل»
    if (w[role] == null && w.sash == null && !noWeight.has(role)) {
      noWeight.add(role);
      warnings.push(`القطاع ${ps.name} مالوش وزن مسجل للجزء: ${role} — التكلفة هتفضل مش متسجلة لحد ما تسجله`);
    }
    if (!(lengthCm > 0)) throw new Error(`طول قطعة غير صحيح (${role})`);
    pieces.push({ role, lengthMm: toMm(lengthCm) + (katra?Math.round(welding):0), count, angle });
  };
  const addGlass = (wCm, hCm, count = 1, key = glassKey) => {
    if (count <= 0) return;
    if (!(wCm > 0) || !(hCm > 0)) throw new Error('مقاس زجاج غير صحيح');
    glassPanels.push({ wCm: r1(wCm), hCm: r1(hCm), count, glassKey: key });
  };
  const addAcc = (key, qty) => {
    if (qty <= 0) return;
    if (!(S.accessories || {})[key]) throw new Error(`إكسسوار غير معروف: ${key}`);
    acc.push({ key, qty });
  };
  const accQty = (qty, sashH) => (qty === 'hinges' ? hingesFor(sashH) : num(qty, 'كمية إكسسوار'));

  // ١) الحلق
  const frame = def.frame;
  if (frame && frame.sides !== 'none') {
    const role = frame.role || 'frame';
    const angle = frame.angle == null ? 45 : frame.angle;
    if (frame.sides === 'all') {
      addPiece(role, W + growCm, 2, angle);
      addPiece(role, H + growCm, 2, angle);
    } else if (frame.sides === 'top') {
      addPiece(role, H + growCm, 2, angle);
      addPiece(role, W + growCm, 1, angle);
    } else {
      throw new Error(`نوع الحلق غير معروف: ${frame.sides}`);
    }
    // الحوايز: كل حويز زيادة بيحتاج قايم فاصل بينه وبين اللي جنبه
    const sashes = Math.max(1, Number(input.sashes) || 1);
    if (sashes > 1) addPiece(role, H + growCm, sashes - 1, angle);
  }

  // ١ب) قطع ثابتة في الوحدة (زي قضيب الدرابزين الأفقي)
  for (const pc of def.pieces || []) {
    const len = evalLen({ base: pc.from, offset: pc.offset || 0 }, vars, 1);
    addPiece(pc.role, len, pc.count == null ? 1 : pc.count, pc.angle == null ? 45 : pc.angle);
  }

  // ١ج) قطع متكررة بمسافات (زي القوائم الرأسية في الدرابزين): العدد = الطول ÷ المسافة + ١
  if (def.repeat) {
    const r = def.repeat;
    if (!(r.spacingCm > 0)) throw new Error('مسافة التكرار غير صحيحة');
    const span = evalLen({ base: r.from || 'W', offset: r.offset || 0 }, vars, 1);
    const n = Math.floor(span / r.spacingCm) + 1;
    const len = evalLen({ base: r.lengthFrom || 'H', offset: r.lengthOffset || 0 }, vars, 1);
    addPiece(r.role, len, n, r.angle == null ? 90 : r.angle);
  }

  // ٢) زجاج ثابت في الحلق
  if (def.glass) {
    const gw = evalLen(def.glass.w, vars, leaves);
    const gh = evalLen(def.glass.h, vars, leaves);
    addGlass(gw, gh, def.glass.count == null ? 1 : def.glass.count);
  }

  // ٣) الدرف
  if (def.leaves) {
    const { rules, estimated, fallback, glassNote, derived, strict } = rulesFor(def, ps, type, leaves);
    if(strict && (!rules.sashW || !rules.sashH || !rules.glass?.w || !rules.glass?.h)){
      // الرسالة بتقول الناقص بالاسم: الصنايعي مش هيدوّر لوحده في مقاسات القطاع
      const need = [];
      const parts = [];
      if (!rules.sashW || !rules.sashH) {
        if (!rules.sashW) need.push(gtx().sashW);
        if (!rules.sashH) need.push(gtx().sashH);
        parts.push(gtx().sashSize);
      }
      if (!rules.glass?.w || !rules.glass?.h) {
        if (!rules.glass?.w) need.push(gtx().glassW);
        if (!rules.glass?.h) need.push(gtx().glassH);
        parts.push(gtx().glassSize);
      }
      const what = type === 'door' ? gtx().forDoor : type === 'sliding' ? gtx().forSliding : gtx().forType;
      const n = Number(leaves) || 1;
      const leavesAr = n === 1 ? gtx().leavesOne : gtx().leavesN(n);
      const err = new Error(gtx().missing(ps.name, parts.join(GLANG === 'en' ? ' and ' : ' و'), what, leavesAr));
      err.missingDeduction = {
        systemKey: ps.id || '', systemName: ps.name || '', type: type || '', leaves: Number(leaves) || 1,
        need
      };
      throw err;
    }
    if(strict && rules.glass?.h?.base==='H1' && !Number.isFinite(vars.H1))throw new Error(gtx().h1(ps.name));
    const sashW = evalLen(rules.sashW, vars, leaves);
    const sashH = evalLen(rules.sashH, vars, leaves);
    if (sashW <= 0 || sashH <= 0) throw new Error(gtx().tooBig);
    if (sashW < 20) throw new Error(gtx().narrow);
    vars.sashW = sashW;
    vars.sashH = sashH;
    if (estimated) warnings.push(glassNote
      ? `الزجاج — ${glassNote}`
      : `تخصيم الزجاج للقطاع ${ps.name} تقدير مش منشور — راجعه على وحدة عيّنة`);
    if (fallback) warnings.push(`تخصيم ${def.name} لكل قطاع لسه مش متحدد في البرنامج — محسوب بتخصيم النوع العام`);
    if (derived) warnings.push(`عدد ${toArabic(leaves)} درفة مش مطبوع في الجدول — الأرقام تقدير محسوب من أقرب عدد مطبوع، راجعها على أول وحدة`);

    for (let i = 0; i < leaves; i++) {
      for (const pc of rules.pieces || []) {
        const len = evalLen({ base: pc.from, offset: pc.offset || 0 }, vars, leaves);
        addPiece(pc.role, len, pc.count == null ? 1 : pc.count, pc.angle == null ? 45 : pc.angle);
      }
      if (rules.glass) {
        addGlass(evalLen(rules.glass.w, vars, leaves), evalLen(rules.glass.h, vars, leaves),
          rules.glass.count == null ? 1 : rules.glass.count);
      }
      for (const a of rules.accessories || []) addAcc(a.key, accQty(a.qty, sashH));
      leavesOut.push({ wCm: r1(sashW), hCm: r1(sashH) });
    }
  }

  // ٤) إكسسوار الوحدة (الشبك واحد لكل وحدة، مش لكل درفة)
  if (def.leaves && def.leaves.screen && input.screen !== false) {
    addAcc(def.leaves.screen.accessory, num(def.leaves.screen.qty || 1, 'شبك'));
  }
  for (const a of def.accessories || []) {
    if (a.when === 'screen' && input.screen === false) continue;
    addAcc(a.key, accQty(a.qty, vars.sashH || H));
  }

  if (!pieces.length && !glassPanels.length) {
    throw new Error(`النوع ${def.name} مش محدد فيه أي قطع ولا زجاج — راجع وصف النوع في الإعدادات`);
  }

  const areaM2 = (W * H) / 10000;
  const glassAreaM2 = glassPanels.reduce((a, g) => a + (g.wCm * g.hCm / 10000) * g.count, 0);
  const glassWeightKg = glassPanels.reduce(
    (a, g) => a + (g.wCm * g.hCm / 10000) * g.count * S.glass[g.glassKey].thicknessMm * 2.5, 0);

  if (glassAreaM2 > areaM2 * 1.05) warnings.push('مساحة الزجاج أكبر من مساحة الفتحة — راجع المقاس');
  if (type === 'door' && leaves === 1 && W > 120) warnings.push('باب أوسع من ١٢٠ سم بدرفة واحدة — الأنسب درفتين');

  const name = def.leaves && leaves > 1 ? `${def.name} ${leaves} درفة` : def.name;

  const mul = (n) => r2(n * count);
  for (const p of pieces) p.count *= count;
  for (const g of glassPanels) g.count *= count;
  for (const a of acc) a.qty *= count;

  return {
    system: type,
    count,
    name,
    color,
    profileSystem: { id: ps.id, name: ps.name, source: ps.source },
    widthCm: r1(W),
    heightCm: r1(H),
    leaves: leavesOut,
    // المساحة الخام (من غير تقريب) للفلوس: ٩٠×٨٥ = ٠٫٧٦٥ م²، والتقريب لرقمين كان
    // بيحوّلها ٠٫٧٧ ويزوّد ١٥ ج على ٣٠٠٠/م². المعروض بقى ٣ خانات (٠٫٧٦٥) عشان
    // الأمتار × السعر = الإجمالي اللي تحتيه بالظبط، والتقريب على المبلغ النهائي بس.
    areaM2Raw: areaM2 * count,
    areaM2: r3(areaM2 * count),
    pieces,
    glassPanels,
    glassAreaM2: mul(glassAreaM2),
    glassWeightKg: mul(glassWeightKg),
    accessories: mergeAcc(handleAccessories(acc, input.handleChoice)),
    warnings
  };
}

function mergeAcc(list) {
  const m = new Map();
  for (const a of list) m.set(a.key, (m.get(a.key) || 0) + a.qty);
  return [...m].map(([key, qty]) => ({ key, qty }));
}

export function rubberMeters(item) {
  return r1(item.glassPanels.reduce(
    (a, g) => a + ((2 * (g.wCm + g.hCm)) / 100) * 2 * g.count, 0));
}
