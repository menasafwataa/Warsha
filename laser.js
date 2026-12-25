// قياس الليزر البلوتوث: طبقة أجهزة + قراءة آمنة.
//
// القاعدة: مفيش ادعاء إن ماركة شغالة من غير تجربة على جهاز حقيقي. اللي مش متأكدين من
// بروتوكولها بروفايل فاضي معلّم «محتاج تجربة». لو البلوتوث مش مدعوم أو مقفول، أو
// الاتصال قطع، الإدخال اليدوي بيفضل شغال زي ما هو — القراءة بترجع سبب واضح ومابتلمسش حاجة.
//
// الويب بلوتوث بيشتغل في كروم على أندرويد بس (مش آيفون، ومش سفاري).

export const LASER_STATUS = {
  ready: 'ready',
  needsDevice: 'needs-device'
};

// المدى المقبول لأي قراءة (مليمتر): من ٥ سم لـ ٥٠ متر — برة المدى بيترفض.
export const MIN_MM = 50;
export const MAX_MM = 20000;  // أكتر من ٢٠ متر بيترفض

/**
 * بروفايلات الماركات الشائعة في مصر.
 * serviceUuid / characteristicUuid: بتتحدد من الجهاز الحقيقي — اللي مش متأكدين منه
 * بيفضل فاضي والتقدير بيقول «محتاج تجربة». القارئ العام بيقرأ أي خاصية قراءة متاحة.
 */
export const LASER_PROFILES = [
  {
    id: 'bosch', brand: 'Bosch', models: ['GLM 50 C', 'GLM 40', 'PLR 30 C', 'PLR 40 C'],
    serviceUuid: '', characteristicUuid: '', parser: 'auto',
    status: LASER_STATUS.needsDevice,
    note: 'بوش بيبعت القراءة على خاصية قراءة — محتاج تجربة على جهاز حقيقي لتثبيت الـUUID والصيغة.'
  },
  {
    id: 'mileseey', brand: 'Mileseey', models: ['X5', 'S2', 'D5', 'P7'],
    serviceUuid: '', characteristicUuid: '', parser: 'auto',
    status: LASER_STATUS.needsDevice,
    note: 'محتاج تجربة على جهاز حقيقي.'
  },
  {
    id: 'duka', brand: 'Duka', models: ['LS1', 'LS5', 'ATu'],
    serviceUuid: '', characteristicUuid: '', parser: 'auto',
    status: LASER_STATUS.needsDevice,
    note: 'محتاج تجربة على جهاز حقيقي.'
  },
  {
    id: 'huepar', brand: 'Huepar', models: ['M-50', 'Laser Measure'],
    serviceUuid: '', characteristicUuid: '', parser: 'auto',
    status: LASER_STATUS.needsDevice,
    note: 'محتاج تجربة على جهاز حقيقي.'
  },
  {
    id: 's2', brand: 'S2', models: ['S2 Laser'],
    serviceUuid: '', characteristicUuid: '', parser: 'auto',
    status: LASER_STATUS.needsDevice,
    note: 'محتاج تجربة على جهاز حقيقي.'
  },
  {
    id: 'generic', brand: 'عام (أي جهاز يبعت رقم)', models: ['—'],
    serviceUuid: '', characteristicUuid: '', parser: 'auto',
    status: LASER_STATUS.needsDevice,
    note: 'قارئ عام: بيجرّب يقرأ أي خاصية قراءة ويحوّل اللي فيها لرقم. مش مضمون على كل الأجهزة.'
  }
];

export function profileById(id) {
  return LASER_PROFILES.find((p) => p.id === id) || null;
}

/** هل المتصفح بيدعم الويب بلوتوث؟ (كروم أندرويد — مش آيفون) */
export function bluetoothSupported(nav) {
  const n = nav || (typeof navigator !== 'undefined' ? navigator : null);
  return !!(n && n.bluetooth && typeof n.bluetooth.requestDevice === 'function');
}

/**
 * تحويل قراءة خام لمليمتر.
 * بيفهم: نص فيه رقم ووحدة (m/cm/mm)، رقم عشري (بيتفسر كـ م إلا لو البروفايل قال غير كده)،
 * وبايتات صحيحة صغيرة (uint16/uint32) بتتفسر كـ مم.
 * بيرجّع { mm, unit, raw } أو { error } — مابيرجعش رقم مخترع أبدًا.
 */
export function parseReading(input, opts = {}) {
  const defaultUnit = opts.defaultUnit || 'm';
  let value = null;
  let unit = defaultUnit;
  let raw = '';

  if (typeof input === 'string') {
    raw = input.trim();
    // أرقام وفواصل عربية (١٢٣٫٤) بتتحول لاتينية قبل التحليل
    const norm = raw
      .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660))
      .replace(/[\u06F0-\u06F9]/g, (d) => String(d.charCodeAt(0) - 0x06F0))
      .replace(/[\u066B\u060C،]/g, '.');
    const m = norm.match(/(-?\d+(?:[.,]\d+)?)\s*(mm|cm|m|مم|سم|م|متر)?/i);
    if (!m) return { error: 'no-number', raw };
    value = Number(String(m[1]).replace(',', '.'));
    const u = (m[2] || '').toLowerCase();
    if (u === 'mm' || u === 'مم') unit = 'mm';
    else if (u === 'cm' || u === 'سم') unit = 'cm';
    else if (u === 'm' || u === 'م' || u === 'متر') unit = 'm';
  } else if (input instanceof ArrayBuffer) {
    const bytes = new Uint8Array(input);
    raw = [...bytes].join(',');
    if (bytes.length >= 4) { value = new DataView(input).getUint32(0, true); unit = 'mm'; }
    else if (bytes.length >= 2) { value = new DataView(input).getUint16(0, true); unit = 'mm'; }
    else if (bytes.length === 1) { value = bytes[0]; unit = 'mm'; }
  } else if (ArrayBuffer.isView(input)) {
    return parseReading(input.buffer.slice(input.byteOffset, input.byteOffset + input.byteLength), opts);
  } else if (typeof input === 'number') {
    value = input;
    raw = String(input);
  }

  if (value == null || !Number.isFinite(value)) return { error: 'no-number', raw };
  const mm = unit === 'mm' ? value : unit === 'cm' ? value * 10 : value * 1000;
  if (!(mm > 0)) return { error: 'out-of-range', mm, raw };
  if (mm < MIN_MM || mm > MAX_MM) return { error: 'out-of-range', mm, raw };
  return { mm: Math.round(mm * 10) / 10, unit, raw };
}

/** مليمتر → سنتيمتر بوحدة البرنامج (سم)، بخانة عشرية واحدة. */
export function toCm(mm) {
  const v = Number(mm);
  if (!Number.isFinite(v) || v <= 0) return null;
  return Math.round((v / 10) * 10) / 10;
}

/** مليمتر → مليمتر صحيح (لخانات المقاسات بالمليمتر). */
export function toMm(mm) {
  const v = Number(mm);
  if (!Number.isFinite(v) || v <= 0) return null;
  return Math.round(v);
}

/** قراءة جاهزة للخانة: بيختار الوحدة حسب الخانة. */
export function readingForField(input, fieldUnit = 'cm', opts = {}) {
  const res = parseReading(input, opts);
  if (res.error) return res;
  const out = fieldUnit === 'mm' ? toMm(res.mm) : toCm(res.mm);
  if (out == null) return { error: 'bad-conversion', raw: res.raw };
  return { value: out, mm: res.mm, raw: res.raw };
}

/** نص وصفي للقراءة يتحط جنب الخانة: «من الليزر — ١٢٣٫٤ سم». */
export function readingNote(res, fmt = (n) => String(n)) {
  if (!res || res.error || res.value == null) return '';
  return `من الليزر — ${fmt(res.value)}`;
}


// ===== وضع التعلّم: فك بايتات جهاز مش معروف =====
//
// بنجرّب كل الصيغ الشائعة (ASCII، float32/64 بالترتيبين، uint16/24/32 بالترتيبين) بوحدات
// مم/سم/م، وبنرجّع كل الاحتمالات اللي جوه المدى مرتبة. لو مفيش ولا احتمال، بنقول
// «الجهاز مش مفهوم» — مفيش تخمين.

export const DECODE_FORMATS = [
  'ascii', 'float32-le', 'float32-be', 'float64-le', 'float64-be',
  'uint16-le', 'uint16-be', 'uint24-le', 'uint24-be', 'uint32-le', 'uint32-be'
];

const inRange = (mm) => Number.isFinite(mm) && mm >= MIN_MM && mm <= MAX_MM;

function bytesOf(input) {
  if (input instanceof ArrayBuffer) return new Uint8Array(input);
  if (ArrayBuffer.isView(input)) return new Uint8Array(input.buffer, input.byteOffset, input.byteLength);
  return null;
}

/** كل الاحتمالات المقروءة من البايتات: [{ format, unit, mm, score }] */
export function decodeCandidates(input) {
  const bytes = bytesOf(input);
  if (!bytes || !bytes.length) return [];
  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const out = [];
  const push = (format, raw, unit) => {
    const mm = unit === 'mm' ? raw : unit === 'cm' ? raw * 10 : raw * 1000;
    if (!inRange(mm)) return;
    out.push({ format, unit, mm: Math.round(mm * 10) / 10, score: unit === 'mm' ? 3 : unit === 'cm' ? 2 : 1 });
  };
  // نص: "1.234" أو "1.234 m"
  try {
    const text = new TextDecoder('utf-8', { fatal: false }).decode(bytes).replace(/\u0000/g, '').trim();
    if (/^-?\d+([.,]\d+)?\s*(mm|cm|m)?$/i.test(text)) {
      const parsed = parseReading(text);
      if (!parsed.error) out.push({ format: 'ascii', unit: parsed.unit, mm: parsed.mm, score: 4 });
    }
  } catch (e) { /* مش نص */ }
  const tryF = (format, getter, unit = 'm') => { try { const v = getter(); if (Number.isFinite(v) && v > 0) push(format, v, unit); } catch (e) { /* حجم غير كافي */ } };
  const tryI = (format, getter, unit = 'mm') => { try { const v = getter(); if (Number.isInteger(v) && v > 0) push(format, v, unit); } catch (e) { /* حجم غير كافي */ } };
  // بنجرّب الصيغة اللي طولها قد البايتات بالظبط: قراءة ٣ بايت كأنها uint16 أو
  // ٢ بايت كأنها uint24 بتطلّع أرقام ملهاش معنى، فمابنعملهاش.
  const n = bytes.length;
  if (n === 4) {
    tryF('float32-le', () => dv.getFloat32(0, true));
    tryF('float32-be', () => dv.getFloat32(0, false));
    tryI('uint32-le', () => dv.getUint32(0, true));
    tryI('uint32-be', () => dv.getUint32(0, false));
  }
  if (n === 8) {
    tryF('float64-le', () => dv.getFloat64(0, true));
    tryF('float64-be', () => dv.getFloat64(0, false));
  }
  if (n === 2) {
    tryI('uint16-le', () => dv.getUint16(0, true));
    tryI('uint16-be', () => dv.getUint16(0, false));
  }
  if (n === 3) {
    tryI('uint24-le', () => bytes[0] | (bytes[1] << 8) | (bytes[2] << 16));
    tryI('uint24-be', () => (bytes[0] << 16) | (bytes[1] << 8) | bytes[2]);
  }
  return out.sort((a, b) => b.score - a.score);
}

/** أحسن قراءة واحدة، أو null لو الجهاز مش مفهوم. */
export function bestReading(input) {
  const list = decodeCandidates(input);
  if (!list.length) return null;
  return list[0];
}

/** وصف القراءة بالصيغة اللي اتقرأت بيها — بيتحفظ في بروفايل الجهاز بعد أول نجاح. */
export function learnedProfile(deviceName, reading) {
  if (!reading || !reading.format) return null;
  return {
    id: 'learned-' + String(deviceName || 'device').toLowerCase().replace(/\s+/g, '-').slice(0, 24),
    brand: deviceName || 'جهاز غير معروف',
    models: [],
    serviceUuid: '', characteristicUuid: '',
    parser: reading.format, defaultUnit: reading.unit,
    status: 'learned',
    note: 'اتعرّف عليه بالتعلّم — الصيغة: ' + reading.format
  };
}
