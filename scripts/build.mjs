import { mkdir, readFile, writeFile } from "node:fs/promises";

const files = {};
for (const [name, type] of Object.entries({
  "index.html": "text/html", "style.css": "text/css", "script.js": "text/javascript"
})) {
  files["/" + name] = { body: await readFile(name, "utf8"), type: type + "; charset=utf-8" };
}
const server = await readFile("server.mjs", "utf8");
const entry = `${server}\nconst files = ${JSON.stringify(files)};\nexport default { fetch(request, env) { return serve(request, env, files); } };\n`;
await mkdir("dist/server", { recursive: true });
await writeFile("dist/server/index.js", entry);
