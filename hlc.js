// ساعة منطقية هجينة (HLC) — ترتيب الأحداث بين الأجهزة من غير ما نعتمد على ساعة الجهاز لوحدها.
//
// الفكرة: كل جهاز عنده عدّاد، والوقت بيتكوّن من (وقت فعلي بالملي ثانية, عدّاد, رقم الجهاز).
// لما جهاز يستقبل رسالة من جهاز تاني، بياخد أكبر وقت فيهم ويزوّد العدّاد — كده ترتيب
// الأحداث بيبقى متسق حتى لو ساعة جهاز غلط بشوية. المرجع: Kulkarni et al., "Logical Physical
// Clocks and Consistent Snapshots in Globally Distributed Databases" (2014).
//
// الشكل النصي: "000001900000000000-0003-dev123" — الترتيب النصي = الترتيب الزمني.

const PAD_TS = 15;
const PAD_C = 6;

export function hlcToString(h) {
  return `${String(h.ts).padStart(PAD_TS, '0')}-${String(h.c).padStart(PAD_C, '0')}-${h.node || ''}`;
}

export function parseHlc(s) {
  const m = String(s || '').match(/^(\d+)-(\d+)-(.*)$/);
  if (!m) return null;
  return { ts: Number(m[1]), c: Number(m[2]), node: m[3] };
}

export function compareHlc(a, b) {
  if (!a) return -1;
  if (!b) return 1;
  if (a.ts !== b.ts) return a.ts < b.ts ? -1 : 1;
  if (a.c !== b.c) return a.c < b.c ? -1 : 1;
  if ((a.node || '') === (b.node || '')) return 0;
  return (a.node || '') < (b.node || '') ? -1 : 1;
}

export function createClock(node, now = () => Date.now()) {
  let last = { ts: 0, c: 0, node };

  /** حدث محلي جديد. */
  function send() {
    const wall = now();
    if (wall > last.ts) last = { ts: wall, c: 0, node };
    else last = { ts: last.ts, c: last.c + 1, node };
    return { ...last };
  }

  /** استقبال وقت من جهاز تاني (بيحرّك الساعة للأمام لو لازم). */
  function recv(remote) {
    const r = typeof remote === 'string' ? parseHlc(remote) : remote;
    if (!r) return { ...last };
    const wall = now();
    const ts = Math.max(wall, last.ts, r.ts);
    let c;
    if (ts === last.ts && ts === r.ts) c = Math.max(last.c, r.c) + 1;
    else if (ts === last.ts) c = last.c + 1;
    else if (ts === r.ts) c = r.c + 1;
    else c = 0;
    last = { ts, c, node };
    return { ...last };
  }

  function peek() { return { ...last }; }

  return { send, recv, peek, node };
}
