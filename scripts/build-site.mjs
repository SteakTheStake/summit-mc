import { cp, mkdir, readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { createHash } from "node:crypto";

const root = fileURLToPath(new URL("../", import.meta.url));
const source = path.join(root, "frontend/public/prism");
const output = path.join(root, "dist");
const publicPath = path.join(output, "prism");
await mkdir(publicPath, { recursive: true });
await cp(path.join(source, "media"), path.join(publicPath, "media"), { recursive: true });
let html = await readFile(path.join(source, "index.html"), "utf8");
for (const name of ["site.css", "site.js"]) {
  const data = await readFile(path.join(source, name));
  const digest = createHash("sha256").update(data).digest("hex").slice(0, 12);
  const asset = name.replace(".", "." + digest + ".");
  await writeFile(path.join(publicPath, asset), data);
  html = html.replace("/prism/" + name, "/prism/" + asset);
}
await writeFile(path.join(output, "index.html"), html);
console.log("Built the public site in dist/");
