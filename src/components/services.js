import { sculpt, wave } from "./illustrations.js";
import { arrow } from "./icons.js";
import { href } from "../config/routes.js";
import { serviceIds } from "../config/navigation.js";

export function services(copy, lang) {
  const pages = [null, null, "staffAugmentation", "managedServices"];
  const cards = copy.items
    .map(
      (item, i) => `
  <${pages[i] ? `a href="${href(pages[i], lang)}"` : "button"} class="svc" id="${serviceIds[i]}" data-service="${i + 1}">
   ${sculpt(i)}<h3>${item.name}</h3><p>${item.summary}</p>
   <span class="link">${copy.details}${arrow}</span>
   <template>${item.detail}</template>
  </${pages[i] ? "a" : "button"}>`,
    )
    .join("");
  return `<section id="services" class="skyPanel"><div class="wrap pad">
  <div class="split">
   <div><div class="tag">${copy.eyebrow}</div><h2>${copy.title}</h2></div>
   <p>${copy.description}</p>
  </div>
  <div class="serviceList">${cards}</div>
  <a class="svc-index" href="${href("services", lang)}">${copy.all} ${arrow}</a>
 </div></section>`;
}
// Revenue Cloud experience. The figure describes FirstChair's experience, not a single client.
export function experience(copy, lang) {
  return `<section class="story" id="experience"><div class="wrap caseGrid">
   <div class="num">${wave(2)}<div>${copy.value}<span>${copy.unit}</span></div></div>
   <div class="caseText"><div class="tag">${copy.eyebrow}</div>
    <h2>${copy.title}</h2><p>${copy.description}</p>
    <a class="link" href="${href("revenueCloud", lang)}" data-explore="0">${copy.action}${arrow}</a>
   </div>
 </div></section>`;
}
