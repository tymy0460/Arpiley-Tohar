/* בדיקה מקומית: node local.mjs 8130 */
import { createServer } from "node:http";
import { count } from "./netlify/server/count.mjs";
import { attach } from "./netlify/server/rooms.mjs";
const s = createServer((q, r) => { if (hub && q.url === "/kick") hub.restart(); if (q.url === "/kick") return r.end("ok"); count(q, r, { local: true }); }); const hub = attach(s, { local: true }); s.listen(+process.argv[2] || 8130);
