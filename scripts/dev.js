import { pathToFileURL } from "node:url";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { watch } from "node:fs";
import { resolve, sep, extname } from "node:path";
import { execFileSync } from "node:child_process";
export function serve(port) {
  const root = resolve("dist");
  const mime = {
    ".html": "text/html; charset=utf-8",
    ".css": "text/css",
    ".js": "text/javascript",
    ".svg": "image/svg+xml",
    ".png": "image/png",
    ".woff2": "font/woff2",
    ".txt": "text/plain",
  };
  return createServer(async (request, response) => {
    try {
      const path = decodeURIComponent(
        new URL(request.url, "http://localhost").pathname,
      );
      const file = resolve(
        root,
        "." + path + (path.endsWith("/") ? "index.html" : ""),
      );
      if (!file.startsWith(root + sep)) throw new Error();
      const data = await readFile(file);
      response.writeHead(200, {
        "Content-Type": mime[extname(file)] ?? "application/octet-stream",
      });
      response.end(data);
    } catch {
      response.writeHead(404).end("Not found");
    }
  }).listen(port, "127.0.0.1");
}
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  const build = () =>
    execFileSync(process.execPath, ["scripts/build.js"], { stdio: "inherit" });
  build();
  const port = Number(process.env.PORT ?? 3000);
  serve(port);
  console.log("http://127.0.0.1:" + port);
  let timer;
  for (const dir of ["src", "public"])
    watch(dir, { recursive: true }, () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        try {
          build();
          console.log("Rebuilt dist/");
        } catch (error) {
          console.error(error.message);
        }
      }, 100);
    });
}
