import { header, footer } from "../components/navigation.js";
import {
  opening,
  board,
  hiringProcess,
  application,
  faq,
} from "../components/careers.js";
import { roles } from "../content/positions.js";
import { SITE_URL, routes } from "../config/routes.js";

const escape = (s) =>
  s.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");

export function careersPage(c, j, lang, slug) {
  const suffix = slug ? slug + "/" : "";
  const url = (key) => SITE_URL + routes.careers[key] + suffix;
  const canonical = url(lang);
  const role = roles.find((r) => r.slug === slug);
  const title = escape((role ? role.title + " | " : "") + j.title);
  const description = escape(
    role ? j.sample + " " + role[lang].mission : j.intro,
  );
  const trail = [
    [j.home, SITE_URL + "/" + lang + "/"],
    [j.nav, SITE_URL + routes.careers[lang]],
  ];
  if (role) trail.push([role.title, canonical]);
  const schema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map(([name, item], i) => ({
      "@type": "ListItem",
      position: i + 1,
      name,
      item,
    })),
  };
  return `<!doctype html>
<html lang="${lang}"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow">
<title>${title}</title>
<meta name="description" content="${description}">
<link rel="canonical" href="${canonical}">
<link rel="alternate" hreflang="en" href="${url("en")}">
<link rel="alternate" hreflang="es" href="${url("es")}">
<link rel="alternate" hreflang="x-default" href="${url("en")}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="FirstChair Services">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:url" content="${canonical}">
<meta property="og:locale" content="${c.meta.ogLocale}">
<link rel="preload" href="/fonts/montserrat-800.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/site.css">
<link rel="stylesheet" href="/assets/careers.css">
<script type="application/ld+json">${JSON.stringify(schema).replaceAll("<", "\\u003c")}</script>
<script type="module" src="/assets/careers.js"></script>
</head><body>
<div id="root"><a class="skip" href="#main">${c.skip}</a>
${header(c, lang, "careers", suffix)}
<main class="jr" id="main" tabindex="-1">
${opening(j, lang)}
${board(j, lang, slug)}
${hiringProcess(j)}
${application(j, lang)}
${faq(j)}
</main>
${footer(c, lang, "careers")}
</div></body></html>`;
}
