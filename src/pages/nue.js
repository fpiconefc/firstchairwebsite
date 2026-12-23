import { processLink } from "../components/process-link.js";
import { header, footer } from "../components/navigation.js";
import {
  opening,
  overview,
  challenges,
  capabilities,
  industries,
  integrations,
  comparison,
  services,
  questions,
  inquiry,
} from "../components/nue.js";
import { simulator } from "../components/nue-simulator.js";
import { SITE_URL, routes, external } from "../config/routes.js";

const escape = (s) =>
  s.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");
const json = (data) => JSON.stringify(data).replaceAll("<", "\\u003c");

export function nuePage(c, n, lang) {
  const url = (key) => SITE_URL + routes.nue[key];
  const canonical = url(lang),
    title = escape(n.meta.title),
    description = escape(n.meta.description);
  const org = SITE_URL + "/#organization";
  // Structured data describes only what the page shows: the provider, the
  // service, the visible breadcrumb and the visible questions and answers.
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
        "@type": "Service",
        "@id": canonical + "#service",
        name: n.meta.service,
        serviceType: "Nue.io implementation",
        provider: { "@id": org },
        url: canonical,
        description: n.meta.description,
        inLanguage: c.meta.locale,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: n.hero.home,
            item: SITE_URL + "/" + lang + "/",
          },
          {
            "@type": "ListItem",
            position: 2,
            name: n.hero.crumb,
            item: canonical,
          },
        ],
      },
      {
        "@type": "FAQPage",
        "@id": canonical + "#questions",
        inLanguage: c.meta.locale,
        mainEntity: n.faq.items.map(([name, text]) => ({
          "@type": "Question",
          name,
          acceptedAnswer: { "@type": "Answer", text },
        })),
      },
    ],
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
<script type="application/ld+json">${json(schema)}</script>
<script type="module" src="/assets/nue.js"></script>
</head><body>
<div id="root"><a class="skip" href="#main">${c.skip}</a>
${header(c, lang, "nue")}
<main class="rc nu" id="main" tabindex="-1">
${opening(c, n, lang)}
${overview(n)}
${challenges(n)}
${simulator(n, lang)}
${capabilities(n)}
${industries(n)}
${integrations(n)}
${comparison(c, n, lang)}
${services(n, lang)}
${processLink(c, lang, "nue")}
${questions(n)}
${inquiry(n)}
</main>
${footer(c, lang, "nue")}
<script type="application/json" id="nu-copy">${json(n.simulator)}</script>
</div></body></html>`;
}
