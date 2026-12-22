import { createServer } from "node:http";
import { onShutdown } from "@netlify/server";
import { attach } from "./rooms.mjs";
import { count } from "./count.mjs";

const server = createServer((req, res) => count(req, res));
const hub = attach(server);
onShutdown(() => hub.restart());
export default server;
export const config = { path: "/play" };
