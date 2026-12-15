import { sculpt, wave } from "./illustrations.js";
import { arrow } from "./icons.js";

export function services(copy) {
  const cards = copy.items
    .map(
      (item, i) => `
  <button class="svc" data-service="${i + 1}">
   ${sculpt(i)}<h3>${item.name}</h3><p>${item.summary}</p>
   <span class="link">${copy.details}${arrow}</span>
   <template>${item.detail}</template>
  </button>`,
    )
    .join("");
  return `<section id="services" class="skyPanel"><div class="wrap pad">
  <div class="split">
   <div><div class="tag">${copy.eyebrow}</div><h2>${copy.title}</h2></div>
   <p>${copy.description}</p>
  </div>
  <div class="serviceList">${cards}</div>
 </div></section>`;
}
export function story(copy) {
  return `<section class="story" id="stories"><div class="wrap caseGrid">
   <div class="num">${wave(2)}<div>30<span>${copy.unit}</span></div></div>
   <div class="caseText"><div class="tag">${copy.eyebrow}</div>
    <h2>${copy.title}</h2><p>${copy.description}</p>
    <a href="#contact" class="link" data-product="1" data-service="0">${copy.action}${arrow}</a>
   </div>
 </div></section>`;
}
