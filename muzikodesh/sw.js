/* מוזיקודש בלי אינטרנט: הדף תמיד מנסה קודם את הרשת, ושיר שכבר נשמע מתנגן מהטלפון */
const APP = "muzikodesh-app-3", SONGS = "muzikodesh-songs";
const SHELL = ["./", "style.css?v=3", "app.js?v=3", "songs.json", "logo.webp", "f/heebo-he.woff2", "f/heebo-la.woff2", "icon/192.png", "app.webmanifest"];
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(APP).then(c => c.addAll(SHELL)).catch(() => {})); });
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));

/* האייפון מבקש שירים בחלקים, ולכן גם מהזיכרון מחזירים בדיוק את החלק שהתבקש */
async function part(r, hit) {
  const m = /bytes=(\d*)-(\d*)/.exec(r.headers.get("range") || ""); if (!m) return hit;
  const b = await hit.blob(), n = b.size, from = m[1] ? +m[1] : Math.max(0, n - +m[2]), to = m[1] && m[2] ? Math.min(+m[2], n - 1) : n - 1;
  if (from >= n) return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${n}` } });
  return new Response(b.slice(from, to + 1), { status: 206, headers: { "Content-Type": "audio/mpeg", "Accept-Ranges": "bytes", "Content-Range": `bytes ${from}-${to}/${n}`, "Content-Length": String(to - from + 1) } });
}
self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET" || !u.href.startsWith(self.registration.scope)) return;
  if (u.pathname.includes("/songs/")) {
    e.respondWith(caches.open(SONGS).then(c => c.match(u.href)).then(hit => hit ? part(r, hit) : fetch(r)));
    return;
  }
  e.respondWith((async () => {
    const box = await caches.open(APP);
    try { const net = await fetch(r); if (net.status === 200) e.waitUntil(box.put(r, net.clone()).catch(() => {})); return net; }
    catch (x) { const old = await box.match(r, { ignoreSearch: true }); if (old) return old; throw x; }
  })());
});
self.addEventListener("message", e => {
  if (!e.data || !e.data.keep) return;
  e.waitUntil((async () => { const c = await caches.open(SONGS); if (await c.match(e.data.keep)) return; const r = await fetch(e.data.keep); if (r.status === 200) await c.put(e.data.keep, r); })().catch(() => {}));
});
