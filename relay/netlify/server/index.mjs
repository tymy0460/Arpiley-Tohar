import { createServer } from "node:http";
import { getStore } from "@netlify/blobs";
import { getContext, onShutdown } from "@netlify/server";
import { attach } from "./rooms.mjs";
import { stats } from "./stats.mjs";

const box = () => getStore({ name: "mishakodesh-stats", region: "eu-central-1" });
const count = stats({
  store: { get: k => box().get(k, { type: "json" }), set: (k, v) => box().setJSON(k, v), list: async p => (await box().list({ prefix: p })).blobs.map(b => b.key) },
  country: () => { try { return getContext().geo.country.code || ""; } catch { return ""; } },
  later: p => { try { getContext().waitUntil(p); } catch { /* נשמר גם בכיבוי */ } }
});
const server = createServer(count.handle);
const hub = attach(server);
onShutdown(async ({ drained }) => { hub.restart(); await count.flush(); await drained; await count.flush(); });
export default server;
export const config = { path: ["/play", "/play/*"] };
