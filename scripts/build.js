import { careersPage } from "../src/pages/careers.js";
import { roles } from "../src/content/positions.js";
import {
  cpSync,
  mkdirSync,
  rmSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import { revenuePage } from "../src/pages/revenue.js";
import { nuePage } from "../src/pages/nue.js";
import { quoteToCashPage } from "../src/pages/quote-to-cash.js";
import { migrationPage } from "../src/pages/migration.js";
import { cpqPage } from "../src/pages/cpq.js";
import { servicesPage } from "../src/pages/services.js";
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
  "solutions",
];
rmSync("dist", { force: true, recursive: true });
cpSync("public", "dist", { recursive: true });
cpSync("src/client", "dist/assets", { recursive: true });
writeFileSync(
  "dist/assets/site.css",
  styles.map((name) => read(`src/styles/${name}.css`)).join("\n"),
);
cpSync("src/styles/revenue.css", "dist/assets/revenue.css");
cpSync("src/styles/careers.css", "dist/assets/careers.css");
cpSync("src/styles/nue.css", "dist/assets/nue.css");
cpSync("src/styles/quote-to-cash.css", "dist/assets/quote-to-cash.css");
cpSync("src/styles/migration.css", "dist/assets/migration.css");
cpSync("src/styles/cpq.css", "dist/assets/cpq.css");
cpSync("src/styles/services.css", "dist/assets/services.css");
cpSync("src/styles/managed.css", "dist/assets/managed.css");
cpSync("src/styles/staff.css", "dist/assets/staff.css");
for (const lang of ["en", "es"]) {
  const copy = JSON.parse(read(`src/content/${lang}.json`));
  const rc = JSON.parse(read(`src/content/revenue-${lang}.json`));
  const dir = "dist" + routes.revenueCloud[lang];
  mkdirSync(dir, { recursive: true });
  writeFileSync(dir + "index.html", revenuePage(copy, rc, lang));
  const nue = JSON.parse(read(`src/content/nue-${lang}.json`));
  const nueDir = "dist" + routes.nue[lang];
  mkdirSync(nueDir, { recursive: true });
  writeFileSync(nueDir + "index.html", nuePage(copy, nue, lang));
  const cpq = JSON.parse(read(`src/content/cpq-${lang}.json`));
  const cpqDir = "dist" + routes.salesforceCpq[lang];
  mkdirSync(cpqDir, { recursive: true });
  writeFileSync(cpqDir + "index.html", cpqPage(copy, cpq, lang));
  const migration = JSON.parse(read(`src/content/migration-${lang}.json`));
  const migrationDir = "dist" + routes.cpqMigration[lang];
  mkdirSync(migrationDir, { recursive: true });
  writeFileSync(migrationDir + "index.html", migrationPage(copy, migration, lang));
  const qtc = JSON.parse(read(`src/content/quote-to-cash-${lang}.json`));
  const qtcDir = "dist" + routes.quoteToCash[lang];
  mkdirSync(qtcDir, { recursive: true });
  writeFileSync(qtcDir + "index.html", quoteToCashPage(copy, qtc, lang));
  const services = JSON.parse(read(`src/content/services-${lang}.json`));
  const servicesDir = "dist" + routes.services[lang];
  mkdirSync(servicesDir, { recursive: true });
  writeFileSync(servicesDir + "index.html", servicesPage(copy, services, lang));
  const staff = JSON.parse(read(`src/content/staff-${lang}.json`));
  const staffDir = "dist" + routes.staffAugmentation[lang];
  mkdirSync(staffDir, { recursive: true });
  writeFileSync(staffDir + "index.html", servicesPage(copy, services, lang, {staff}));
  const managed = JSON.parse(read(`src/content/managed-${lang}.json`));
  const managedDir = "dist" + routes.managedServices[lang];
  mkdirSync(managedDir, { recursive: true });
  writeFileSync(managedDir + "index.html", servicesPage(copy, services, lang, {managed}));
  const jobs = JSON.parse(read(`src/content/careers-${lang}.json`));
  for (const slug of ["", ...roles.map((role) => role.slug)]) {
    const path = "dist" + routes.careers[lang] + (slug ? slug + "/" : "");
    mkdirSync(path, { recursive: true });
    writeFileSync(path + "index.html", careersPage(copy, jobs, lang, slug));
  }
  const page = home(copy, lang);
  mkdirSync("dist/" + lang, { recursive: true });
  writeFileSync("dist/" + lang + "/index.html", page);
  if (lang === "en") writeFileSync("dist/index.html", page);
}
