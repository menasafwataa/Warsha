// فحص استيرادات app.js: مفيش اسم محلي مستورد مرتين، وكل اسم موجود فعلًا في الموديول اللي بيتستورد منه.
// الاختبار ده بيمسك خطأ زي «Identifier 'stageName' has already been declared» اللي بيكسر تحميل
// التطبيق كله في المتصفح — وnode --check مابيمسكوش لأنه بيفحص النحو بس.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const src = readFileSync(resolve(root, 'app.js'), 'utf8');

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('  ✓', name); };

const imports = [...src.matchAll(/^import\s*\{([^}]*)\}\s*from\s*'([^']+)'/gm)].map((m) => ({
  names: m[1].split(',').map((x) => x.trim()).filter(Boolean).map((x) => {
    const [orig, alias] = x.split(/\s+as\s+/);
    return { orig: orig.trim(), local: (alias || orig).trim() };
  }),
  from: m[2]
}));

t('في استيرادات', () => {
  assert.ok(imports.length > 20, `عدد الاستيرادات ${imports.length}`);
});

t('مفيش اسم محلي مستورد مرتين', () => {
  const seen = new Map();
  const dups = [];
  for (const imp of imports) {
    for (const n of imp.names) {
      if (seen.has(n.local)) dups.push(`${n.local} (${seen.get(n.local)} + ${imp.from})`);
      else seen.set(n.local, imp.from);
    }
  }
  assert.deepEqual(dups, []);
});

t('كل اسم مستورد موجود في الموديول', () => {
  const missing = [];
  for (const imp of imports) {
    const file = resolve(root, imp.from);
    let mod;
    try { mod = readFileSync(file, 'utf8'); } catch (e) { missing.push(`${imp.from} مش موجود`); continue; }
    const exported = new Set();
    for (const m of mod.matchAll(/^export\s+(?:async\s+)?(?:function|const|let|var|class)\s+([A-Za-z0-9_$]+)/gm)) exported.add(m[1]);
    for (const m of mod.matchAll(/^export\s*\{([^}]*)\}/gm)) {
      m[1].split(',').map((x) => x.trim()).filter(Boolean).forEach((x) => {
        const [orig, alias] = x.split(/\s+as\s+/);
        exported.add((alias || orig).trim());
      });
    }
    for (const n of imp.names) if (!exported.has(n.orig)) missing.push(`${n.orig} من ${imp.from}`);
  }
  assert.deepEqual(missing, []);
});

console.log(`\n✓ ${pass} اختبار ناجح (استيرادات app.js)`);
