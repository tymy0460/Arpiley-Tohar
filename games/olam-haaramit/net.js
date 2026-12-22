/* חיבור לשחקנים אחרים באתר, בלי חשבון. מתחבר רק כשפותחים עולם או נכנסים אליו, ומתנתק כשיוצאים.
   אותו ממשק כמו החדר של Claude: join, presence, onPeers, leave. */
(() => {
  "use strict";
  if (!window.__site) return;
  const URL_ = window.__relay || "wss://mishakodesh-play.netlify.app/play", KEEP = 9000;
  const key = Array.from(crypto.getRandomValues(new Uint8Array(18)), b => b.toString(16).padStart(2, "0")).join("");
  const rooms = new Map(); let ws = null, id = "", ready = false, tries = 0, beat = 0, heard = 0, again = 0;
  const put = o => { if (ready && ws.readyState === 1) ws.send(JSON.stringify(o)); };
  function dial() {
    clearTimeout(again); again = 0; if (ws || !rooms.size) return;
    const s = ws = new WebSocket(URL_); heard = Date.now();
    s.onopen = () => s.send(JSON.stringify({ k: key }));
    s.onmessage = e => {
      heard = Date.now(); let m; try { m = JSON.parse(e.data); } catch { return; }
      if (m.id) { id = m.id; ready = true; tries = 0; for (const r of rooms.values()) put({ r: r.name, j: 1, p: r.mine }); return; }
      const r = rooms.get(m.r); if (r) r.take(m);
    };
    s.onclose = () => { if (ws !== s) return; ws = null; ready = false; clearInterval(beat); if (rooms.size) again = setTimeout(dial, Math.min(8000, 250 * 2 ** tries++)); };
    s.onerror = () => {};
    clearInterval(beat); beat = setInterval(() => { if (Date.now() - heard > 45000) { const o = ws; if (o) { o.onclose({}); o.close(); } } else put({ ping: 1 }); }, 15000);
  }
  function hang() { if (rooms.size) return; clearTimeout(again); clearInterval(beat); const s = ws; ws = null; ready = false; if (s) s.close(); }
  function make(name) {
    const P = new Map(), subs = new Set(), ears = new Set(); let live = true, done, fail, pend = 0;
    const opened = new Promise((a, b) => { done = a; fail = b; }), tell = () => { if (!pend) pend = queueMicrotask(() => { pend = 0; const peers = R.peers(); subs.forEach(f => f({ peers })); }) || 1; };
    const R = {
      name, mine: {},
      peers: () => [{ peer: id || "me", sameTab: true, kind: "viewer", presence: R.mine, updatedAt: Date.now() }, ...P.values()],
      async presence(o) { if (!live) return; R.mine = { ...R.mine, ...o }; put({ r: name, p: o }); },
      onPeers(f) { subs.add(f); queueMicrotask(() => subs.has(f) && f({ peers: R.peers() })); return () => subs.delete(f); },
      /* הודעה מהירה שלא נשמרת, לשלט מהטלפון */
      async emit(t, d) { if (live) put({ r: name, e: t, d }); },
      on(t, f) { const o = { t, f }; ears.add(o); return () => ears.delete(o); },
      async leave() { if (!live) return; live = false; put({ r: name, l: 1 }); if (rooms.get(name) === R) rooms.delete(name); subs.clear(); ears.clear(); setTimeout(hang, 1500); },
      set(k, p, whole) { const o = P.get(k); P.set(k, { peer: k, sameTab: false, kind: "viewer", updatedAt: Date.now(), presence: whole ? p : { ...(o ? o.presence : {}), ...p } }); },
      take(m) {
        if (m.no) { if (rooms.get(name) === R) rooms.delete(name); live = false; fail(new Error(m.no)); return; }
        if (m.e) { for (const o of ears) if (o.t === m.e) o.f({ peer: m.u, data: m.d }); return; }
        if (m.s) {
          const old = [...P.keys()].filter(k => !m.s.some(q => q[0] === k));
          for (const [k, p] of m.s) R.set(k, p || {}, true);
          /* אחרי ניתוק החברים חוזרים אחד אחד. מחכים להם רגע */
          if (old.length) { const t = Date.now(); setTimeout(() => { let g = 0; for (const k of old) { const q = P.get(k); if (q && q.updatedAt < t) { P.delete(k); g = 1; } } if (g) tell(); }, KEEP); }
          done(R);
        } else if (m.u) R.set(m.u, m.p || {});
        else if (m.x) P.delete(m.x);
        tell();
      }
    };
    opened.catch(() => {}); R.opened = opened; return R;
  }
  window.__net = {
    async join(name) {
      let r = rooms.get(name); if (!r) { r = make(name); rooms.set(name, r); if (ready) put({ r: name, j: 1, p: r.mine }); else dial(); }
      let t; try { return await Promise.race([r.opened, new Promise((_, no) => { t = setTimeout(() => no(new Error("timeout")), 25000); })]); }
      catch (e) { r.leave(); throw e; } finally { clearTimeout(t); }
    },
    get up() { return ready; }, get id() { return id; }
  };
  addEventListener("online", () => { if (!ws) dial(); });
  addEventListener("pagehide", () => { for (const r of rooms.values()) put({ r: r.name, l: 1 }); });
})();
