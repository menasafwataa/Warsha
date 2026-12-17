// توزيع وحدات المطبخ على الطول: خط واحد، ركنة L، أو U.
//
// الفكرة: مينا بيدخل الطول بس، والبرنامج يوزّع الوحدات لوحده من سلّم المقاسات
// القياسي (٩٠ · ٨٠ · ٦٠ · ٤٥ · ٣٠) بدل ما يضيف وحدة وحدة. اللي بيفضل بعد آخر وحدة
// بيتسجل «فراغ» — مش بيتوزّع بالعافية على الوحدات، ومش بيتخمّن.
//
// الارتفاعات الافتراضية: سفلي ٨٥ · رخام ٤ · علوي ٧٠ (من مينا، ١٨ ديسمبر ٢٠٢٦)
// وكلها قابلة للتغيير من الشاشة.

export const LADDER = [90, 80, 60, 45, 30];
export const DEFAULTS = { baseHCm: 85, marbleHCm: 4, wallHCm: 70, depthCm: 60, minFillCm: 30 };

const num = (v, d = 0) => (Number.isFinite(Number(v)) ? Number(v) : d);

/** توزيع طول واحد على وحدات من السلّم: أكبر مقاس بيدخل في الباقي، لحد ما مفيش مقاس يدخل. */
export function fillRun(lengthCm, ladder = LADDER) {
  let left = Math.max(0, num(lengthCm));
  const widths = [];
  const sizes = [...ladder].sort((a, b) => b - a);
  while (left > 0) {
    const fit = sizes.find((w) => w <= left);
    if (!fit) break;
    widths.push(fit);
    left -= fit;
  }
  return { widths, remainderCm: Math.round(left * 10) / 10 };
}

/** شكل المطبخ: خط واحد (حيطة واحدة) · ركنة L (حيطتين) · U (تلات حيطان). */
export const SHAPES = [
  { key: 'line', walls: 1 },
  { key: 'l', walls: 2 },
  { key: 'u', walls: 3 }
];

/**
 * تخطيط مطبخ كامل: وحدات سفلية + علوية على كل حيطة.
 * بيرجع الوحدات ومكان كل وحدة على حيطتها، والفراغات.
 */
export function layoutKitchen(input = {}) {
  const shape = (SHAPES.find((s) => s.key === input.shape) || SHAPES[0]).key;
  const runsIn = shape === 'line' ? [input.lengthCm] : shape === 'l' ? [input.lengthCm, input.secondCm] : [input.lengthCm, input.secondCm, input.thirdCm];
  const baseH = num(input.baseHCm, DEFAULTS.baseHCm);
  const marbleH = num(input.marbleHCm, DEFAULTS.marbleHCm);
  const wallH = num(input.wallHCm, DEFAULTS.wallHCm);
  const depth = num(input.depthCm, DEFAULTS.depthCm);
  const withWallUnits = input.withWallUnits !== false;
  const runs = [];
  const units = [];
  runsIn.forEach((len, wallIndex) => {
    const run = fillRun(len);
    runs.push({ wallIndex, lengthCm: num(len), remainderCm: run.remainderCm, widths: run.widths });
    let x = 0;
    run.widths.forEach((w, i) => {
      units.push({
        key: `b${wallIndex}-${i}`, wallIndex, tier: 'base', widthCm: w, heightCm: baseH, depthCm: depth,
        xCm: x, drawers: 0, front: 'door'
      });
      if (withWallUnits) {
        units.push({
          key: `w${wallIndex}-${i}`, wallIndex, tier: 'wall', widthCm: w, heightCm: wallH, depthCm: Math.min(35, depth),
          xCm: x, yCm: baseH + marbleH, drawers: 0, front: 'door'
        });
      }
      x += w;
    });
  });
  return {
    shape, runs, units,
    marble: { heightCm: marbleH, depthCm: depth },
    totals: {
      baseUnits: units.filter((u) => u.tier === 'base').length,
      wallUnits: units.filter((u) => u.tier === 'wall').length,
      lengthCm: runs.reduce((a, r) => a + r.lengthCm, 0),
      unitsLengthCm: runs.reduce((a, r) => a + r.widths.reduce((x, w) => x + w, 0), 0),
      remainderCm: runs.reduce((a, r) => a + r.remainderCm, 0)
    }
  };
}

/** تزويد وحدة في آخر حيطة، أو شيلها — من غير ما التوزيع يتلخبط. */
export function addUnit(run, widthCm, tier = 'base') {
  const w = num(widthCm, 60);
  const next = { ...run, widths: [...(run.widths || []), w] };
  next.remainderCm = Math.round(Math.max(0, num(run.lengthCm) - next.widths.reduce((a, x) => a + x, 0)) * 10) / 10;
  return { run: next, unit: { tier, widthCm: w } };
}

export function removeUnitAt(run, index) {
  const widths = [...(run.widths || [])];
  if (index < 0 || index >= widths.length) return run;
  widths.splice(index, 1);
  return { ...run, widths, remainderCm: Math.round(Math.max(0, num(run.lengthCm) - widths.reduce((a, x) => a + x, 0)) * 10) / 10 };
}
