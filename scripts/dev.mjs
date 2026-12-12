import { createServer } from "node:http";
import "./build.mjs";
import { pathToFileURL } from "node:url";

const { default: app } = await import(pathToFileURL(process.cwd() + "/dist/server/index.js"));
const port = Number(process.env.PORT || 5501);
const origin = `http://127.0.0.1:${port}`;
createServer(async (req, res) => {
  try {
    const request = new Request(new URL(req.url, origin), { method: req.method });
    const result = await app.fetch(request, process.env);
    res.writeHead(result.status, Object.fromEntries(result.headers));
    res.end(Buffer.from(await result.arrayBuffer()));
  } catch {
    res.writeHead(500);
    res.end("Unable to load page.");
  }
}).listen(port, "127.0.0.1", () => console.log(`Weather dashboard: ${origin}`));
