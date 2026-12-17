import { href, linkAttrs } from "../config/routes.js";
// Display order: Salesforce sits in the center position.
const logos = [
  {
    cls: "logik",
    name: "Logik.io",
    src: "/images/partners/logik.png",
    url: "https://appexchange.salesforce.com/appxListingDetail?listingId=a0N4V00000DkV9tUAF",
  },
  { cls: "nue", name: "Nue.io", src: "/images/partners/nue.svg", route: "nue" },
  {
    cls: "sforce",
    name: "Salesforce",
    src: "/images/partners/salesforce.svg",
    url: "#solutions",
  },
  { cls: "oai", name: "OpenAI", src: "/images/partners/openai.svg", url: "https://openai.com/" },
  {
    cls: "anth",
    name: "Anthropic",
    src: "/images/partners/anthropic.svg",
    url: "https://www.anthropic.com/",
  },
];

export function partners(title, lang) {
  const items = logos
    .map(
      ({ cls, name, src, url, route }) => `
<a class="${cls}" ${linkAttrs(route ? href(route, lang) : url)}>
<img alt="${name}" src="${src}">
</a>`,
    )
    .join("");
  return `<section id="partners">
<div class="wrap">
<h2>${title}</h2>
<div class="brandbar">${items}
</div>
</div>
</section>`;
}
