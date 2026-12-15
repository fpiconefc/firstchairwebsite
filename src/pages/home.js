import { hero } from "../components/hero.js";
import { partners } from "../components/partners.js";
import { solutions, processSection } from "../components/solutions.js";
import { services, story } from "../components/services.js";
import { about } from "../components/about.js";
import { resources, faq } from "../components/resources.js";
import { contact, dialog } from "../components/contact.js";
import { footer } from "../components/navigation.js";

export function home(copy, lang) {
  return `<!doctype html>
<html lang="${lang}">
<head>
 <meta charset="utf-8">
 <meta name="viewport" content="width=device-width,initial-scale=1">
 <meta name="color-scheme" content="only light">
 <meta name="robots" content="noindex,nofollow">
 <title>${copy.meta.title}</title>
 <meta name="description" content="${copy.meta.description}">
 <link rel="alternate" hreflang="en" href="/en/">
 <link rel="alternate" hreflang="es" href="/es/">
 <link rel="alternate" hreflang="x-default" href="/en/">
 <link rel="stylesheet" href="/assets/site.css">
 <script type="module" src="/assets/main.js"></script>
</head>
<body>
 <div id="root">
  <a class="skip" href="#solutions">${copy.skip}</a>
  ${hero(copy, lang)}
  ${partners(copy.partners)}
  <main>
   ${solutions(copy.solutions)}
   ${processSection(copy)}
   ${services(copy.services)}
   ${story(copy.story)}
   ${about(copy)}
   ${resources(copy.resources)}
   ${faq(copy.faq)}
   ${contact(copy)}
  </main>
  ${footer(copy)}
  ${dialog(copy)}
 </div>
</body>
</html>`;
}
