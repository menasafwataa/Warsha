// عدّاد فتح برنامج الورشة — Worker صغير لوحده على Cloudflare.
//
// مسارين بس:
//   POST /hit    الجهاز بيقول إنه فتح البرنامج. مفيش أي بيانات عن الشغل.
//   GET  /stats  الأرقام الكلية — بمفتاح في الهيدر (x-k) أو في الاستعلام (?k=).
//
// التخزين: KV، مفتاح لكل جهاز (dev:<id>). مفيش عدّاد مشترك بيتكتب من كل الأجهزة،
// فمفيش تعارض: كل جهاز بيكتب مفتاحه بس، والأرقام الكلية بتتحسب وقت القراءة.
//
// اللي بيتخزن: معرّف الجهاز، نسخة البرنامج، أول فتح، آخر فتح، عدد الفتحات.
// اللي مش بيتخزن ولا بيوصل هنا أصلًا: اسم الورشة، التليفون، عملاء، مبالغ، أي شغل.

const CORS = {
  'access-control-allow-origin': '*',
  'access-control-allow-headers': 'content-type,x-k',
  'access-control-allow-methods': 'POST,GET,OPTIONS',
  'cache-control': 'no-store'
};

const json = (obj, status = 200) =>
  new Response(JSON.stringify(obj), {
    status,
    headers: { 'content-type': 'application/json;charset=utf-8', ...CORS }
  });

const clean = (v, n) => String(v == null ? '' : v).replace(/[<>&"'\r\n\t]/g, '').trim().slice(0, n);
const isIso = (v) => /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(String(v || ''));
const iso = (v, fallback) => (isIso(v) ? String(v).slice(0, 32) : fallback);

export default {
  async fetch(req, env) {
    const url = new URL(req.url);

    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });

    if (url.pathname === '/hit') {
      if (req.method !== 'POST') return json({ ok: false, error: 'method' }, 405);
      let body = null;
      try {
        const raw = await req.text();
        if (raw.length > 2000) return json({ ok: false, error: 'too-big' }, 413);
        body = JSON.parse(raw);
      } catch (e) {
        return json({ ok: false, error: 'bad-json' }, 400);
      }
      const id = clean(body && body.id, 64);
      if (!/^[A-Za-z0-9_-]{8,64}$/.test(id)) return json({ ok: false, error: 'bad-id' }, 400);
      const now = new Date().toISOString();
      const opens = Math.max(1, Math.min(10000000, Math.floor(Number(body.o) || 1)));
      const rec = {
        id,
        v: clean(body.v, 24),
        o: opens,
        f: iso(body.f, ''),
        l: iso(body.l, now),
        at: now
      };
      // الميتاداتا نفس الحقول المختصرة: قراءة الأرقام الكلية بتقراها من غير ما تفتح كل قيمة.
      await env.COUNTER.put('dev:' + id, JSON.stringify(rec), {
        metadata: { v: rec.v, o: rec.o, f: rec.f, l: rec.l }
      });
      return json({ ok: true });
    }

    if (url.pathname === '/stats') {
      if (req.method !== 'GET') return json({ ok: false, error: 'method' }, 405);
      const key = req.headers.get('x-k') || url.searchParams.get('k') || '';
      if (!env.STATS_KEY || key !== env.STATS_KEY) return json({ ok: false, error: 'forbidden' }, 403);

      let cursor = undefined;
      let pages = 0;
      const versions = new Map();
      let devices = 0;
      let opens = 0;
      let last = '';
      let active7 = 0;
      let active30 = 0;
      const weekAgo = Date.now() - 7 * 24 * 3600 * 1000;
      const monthAgo = Date.now() - 30 * 24 * 3600 * 1000;

      do {
        const page = await env.COUNTER.list({ prefix: 'dev:', cursor, limit: 1000 });
        for (const k of page.keys) {
          const m = k.metadata || {};
          devices += 1;
          opens += Number(m.o) || 0;
          const v = clean(m.v, 24) || '—';
          versions.set(v, (versions.get(v) || 0) + 1);
          const l = iso(m.l, '');
          if (l && l > last) last = l;
          const ts = l ? Date.parse(l) : 0;
          if (ts && ts >= weekAgo) active7 += 1;
          if (ts && ts >= monthAgo) active30 += 1;
        }
        cursor = page.list_complete ? undefined : page.cursor;
        pages += 1;
      } while (cursor && pages < 20);

      return json({
        ok: true,
        devices,
        opens,
        last,
        active7,
        active30,
        versions: [...versions.entries()].map(([v, n]) => ({ v, n })).sort((a, b) => b.n - a.n),
        at: new Date().toISOString()
      });
    }

    if (url.pathname === '/') return json({ ok: true, name: 'warsha-counter' });
    return json({ ok: false, error: 'not-found' }, 404);
  }
};
