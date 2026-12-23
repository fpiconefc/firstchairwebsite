import { processLink } from "../components/process-link.js";
import { header, footer } from "../components/navigation.js";
import {
  opening,
  status,
  challenges,
  simulator,
  capabilities,
  healthCheck,
  contractLifecycle,
  integrations,
  comparison,
  services,
  questions,
  inquiry,
} from "../components/cpq.js";
import { SITE_URL, routes, external } from "../config/routes.js";

const escape = (s) =>
  s.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");
const json = (data) => JSON.stringify(data).replaceAll("<", "\\u003c");

export function cpqPage(c, q, lang) {
  const url = (key) => SITE_URL + routes.salesforceCpq[key];
  const canonical = url(lang),
    title = escape(q.meta.title),
    description = escape(q.meta.description);
  const org = SITE_URL + "/#organization";
  const website = SITE_URL + "/#website";
  // Structured data mirrors what the page shows. FirstChair provides a
  // consulting service; Salesforce CPQ itself is a Salesforce product.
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
        name: q.meta.title,
        description: q.meta.description,
        inLanguage: c.meta.locale,
        isPartOf: { "@id": website },
        breadcrumb: { "@id": canonical + "#breadcrumb" },
        mainEntity: { "@id": canonical + "#service" },
        dateModified: "2026-12-17",
      },
      {
        "@type": "Service",
        "@id": canonical + "#service",
        name: q.meta.service,
        serviceType: q.meta.serviceType,
        provider: { "@id": org },
        url: canonical,
        description: q.meta.description,
        inLanguage: c.meta.locale,
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: q.services.title,
          itemListElement: q.services.items.map((item) => ({
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: item.title,
              description: item.text,
            },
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
            name: q.hero.home,
            item: SITE_URL + "/" + lang + "/",
          },
          {
            "@type": "ListItem",
            position: 2,
            name: q.hero.crumb,
            item: canonical,
          },
        ],
      },
      {
        "@type": "FAQPage",
        "@id": canonical + "#questions",
        inLanguage: c.meta.locale,
        mainEntity: q.faq.items.map(([name, text]) => ({
          "@type": "Question",
          name,
          acceptedAnswer: { "@type": "Answer", text },
        })),
      },
    ],
  };
  // Copy the browser needs to re-render results, never personal data.
  const copy = {
    simulator: q.simulator,
    health: q.health,
    hero: q.hero.visual,
    lead: { services: q.lead.services },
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
<link rel="stylesheet" href="/assets/cpq.css">
<script type="application/ld+json">${json(schema)}</script>
<script type="module" src="/assets/cpq.js"></script>
</head><body>
<div id="root"><a class="skip" href="#main">${c.skip}</a>
${header(c, lang, "salesforceCpq")}
<main class="rc nu cq" id="main" tabindex="-1">
${opening(c, q, lang)}
${status(q)}
${challenges(q)}
${simulator(q, lang)}
${capabilities(q)}
${healthCheck(q)}
${contractLifecycle(q, lang)}
${integrations(q)}
${comparison(c, q, lang)}
${services(q, lang)}
${processLink(c, lang, "cpq")}
${questions(q)}
${inquiry(q)}
</main>
${footer(c, lang, "salesforceCpq")}
<script type="application/json" id="cq-copy">${json(copy)}</script>
</div></body></html>`;
}
