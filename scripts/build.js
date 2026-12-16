import {
  cpSync,
  mkdirSync,
  rmSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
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
for (const lang of ["en", "es"]) {
  const copy = JSON.parse(read(`src/content/${lang}.json`));
  const page = home(copy, lang);
  mkdirSync("dist/" + lang, { recursive: true });
  writeFileSync("dist/" + lang + "/index.html", page);
  if (lang === "en") writeFileSync("dist/index.html", page);
}
