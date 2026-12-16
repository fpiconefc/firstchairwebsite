import {
  cpSync,
  mkdirSync,
  rmSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import { revenuePage } from "../src/pages/revenue.js";
import { routes } from "../src/config/routes.js";
import { home } from "../src/pages/home.js";

const read = (file) => readFileSync(file, "utf8");
const styles = [
  "fonts",
  "base",
  "responsive",
  "brand",
  "components",
  "panels",
  "site",
];
rmSync("dist", { force: true, recursive: true });
cpSync("public", "dist", { recursive: true });
cpSync("src/client", "dist/assets", { recursive: true });
writeFileSync(
  "dist/assets/site.css",
  styles.map((name) => read(`src/styles/${name}.css`)).join("\n"),
);
cpSync("src/styles/revenue.css", "dist/assets/revenue.css");
for (const lang of ["en", "es"]) {
  const copy = JSON.parse(read(`src/content/${lang}.json`));
  const rc = JSON.parse(read(`src/content/revenue-${lang}.json`));
  const dir = "dist" + routes.revenueCloud[lang];
  mkdirSync(dir, { recursive: true });
  writeFileSync(dir + "index.html", revenuePage(copy, rc, lang));
  const page = home(copy, lang);
  mkdirSync("dist/" + lang, { recursive: true });
  writeFileSync("dist/" + lang + "/index.html", page);
  if (lang === "en") writeFileSync("dist/index.html", page);
}
