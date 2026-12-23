/* מדידה אנונימית של משחקודש. נשמרים מונים בלבד (כמה, לא מי): בלי שם, בלי כתובת רשת ובלי מזהה קבוע של שחקן.
   כל מופע של השרת כותב קובץ יומי משלו, ולכן שני מופעים לא דורסים זה את זה. */
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";

const KEY = "35d9cb1e0f260f2f68d9c4a35075a9b751405f147171035b25e99314ba47826f"; /* sha256 של מפתח הדשבורד. המפתח עצמו לא נשמר כאן */
const SITES = new Set(["https://tymy0460.github.io"]), LOCAL = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;
const OLD = 150000, FLUSH = 60000, PER_IP = 300, MAX = 5000;
const NAME = /^(visit|day|week|month|new|app|coop|rc|shop|buy|ret\.(1|2|7|30)|t\.(1|5|10|20|40)|f\.(open|start|t5|t30|q1|q3|q10|d2|shop|buy)|dev\.(phone|tablet|computer)|os\.(ios|android|windows|mac|other)|src\.[a-z0-9-]{1,20}|hero\.[a-z]{2,10}|game\.[a-z]{2,12})$/;
const TZ = "Asia/Jerusalem", fmt = new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", hourCycle: "h23" });
const when = t => { const p = Object.fromEntries(fmt.formatToParts(t).map(x => [x.type, x.value])); return { day: `${p.year}-${p.month}-${p.day}`, hour: p.hour }; };
const back = (day, i) => new Date(Date.parse(day + "T12:00:00Z") - i * 864e5).toISOString().slice(0, 10);
const add = (to, from) => { for (const k in from) to[k] = k.startsWith("pk.") ? Math.max(to[k] || 0, from[k]) : (to[k] || 0) + from[k]; return to; };

/* store: get(key), set(key, obj), list(prefix) */
export function stats({ store, country = () => "", later = p => p, local = false, now = Date.now }) {
  const me = randomBytes(6).toString("hex"), seen = new Map(), mine = new Map(), done = new Map();
  let flushed = 0, busy = null, broken = "", cache = { at: 0 };
  const shard = d => { let s = mine.get(d); if (!s) mine.set(d, s = { n: {}, dirty: false }); return s; };
  const live = () => { const t = now(); for (const [k, v] of seen) if (t - v.at > OLD) seen.delete(k); return seen.size; };

  async function flush() {
    if (busy) return busy;
    flushed = now();
    return busy = (async () => {
      const today = when(now()).day;
      for (const [d, s] of mine) {
        if (s.dirty) { s.dirty = false; try { await store.set(`v1/${d}/${me}`, s.n); broken = ""; } catch (e) { s.dirty = true; broken = String(e && e.message || e); console.error("stats: save failed", broken); } }
        if (!s.dirty && d < back(today, 2)) mine.delete(d);
      }
    })().finally(() => { busy = null; });
  }

  async function read(days) {
    const today = when(now()).day, first = back(today, days - 1), out = {}, keys = (await store.list("v1/")).filter(k => k.slice(3, 13) >= first && !k.endsWith("/" + me));
    for (let i = 0; i < keys.length; i += 20) await Promise.all(keys.slice(i, i + 20).map(async k => {
      const d = k.slice(3, 13); let n = done.get(k);
      if (!n) { n = await store.get(k); if (n && d < back(today, 1)) done.set(k, n); }
      if (n) add(out[d] ||= {}, n);
    }));
    for (const [d, s] of mine) if (d >= first) add(out[d] ||= {}, s.n);
    return { today, days: out };
  }

  function beat(b, ip) {
    if (!b || typeof b.c !== "string" || !/^[a-z0-9]{16,32}$/.test(b.c)) return false;
    const t = now(), was = seen.get(b.c);
    if (b.bye) seen.delete(b.c);
    if (!was && (seen.size >= MAX || [...seen.values()].filter(v => v.ip === ip).length >= PER_IP)) return false;
    const { day, hour } = when(t), s = shard(day), n = s.n, me_ = was || { ip, had: new Set() };
    const bump = (k, v = 1) => { n[k] = (n[k] || 0) + v; s.dirty = true; };
    for (const e of Array.isArray(b.e) ? b.e.slice(0, 40) : []) if (typeof e === "string" && NAME.test(e) && !me_.had.has(e)) {
      me_.had.add(e); bump(e);
      if (e === "visit") { bump("h." + hour); }
      if (e === "day") { const c = country(); if (/^[A-Z]{2}$/.test(c)) bump("ctry." + c); }
    }
    /* לא יותר זמן משחק ממה שבאמת עבר */
    const sec = Math.min(Math.max(0, b.s | 0), was ? Math.ceil((t - was.at) / 1000) + 5 : 90); if (sec) bump("sec", sec);
    if (!b.bye) { me_.at = t; seen.set(b.c, me_); }
    const p = live(), pk = "pk." + hour; if (p > (n[pk] || 0)) { n[pk] = p; s.dirty = true; }
    if (s.dirty && t - flushed > FLUSH) later(flush());
    return true;
  }

  async function handle(req, res) {
    const u = new URL(req.url, "http://x"), o = req.headers.origin || "", send = (c, j, h = {}) => { res.writeHead(c, { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex", ...h }); res.end(JSON.stringify(j)); };
    try {
      if (u.pathname === "/play/beat") {
        const ok = SITES.has(o) || (local && LOCAL.test(o)), cors = ok ? { "access-control-allow-origin": o, vary: "origin" } : {};
        if (req.method !== "POST" || !ok) return send(403, { no: 1 }, cors);
        let t = ""; for await (const c of req) { t += c; if (t.length > 4096) return send(413, { no: 1 }, cors); }
        let b; try { b = JSON.parse(t); } catch { return send(400, { no: 1 }, cors); }
        return send(200, { ok: beat(b, req.socket.remoteAddress || ""), n: live() }, cors);
      }
      if (u.pathname === "/play/now") { /* פומבי: מספרים כלליים בלבד, לווידג׳ט */
        if (now() - cache.at > 60000) { const r = await read(7); cache = { at: now(), week: Array.from({ length: 7 }, (_, i) => { const d = back(r.today, 6 - i); return [d, r.days[d]?.day || 0]; }) }; }
        return send(200, { now: live(), today: cache.week[6][1], week: cache.week, at: now() }, { "access-control-allow-origin": "*" });
      }
      if (u.pathname === "/play/stats") {
        const h = createHash("sha256").update(String(req.headers["x-key"] || "")).digest();
        if (!timingSafeEqual(h, Buffer.from(KEY, "hex"))) return send(401, { no: "key" });
        const days = Math.min(400, Math.max(1, parseInt(u.searchParams.get("d")) || 90));
        return send(200, { now: live(), at: now(), broken, ...(await read(days)) });
      }
    } catch (e) { console.error("stats:", e); return send(500, { no: "error" }); }
    res.writeHead(200, { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" }); res.end("ok");
  }
  return { handle, flush, beat, read, live };
}
