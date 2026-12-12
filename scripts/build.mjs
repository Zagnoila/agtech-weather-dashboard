import { copyFile, mkdir } from "node:fs/promises";

// Vercel serves these three files publicly. Server code stays outside public/.
await mkdir("public", { recursive: true });
for (const file of ["index.html", "style.css", "script.js"]) {
  await copyFile(file, `public/${file}`);
}
