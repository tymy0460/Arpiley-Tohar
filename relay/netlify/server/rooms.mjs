/* חדרים למשחק עם חברים. השרת רק מעביר עדכונים בין מי שנמצאים באותו חדר. שום דבר לא נשמר ולא נרשם. */
import { createHash } from "node:crypto";
import { WebSocketServer } from "ws";

const ROOM = /^(mp|rc)-\d{6}$/ /* mp: עולם משותף, rc: שלט מהטלפון */, SITES = new Set(["https://tymy0460.github.io"]);
const MAX_IN_ROOM = 9, MAX_ROOMS = 3, MAX_CONN = 180, MAX_PER_IP = 45, GRACE = 7000;
const LOCAL = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;

export function attach(server, { local = false } = {}) {
  const wss = new WebSocketServer({ noServer: true, maxPayload: 8192 });
  const rooms = new Map(), ips = new Map(), tries = new Map();
  const put = (ws, o) => { if (ws && ws.readyState === 1 && ws.bufferedAmount < 262144) ws.send(typeof o === "string" ? o : JSON.stringify(o)); };
  const cast = (R, from, o) => { const t = JSON.stringify(o); for (const [id, m] of R) if (id !== from) put(m.ws, t); };
  const drop = (name, id) => { const R = rooms.get(name), m = R && R.get(id); if (!m) return; clearTimeout(m.end); R.delete(id); cast(R, id, { r: name, x: id }); if (!R.size) rooms.delete(name); };
  /* מי שמנחש קודים נחסם לזמן קצר */
  const allowed = ip => { const now = Date.now(); let t = tries.get(ip); if (!t || now - t.at > 60000) tries.set(ip, t = { at: now, n: 0 }); if (tries.size > 5000) tries.clear(); return ++t.n <= 60; };

  server.on("upgrade", (req, sock, head) => {
    const no = c => { sock.write(`HTTP/1.1 ${c}\r\nConnection: close\r\n\r\n`); sock.destroy(); };
    const o = req.headers.origin || "", ip = req.socket.remoteAddress || "";
    sock.on("error", () => {});
    if (!SITES.has(o) && !(local && LOCAL.test(o))) return no("403 Forbidden");
    if (wss.clients.size >= MAX_CONN || (ips.get(ip) || 0) >= MAX_PER_IP) return no("503 Service Unavailable");
    wss.handleUpgrade(req, sock, head, ws => open(ws, ip));
  });

  function open(ws, ip) {
    ips.set(ip, (ips.get(ip) || 0) + 1);
    let id = "", mine = new Set(), n = 0, at = Date.now();
    ws.on("error", () => {});
    ws.on("message", (raw, bin) => {
      if (bin) return;
      const now = Date.now(); if (now - at > 1000) { at = now; n = 0; } if (++n > 60) return;
      let m; try { m = JSON.parse(raw); } catch { return; }
      if (!m || typeof m !== "object") return;
      if (m.ping) return put(ws, { pong: 1 });
      if (!id) { /* המזהה הגלוי נגזר ממפתח שרק הדפדפן של השחקן מכיר */
        if (typeof m.k !== "string" || m.k.length < 16 || m.k.length > 64) return ws.close(1008);
        id = createHash("sha256").update(m.k).digest("base64url").slice(0, 12); return put(ws, { id });
      }
      if (typeof m.r !== "string" || !ROOM.test(m.r)) return;
      const R = rooms.get(m.r), me = R && R.get(id);
      if (m.j) {
        if (!me && (!allowed(ip) || mine.size >= MAX_ROOMS)) return put(ws, { r: m.r, no: "slow" });
        if (!me && R && R.size >= MAX_IN_ROOM) return put(ws, { r: m.r, no: "full" });
        const Q = R || new Map(); if (!R) rooms.set(m.r, Q);
        const p = m.p && typeof m.p === "object" && !Array.isArray(m.p) ? m.p : {};
        if (me) { clearTimeout(me.end); if (me.ws && me.ws !== ws) me.ws.close(4001); }
        Q.set(id, { ws, p }); mine.add(m.r);
        put(ws, { r: m.r, s: [...Q].filter(([k]) => k !== id).map(([k, v]) => [k, v.p]) });
        return cast(Q, id, { r: m.r, u: id, p });
      }
      if (!me || me.ws !== ws) return;
      if (m.l) { mine.delete(m.r); return drop(m.r, id); }
      if (m.e === "pad" && m.r.startsWith("rc-") && m.d && typeof m.d === "object") return cast(R, id, { r: m.r, u: id, e: "pad", d: m.d });
      if (m.p && typeof m.p === "object" && !Array.isArray(m.p)) {
        const p = {}; for (const k of m.r.startsWith("rc-") ? ["g", "p"] : ["mp", "w", "v"]) if (k in m.p) p[k] = m.p[k];
        Object.assign(me.p, p); cast(R, id, { r: m.r, u: id, p });
      }
    });
    ws.on("close", () => {
      const c = (ips.get(ip) || 1) - 1; c ? ips.set(ip, c) : ips.delete(ip);
      /* ניתוק קצר לא מוציא מהעולם */
      for (const r of mine) { const m = rooms.get(r)?.get(id); if (m && m.ws === ws) { m.ws = null; m.end = setTimeout(() => drop(r, id), GRACE); } }
    });
  }
  return { wss, rooms, restart: () => { for (const c of wss.clients) c.close(1012); } };
}
