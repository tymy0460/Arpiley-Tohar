/* כמה משחקים עכשיו. כל מסך פתוח שולח כל חצי דקה מספר אקראי, ומקבל כמה כאלה יש. שום פרט לא נשמר, והכול בזיכרון בלבד. */
const SITES = new Set(["https://tymy0460.github.io"]), LOCAL = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;
const seen = new Map(), OLD = 75000;
export function count(req, res, { local = false } = {}) {
  const u = new URL(req.url, "http://x"), o = req.headers.origin || "", id = u.searchParams.get("c");
  const mine = SITES.has(o) || (local && LOCAL.test(o));
  if (id === null || !mine || !/^[a-z0-9]{12,32}$/.test(id)) { res.writeHead(200, { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" }); return res.end("ok"); }
  const now = Date.now(), ip = req.socket.remoteAddress || "";
  for (const [k, v] of seen) if (now - v.at > OLD) seen.delete(k);
  if (u.searchParams.has("bye")) seen.delete(id);
  else if (seen.has(id) || (seen.size < 5000 && [...seen.values()].filter(v => v.ip === ip).length < 45)) seen.set(id, { at: now, ip });
  res.writeHead(200, { "content-type": "application/json", "cache-control": "no-store", "access-control-allow-origin": o, vary: "origin" });
  res.end(JSON.stringify({ n: seen.size }));
}
