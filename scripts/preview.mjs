// Local static-export preview only; not a production server or GitGains backend.
import http from "node:http";
import { readFile, realpath, stat } from "node:fs/promises";
import path from "node:path";

const root = await realpath("out");
const basePath = process.env.GITGAINS_BASE_PATH ?? "";
if (basePath && !/^\/[a-zA-Z0-9_-]+$/.test(basePath)) throw new Error("Invalid preview base path.");
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".json": "application/json", ".txt": "text/plain", ".woff2": "font/woff2", ".ico": "image/x-icon" };
export const server = http.createServer(async (req, res) => {
  try {
    const url = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
    if (basePath && !url.startsWith(basePath + "/")) throw new Error("Not found");
    let file = path.resolve(root, "." + url.slice(basePath.length));
    if ((await stat(file)).isDirectory()) file = path.join(file, "index.html");
    file = await realpath(file);
    if (!file.startsWith(root + path.sep)) throw new Error("Not found");
    res.writeHead(200, { "Content-Type": types[path.extname(file)] ?? "application/octet-stream", "Cache-Control": "no-store" });
    res.end(await readFile(file));
  } catch { res.writeHead(404); res.end("Not found"); }
});
server.listen(Number(process.env.GITGAINS_PREVIEW_PORT ?? 4173), "127.0.0.1", () => console.log(`Static preview: http://127.0.0.1:${server.address().port}${basePath}/`));
