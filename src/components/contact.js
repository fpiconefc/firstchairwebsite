import { wave } from "./illustrations.js";
import { arrow } from "./icons.js";
function options(labels) {
  return labels.map((label) => `<option>${label}</option>`).join("");
}
export function contact({ contact: c, solutions, services }) {
  const products = [
    c.evaluating,
    ...solutions.items.slice(0, 3).map((s) => s.tab),
    ...solutions.clouds.map((s) => s.name),
    ...c.platforms,
    c.other,
  ];
  const offers = [c.choose, ...services.items.map((s) => s.name), c.migration];
  return `<section class="contact" id="contact"><div class="wrap pad pair">
  <div class="text"><div class="tag">${c.eyebrow}</div><h2>${c.title}</h2><p>${c.description}</p>
   <a href="mailto:info@firstchairservices.com">info@firstchairservices.com</a>
   <div class="finish">${wave(0)}</div>
  </div>
  <div class="form" role="group" aria-label="Demo">
   <label>${c.name}<input autocomplete="name"></label>
   <label>${c.email}<input type="email" autocomplete="email"></label>
   <label>${c.company}<input autocomplete="organization"></label>
   <label>${c.platform}<select id="product">${options(products)}</select></label>
   <label>${c.service}<select id="service">${options(offers)}</select></label>
   <label>${c.details}<textarea rows="2"></textarea></label>
   <button type="button" class="pill" data-preview="${c.preview}">${c.review}${arrow}</button>
   <p>${c.disclaimer}</p>
  </div>
 </div></section>`;
}
export function dialog({ close, cta }, examples = "") {
  return `<dialog aria-labelledby="dialog-title"><button class="circle" aria-label="${close}">×</button>
  <article><h2 id="dialog-title"></h2><p></p>${examples}<a class="link" href="#contact">${cta}${arrow}</a></article>
 </dialog>`;
}
