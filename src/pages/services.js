import { managedContent, managedCopy } from "../components/managed.js";
import { staffContent, staffCopy } from "../components/staff.js";
import { header, footer } from "../components/navigation.js";
import {
  opening,
  models,
  finder,
  comparison,
  teamBuilder,
  nearshore,
  experience,
  evidence,
  questions,
  contact,
  modelNames,
} from "../components/services-page.js";
import { ANCHORS, MODELS } from "../client/services-model.js";
import { SITE_URL, routes, external } from "../config/routes.js";

const escape = (s) =>
  s.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");
const json = (data) => JSON.stringify(data).replaceAll("<", "\\u003c");

export function servicesPage(c, services, lang, { staff, managed } = {}) {
  const detail = staff || managed;
  const page = managed
    ? "managedServices"
    : staff
      ? "staffAugmentation"
      : "services";
  const s = managed
    ? managedCopy(services, managed)
    : staff
      ? staffCopy(services, staff)
      : services;
  const url = (key) => SITE_URL + routes[page][key];
  const canonical = url(lang),
    title = escape(s.meta.title),
    description = escape(s.meta.description);
  const org = SITE_URL + "/#organization";
  const website = SITE_URL + "/#website";
  const names = modelNames(c);
  // Structured data mirrors what the page shows: one consulting service with
  // four engagement models. No prices, ratings or availability.
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": org,
        name: "FirstChair Services",
        url: SITE_URL + "/",
        logo: SITE_URL + "/images/firstchair.png",
        sameAs: [external.appExchange, external.linkedin],
      },
      {
        "@type": "WebSite",
        "@id": website,
        url: SITE_URL + "/",
        name: "FirstChair Services",
        publisher: { "@id": org },
      },
      {
        "@type": "WebPage",
        "@id": canonical + "#webpage",
        url: canonical,
        name: s.meta.title,
        description: s.meta.description,
        inLanguage: c.meta.locale,
        isPartOf: { "@id": website },
        breadcrumb: { "@id": canonical + "#breadcrumb" },
        mainEntity: { "@id": canonical + "#service" },
        dateModified: "2026-12-28",
      },
      {
        "@type": "Service",
        "@id": canonical + "#service",
        name: s.hero.title,
        serviceType: s.meta.serviceType,
        provider: { "@id": org },
        url: canonical,
        description: s.meta.description,
        inLanguage: c.meta.locale,
        hasOfferCatalog: detail
          ? undefined
          : {
              "@type": "OfferCatalog",
              name: s.models.title,
              itemListElement: MODELS.map((m) => ({
                "@type": "Service",
                name: names[m],
                description: s.models.items[m].summary,
                url: canonical + "#" + ANCHORS[m],
                provider: { "@id": org },
              })),
            },
      },
      {
        "@type": "BreadcrumbList",
        "@id": canonical + "#breadcrumb",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: s.hero.home,
            item: SITE_URL + "/" + lang + "/",
          },
          {
            "@type": "ListItem",
            position: 2,
            name: services.hero.crumb,
            item: SITE_URL + routes.services[lang],
          },
          ...(detail
            ? [
                {
                  "@type": "ListItem",
                  position: 3,
                  name: s.hero.crumb,
                  item: canonical,
                },
              ]
            : []),
        ],
      },
    ],
  };
  // Only the strings the browser needs to build results and summaries.
  const copy = managed
    ? {
        locale: c.meta.locale,
        lead: s.lead,
        managed: {
          assessment: s.assessment,
          plan: s.plan,
          workflow: { reset: s.workflow.reset, next: s.workflow.next },
        },
      }
    : staff
      ? {
          locale: c.meta.locale,
          names,
          team: s.team,
          lead: s.lead,
          staff: { find: s.find, explore: s.explore },
        }
      : {
          detailUrls: {
            staffAugmentation: routes.staffAugmentation[lang],
            managedServices: routes.managedServices[lang],
          },
          locale: c.meta.locale,
          names,
          ideal: Object.fromEntries(
            MODELS.map((m) => [m, s.models.items[m].ideal]),
          ),
          labels: s.models.labels,
          finder: s.finder,
          compare: {
            min: s.compare.min,
            fromFinder: s.compare.fromFinder,
            count: s.compare.count,
          },
          team: s.team,
          lead: s.lead,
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
<link rel="stylesheet" href="/assets/revenue.css">
<link rel="stylesheet" href="/assets/nue.css">
<link rel="stylesheet" href="/assets/services.css">
${managed ? '<link rel="stylesheet" href="/assets/managed.css">' : ""}
${staff ? '<link rel="stylesheet" href="/assets/staff.css">' : ""}
<script type="application/ld+json">${json(schema)}</script>
<script type="module" src="/assets/services.js"></script>
</head><body>
<div id="root"><a class="skip" href="#main">${c.skip}</a>
${header(c, lang, page)}
<main class="rc nu sv${managed ? " ms" : staff ? " sa" : ""}" id="main" tabindex="-1">
${
  managed
    ? managedContent(c, s, lang)
    : staff
      ? staffContent(c, s, lang, names)
      : `${opening(c, s, lang, names)}
${models(c, s, names, lang)}
${finder(s, names, lang)}
${comparison(s, names)}
${teamBuilder(s, names)}
${nearshore(s)}
${experience(c, s, lang)}`
}
${evidence(c, s, lang)}
${questions(s)}
${contact(s, names)}
</main>
${footer(c, lang, page)}
<script type="application/json" id="sv-copy">${json(copy)}</script>
</div></body></html>`;
}
