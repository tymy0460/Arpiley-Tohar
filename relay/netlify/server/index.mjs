import { createServer } from "node:http";
import { onShutdown } from "@netlify/server";
import { attach } from "./rooms.mjs";

const server = createServer((req, res) => { res.writeHead(200, { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" }); res.end("ok"); });
const hub = attach(server);
onShutdown(() => hub.restart());
export default server;
export const config = { path: "/play" };
