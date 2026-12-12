import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { currentWeather } from "../server.mjs";

const port = Number(process.env.PORT || 5501);
const origin = `http://127.0.0.1:${port}`;
const files = new Map([
  ["/index.html", "text/html"], ["/style.css", "text/css"], ["/script.js", "text/javascript"]
]);

createServer(async (req, res) => {
  try {
    const url = new URL(req.url, origin);
    if (req.method !== "GET" && req.method !== "HEAD") {
      res.writeHead(405, { Allow: "GET, HEAD" }).end();
      return;
    }
    if (url.pathname === "/api/weather") {
      const result = await currentWeather(url.searchParams, process.env);
      res.writeHead(result.status, Object.fromEntries(result.headers));
      res.end(req.method === "HEAD" ? undefined : await result.text());
      return;
    }
    const path = url.pathname === "/" ? "/index.html" : url.pathname;
    if (!files.has(path)) {
      res.writeHead(404).end("Page not found.");
      return;
    }
    res.writeHead(200, { "Content-Type": files.get(path) + "; charset=utf-8" });
    res.end(req.method === "HEAD" ? undefined : await readFile("." + path));
  } catch {
    res.writeHead(500).end("Unable to load page.");
  }
}).listen(port, "127.0.0.1", () => console.log(`Weather dashboard: ${origin}`));
