/* בדיקה מקומית: node local.mjs 8130. הנתונים בזיכרון בלבד */
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { stats } from "./netlify/server/stats.mjs";
import { attach } from "./netlify/server/rooms.mjs";
const mem = new Map(), store = { get: async k => mem.get(k), set: async (k, v) => { mem.set(k, structuredClone(v)); }, list: async p => [...mem.keys()].filter(k => k.startsWith(p)) };
const count = stats({ store, local: true, country: () => "IL" });
const s = createServer(async (q, r) => {
  if (q.url === "/kick") { hub.restart(); return r.end("ok"); }
  if (q.url === "/seed" && q.method === "POST") { let t = ""; for await (const c of q) t += c; for (const [k, v] of Object.entries(JSON.parse(t))) mem.set(k, v); return r.end("ok"); }
  if (q.url.startsWith("/dash")) { r.setHeader("content-type", "text/html; charset=utf-8"); return r.end(await readFile(new URL("./public/dash/index.html", import.meta.url))); }
  count.handle(q, r);
}); const hub = attach(s, { local: true }); s.listen(+process.argv[2] || 8130);
