/* המשחק המותקן עובד גם בלי אינטרנט. תמיד מנסים קודם את הרשת, ולכן עדכון חדש לא נתקע מאחורי עותק ישן */
const BOX = "mishakodesh";
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
const plain = u => u.origin + u.pathname;
self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET" || !u.href.startsWith(self.registration.scope) || r.headers.has("range") || u.pathname.endsWith("v.txt")) return;
  e.respondWith((async () => {
    const v = u.searchParams.get("v");
    if (v) { const box = await caches.open(BOX), old = await box.match(plain(u)); if (old && old.headers.get("x-v") === v) return old; }
    let net;
    try { net = await fetch(r); } catch (x) {
      const box = await caches.open(BOX), old = await box.match(plain(u)); if (old) return old; throw x;
    }
    if (net.status === 200 && net.type === "basic") {
      const copy = net.clone();
      e.waitUntil((async () => {
        const h = new Headers(copy.headers); if (v) h.set("x-v", v);
        const box = await caches.open(BOX); await box.put(plain(u), new Response(await copy.blob(), { status: 200, headers: h }));
      })().catch(() => {}));
    }
    return net;
  })());
});

/* הורדת כל קובצי המשחק ברקע. files.txt מחזיק טביעה לכל קובץ, ומורידים רק את מה שהשתנה */
let busy = null;
async function fill() {
  const base = self.registration.scope, r = await fetch(base + "files.txt?" + Date.now(), { cache: "no-store" }); if (!r.ok) return;
  const box = await caches.open(BOX), page = await fetch(base, { cache: "no-cache" }); if (page.status === 200) await box.put(base, page);
  const todo = (await r.text()).trim().split("\n").map(l => l.split(" "));
  const all = todo.reduce((n, x) => n + (+x[2] || 0), 0) || 1; let got = 0;
  const say = async () => { for (const c of await self.clients.matchAll({ includeUncontrolled: true })) c.postMessage({ fill: got / all }); };
  const one = async () => {
    for (let x; (x = todo.shift());) {
      const [mark, name] = x, at = base + name, old = await box.match(at); if (old && old.headers.get("x-h") === mark) { got += +x[2] || 0; continue; }
      const q = await fetch(at, { cache: "no-cache" }).catch(() => null); if (!q || q.status !== 200) continue;
      const h = new Headers(q.headers); h.set("x-h", mark);
      await box.put(at, new Response(await q.blob(), { status: 200, headers: h }));
      got += +x[2] || 0; say();
    }
  };
  await Promise.all([one(), one(), one()]); say();
}
self.addEventListener("message", e => { if (e.data === "fill") e.waitUntil(busy || (busy = fill().catch(() => {}).finally(() => { busy = null; }))); });
