import { icon, arrow } from "./icons.js";
import {
  headerLinks,
  footerColumns,
  legalLinks,
  serviceTools,
} from "../config/navigation.js";
import { external, href, linkAttrs, routes } from "../config/routes.js";

const brand = (home) =>
  `<a href="${home || "#home"}" class="brand"><img alt="" src="/images/firstchair.png" width="240" height="160">FirstChair</a>`;
const mail = "M3 5h18v14H3zM3 6l9 7 9-7";
const linkedin =
  "M4 4h16v16H4zM8 10.5V16M8 7.5v.01M11.5 16v-5.5M11.5 13a2.5 2.5 0 0 1 5 0V16";
const svg = (d, size = 20) =>
  `<svg width="${size}" height="${size}" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;

const chevron = svg("M6 9l6 6 6-6", 16);
// One disclosure group: a button that controls its own panel. The header
// client (src/client/header.js) keeps only one panel open at a time.
const group = (key, label, panel) => `<div class="nav-group" data-menu="${key}">
    <button type="button" class="nav-toggle" aria-expanded="false" aria-controls="${key}-menu" id="${key}-toggle">${label}${chevron}</button>
    <div id="${key}-menu" class="nav-panel" hidden>${panel}</div>
  </div>`;
const entry = (target, data, symbol, title, hint) =>
  `<a href="${target}"${data}><span class="nav-symbol">${symbol}</span>
      <span><strong>${title}</strong><span>${hint}</span></span>${arrow}</a>`;

function solutionMenu(copy, lang, home) {
  const s = copy.solutions;
  const [overview, ...items] = footerColumns.find(({ key }) => key === "solutions").links;
  const symbols = [
    '<img src="/images/partners/salesforce.svg" alt="">',
    '<img src="/images/partners/nue.svg" alt="">',
    icon(0),
    icon(7),
    icon(16),
    icon(17),
    icon(18),
  ];
  const entries = items.map((link, i) => {
    const { target, data } = destination(link, lang, home);
    return entry(target, data, symbols[i], copy.footer.links[link.key], s.hints[i]);
  });
  return group(
    "solution",
    copy.navigation.solutions,
    `
      <div class="sol-columns">
        <div><a class="qtc-menu" href="${href(overview.route, lang)}">${s.overviewLink} ${arrow}</a>${entries.slice(0, 4).join("")}</div>
        <div><small>${s.more}</small>${entries.slice(4).join("")}
          <a class="nav-all" href="${home}#solutions">${s.all} ${arrow}</a>
        </div>
      </div>
      <div class="sol-nav-help">${s.help}<a href="${home}#contact">${copy.cta} ${arrow}</a></div>`,
  );
}

// Services: the index first, then the four models and the page's tools.
function servicesMenu(copy, lang) {
  const m = copy.servicesMenu;
  const index = href("services", lang);
  const [, ...models] = footerColumns.find(({ key }) => key === "services").links;
  const modelIcons = [icon(0), icon(2), icon(19), icon(20)];
  const toolIcons = [icon(21), icon(17), icon(11)];
  const entries = models.map((link, i) =>
    entry(destination(link, lang, "").target, "", modelIcons[i], copy.footer.links[link.key], m.hints[i]),
  );
  const tools = serviceTools.map(
    (tool, i) =>
      `<a href="${index}${tool.hash}"><span class="nav-symbol">${toolIcons[i]}</span><span><strong>${m[tool.key]}</strong></span>${arrow}</a>`,
  );
  return group(
    "services",
    copy.navigation.services,
    `
      <div class="sol-columns">
        <div><a class="nav-index" href="${index}">${m.all} ${arrow}</a>${entries.join("")}</div>
        <div><small>${m.tools}</small>${tools.join("")}</div>
      </div>
      <div class="sol-nav-help">${m.help}<a href="${index}#contact">${copy.cta} ${arrow}</a></div>`,
  );
}

export function header(copy, lang, page, suffix = "") {
  const home = page ? `/${lang}/` : "";
  const spanish = lang === "es";
  const next = spanish ? "en" : "es";
  const visible = spanish ? "EN / <b>ES</b>" : "<b>EN</b> / ES";
  const links = headerLinks
    .map(({ key, href: target }) =>
      key === "solutions"
        ? solutionMenu(copy, lang, home)
        : key === "services"
          ? servicesMenu(copy, lang)
          : `<a href="${home}${target}">${copy.navigation[key]}</a>`,
    )
    .join("");
  return `<header class="site">
  <div class="wrap bar">
   ${brand(home)}
   <nav id="navigation" aria-label="${copy.mainNav}">${links}<a class="pill outline navCta" href="${page === "careers" ? home : ""}#contact">${copy.cta}</a></nav>
   <div class="tools">
    <a href="${page ? href(page, next) + suffix : `/${next}/`}" hreflang="${next}" lang="${next}" class="langs" aria-label="EN / ES — ${copy.language}">${visible}</a>
    <a class="pill outline headCta" href="${page === "careers" ? home : ""}#contact">${copy.cta}</a>
    <button class="menu" aria-label="${copy.menu}" aria-expanded="false" aria-controls="navigation">${icon(14)}</button>
   </div>
  </div>
 </header>`;
}

function destination(link, lang, home, page) {
  let target = link.route ? href(link.route, lang) : link.href;
  if (!target) return {};
  // A section on a published page; an unpublished route keeps its fallback.
  if (link.hash && link.route && routes[link.route].published)
    target += link.hash;
  if (
    home &&
    target.startsWith("#") &&
    target !== "#questions" &&
    (target !== "#contact" || page === "careers")
  ) {
    target = home + target;
  }
  const data =
    link.explore !== undefined
      ? ` data-explore="${link.explore}"`
      : link.opens
        ? " data-opens"
        : "";
  return { target, data };
}
function footerLink(link, labels, lang, home, page) {
  const { target, data } = destination(link, lang, home, page);
  if (!target) return "";
  return `<li><a ${linkAttrs(target)}${data}>${labels[link.key]}</a></li>`;
}

export function footer(copy, lang, page) {
  const home = page ? `/${lang}/` : "";
  const f = copy.footer;
  const columns = footerColumns
    .map(
      (column) => `
   <div class="footCol">
    <h2 id="foot-${column.key}">${f.columns[column.key]}</h2>
    <ul aria-labelledby="foot-${column.key}">${column.links.map((link) => footerLink(link, f.links, lang, home, page)).join("")}</ul>
   </div>`,
    )
    .join("");
  const legal = legalLinks
    .map((key) => [key, href(key, lang)])
    .filter(([, target]) => target)
    .map(([key, target]) => `<a ${linkAttrs(target)}>${f.legal[key]}</a>`);
  return `<footer class="siteFooter"><div class="wrap">
  <div class="footGrid">
   <div class="footBrand">
    ${brand(home)}
    <p>${f.description}</p>
    <a class="footMail" href="mailto:info@firstchairservices.com">${svg(mail)}info@firstchairservices.com</a>
    <a class="footPartner" ${linkAttrs(external.appExchange)}>${f.appExchange}</a>
    <div class="social">
     <a ${linkAttrs(external.linkedin)} aria-label="${f.linkedin}">${svg(linkedin, 22)}</a>
    </div>
   </div>
   <nav class="footNav" aria-label="${f.nav}">${columns}
   </nav>
  </div>
  <div class="footBottom">
   <span>© <span data-year>${new Date().getFullYear()}</span> FirstChair Services</span>
   <div class="footLegal">${[...legal, `<a href="#home">${f.top}</a>`].join('<span aria-hidden="true">·</span>')}</div>
  </div>
 </div></footer>`;
}
