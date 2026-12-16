import { art } from "./illustrations.js";
import { arrow } from "./icons.js";

// Presentation for one resource. `item` is plain content (see docs/sanity-resources.md),
// so the same card can render entries loaded from a CMS later.
export function resourceCard(item, index, { label, action }) {
  return `
  <button class="guide" id="${item.slug}" data-product="0">
   <div class="art">${art(index)}</div>
   <small>${item.category ?? label}</small><h3>${item.title}</h3>
   <span class="link">${action}${arrow}</span>
   <template>${item.body}</template>
  </button>`;
}
export function resources(copy) {
  const guides = copy.items
    .map((item, index) => resourceCard(item, index, copy))
    .join("");
  return `<section class="tint" id="resources"><div class="wrap pad">
  <div class="tag">${copy.eyebrow}</div><h2>${copy.title}</h2>
  <div class="guides">${guides}</div>
 </div></section>`;
}
export function faq(copy) {
  const questions = copy.items
    .map(
      ({ question, answer }) => `
  <details><summary>${question}</summary><p>${answer}</p></details>`,
    )
    .join("");
  return `<section id="questions" class="skyPanel"><div class="wrap pair pad models faq">
  <div><div class="tag">${copy.eyebrow}</div><h2>${copy.title}</h2></div>
  <div>${questions}</div>
 </div></section>`;
}
