import { icon } from "./icons.js";
const brand =
  '<a href="#home" class="brand"><img alt="" src="/images/firstchair.png">FirstChair</a>';
function links({ navigation }) {
  return Object.entries(navigation)
    .map(([id, label]) => `<a href="#${id}">${label}</a>`)
    .join("");
}
export function header(copy, lang) {
  const spanish = lang === "es";
  const next = spanish ? "en" : "es";
  const languageLink = (cls) =>
    `<a href="/${next}/" hreflang="${next}" class="${cls}" aria-label="${copy.language}">${spanish ? "EN / <b>ES</b>" : "<b>EN</b> / ES"}</a>`;
  return `<header class="wrap">
   ${brand}
   <nav id="navigation">${links(copy)}${languageLink("langs")}<a class="pill outline" href="#contact">${copy.cta}</a></nav>
   ${languageLink("mobileLang")}
   <button class="menu" aria-label="${copy.menu}" aria-expanded="false" aria-controls="navigation">${icon(14)}</button>
 </header>`;
}
export function footer(copy) {
  return `<footer><div class="wrap">
   <div class="row">${brand}${links(copy)}<a href="#partners">Partners</a><a href="#contact">${copy.footer.contact}</a></div>
   <div class="row"><span>© 2026 FirstChair Services</span>
    <a href="https://appexchange.salesforce.com/appxListingDetail?listingId=a0NHu00000slvEIMAY" target="_blank" rel="noopener">Salesforce Consulting Partner</a>
    <a href="#home">${copy.footer.top}</a>
   </div>
 </div></footer>`;
}
