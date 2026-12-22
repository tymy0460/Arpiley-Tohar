/* בדיקה מקומית: node local.mjs 8130 */
import { createServer } from "node:http";
import { attach } from "./netlify/server/rooms.mjs";
const s = createServer((q, r) => { if (hub && q.url === "/kick") hub.restart(); r.end("ok"); }); const hub = attach(s, { local: true }); s.listen(+process.argv[2] || 8130);
