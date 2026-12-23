import { hero } from "../components/hero.js";
import { header, footer } from "../components/navigation.js";
import { partners } from "../components/partners.js";
import { solutions, processSection, examples } from "../components/solutions.js";
import { services, experience } from "../components/services.js";
import { careers } from "../components/about.js";
import { resources, faq } from "../components/resources.js";
import { contact, dialog } from "../components/contact.js";
import { SITE_URL, external } from "../config/routes.js";

const attr = (value) =>
  String(value).replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");

// Structured data only describes content that is visible on the page.
function structuredData(copy, lang) {
  const url = `${SITE_URL}/${lang}/`;
  const data = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: "FirstChair Services",
        url: `${SITE_URL}/`,
        logo: `${SITE_URL}/images/firstchair.png`,
        email: "info@firstchairservices.com",
        description: copy.footer.description,
        sameAs: [external.linkedin, external.appExchange],
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: `${SITE_URL}/`,
        name: "FirstChair Services",
        inLanguage: ["en-US", "es-419"],
        publisher: { "@id": `${SITE_URL}/#organization` },
      },
      {
        "@type": "FAQPage",
        "@id": `${url}#questions`,
        url,
        inLanguage: copy.meta.locale,
        mainEntity: copy.faq.items.map(({ question, answer }) => ({
          "@type": "Question",
          name: question,
          acceptedAnswer: { "@type": "Answer", text: answer },
        })),
      },
    ],
  };
  return JSON.stringify(data).replaceAll("<", "\\u003c");
}

export function home(copy, lang) {
  const url = `${SITE_URL}/${lang}/`;
  return `<!doctype html>
<html lang="${lang}">
<head>
 <meta charset="utf-8">
 <meta name="viewport" content="width=device-width,initial-scale=1">
 <meta name="color-scheme" content="only light">
 <meta name="robots" content="noindex,nofollow">
 <title>${copy.meta.title}</title>
 <meta name="description" content="${attr(copy.meta.description)}">
 <link rel="canonical" href="${url}">
 <link rel="alternate" hreflang="en" href="${SITE_URL}/en/">
 <link rel="alternate" hreflang="es" href="${SITE_URL}/es/">
 <link rel="alternate" hreflang="x-default" href="${SITE_URL}/en/">
 <meta property="og:type" content="website">
 <meta property="og:site_name" content="FirstChair Services">
 <meta property="og:title" content="${attr(copy.meta.title)}">
 <meta property="og:description" content="${attr(copy.meta.description)}">
 <meta property="og:url" content="${url}">
 <meta property="og:locale" content="${copy.meta.ogLocale}">
 <link rel="preload" href="/fonts/montserrat-800.woff2" as="font" type="font/woff2" crossorigin>
 <link rel="stylesheet" href="/assets/site.css">
 <script type="module" src="/assets/main.js"></script>
 <script type="application/ld+json">${structuredData(copy, lang)}</script>
</head>
<body>
 <div id="root">
  <a class="skip" href="#main">${copy.skip}</a>
  ${header(copy, lang)}
  ${hero(copy, lang)}
  ${partners(copy.partners, lang)}
  <main id="main" tabindex="-1">
   ${solutions(copy, lang)}
   ${processSection(copy, lang)}
   ${services(copy.services, lang)}
   ${experience(copy.experience, lang)}
   ${careers(copy, lang)}
   ${resources(copy.resources)}
   ${faq(copy.faq)}
   ${contact(copy)}
  </main>
  ${footer(copy, lang)}
  ${dialog(copy, examples(copy))}
 </div>
</body>
</html>`;
}
