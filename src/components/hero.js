import { icon, arrow } from "./icons.js";
import { href } from "../config/routes.js";
export function hero(copy, lang) {
  const { hero, process } = copy;
  const ticks = process.steps
    .map(
      ({ name, status }, i) =>
        `<button aria-label="${name}" data-status="${status}"><template>${icon(i)}</template></button>`,
    )
    .join("");
  return `<section class="hero" id="home">
  <div class="wrap intro">
   <div class="copy">
    <div class="tag">${hero.eyebrow}</div>
    <h1>${hero.headline[0]}<br><span class="sky">${hero.headline[1]}</span></h1>
    <p>${hero.description}</p>
    <div class="actions">
     <a class="pill" href="#contact">${copy.cta}${arrow}</a>
     <a class="link" href="${href("revenueCloud", lang)}" data-explore="0">${hero.explore}${arrow}</a>
    </div>
   </div>
   <div class="stage" aria-hidden="true"><canvas></canvas><div class="note"></div></div>
   <div class="control" role="group" aria-label="Quote-to-Cash">
    <div class="ticks">${ticks}</div>
    <button class="circle phoneStep" aria-label="${copy.previous}">${icon(15)}</button>
    <span id="count"></span>
    <button class="circle phoneStep" aria-label="${copy.next}">${arrow}</button>
   </div>
  </div>
 </section>`;
}
