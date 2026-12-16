import { icon, arrow } from "./icons.js";
import { wave } from "./illustrations.js";
import { scenarios, calculate, money, order } from "../client/pricing.js";
import { href, routes, solutionRoutes } from "../config/routes.js";
import { cloudIds } from "../config/navigation.js";
// Contact form preselection: product index, then service index.
const contactChoice = (index) =>
  `data-product="${Math.min(index + 1, 3)}" data-service="${index === 3 ? 5 : 1}"`;
function panel(copy, item, index, cta, lang) {
  const id = routes[solutionRoutes[index]].fallback.slice(1);
  const { ranges, defaults } = scenarios[index];
  const { lines, note } = calculate(index, defaults, item.notes);
  const sliders = ranges
    .map(
      ([min, max, step, unit = ""], j) => `
  <label class="adjust"><span>${item.inputs[j]}</span>
   <input type="range" min="${min}" max="${max}" step="${step}" value="${defaults[j]}">
   <output data-unit="${unit}">${defaults[j].toLocaleString("en-US")}${unit}</output>
  </label>`,
    )
    .join("");
  const options = item.options
    .map(
      (label, j) =>
        `<option${j === defaults[2] ? " selected" : ""}>${label}</option>`,
    )
    .join("");
  const results = lines
    .map(
      (value, i) =>
        `<div><span>${item.outputs[i]}</span><b>${typeof value === "number" ? money(value) : value}</b></div>`,
    )
    .join("");
  return `<div class="feature pair" id="${id}"${index ? " hidden" : ""}>
   <div class="featText">
    <h3>${item.title}</h3><p>${item.description}</p>
    <div class="basis"><small>${copy.rules}</small><p>${item.rules}</p></div>
    <div class="ctaPair">
     <a class="primary" href="${href(solutionRoutes[index], lang)}" data-explore="${index}">${item.explore}${arrow}</a>
     <a class="pill" href="#contact" ${contactChoice(index)}>${cta}</a>
    </div>
    <template class="overview">${item.overview}</template>
   </div>
   <div class="example">${wave(1)}
    <div class="sheet">
     <div class="demohead"><small>${copy.example} · USD</small><button>${copy.reset}</button></div>
     <h4>${item.question}</h4>${sliders}
     <label class="pick">${item.inputs[2]}<select>${options}</select></label>
     <div class="calc" aria-live="polite"><script type="application/json">${JSON.stringify(item.notes).replaceAll("<", "\\u003c")}</script>${results}<p>${note}</p></div>
     <div class="hint">${copy.hint}</div>
    </div>
   </div>
 </div>`;
}
export function solutions({ solutions: copy, cta }, lang) {
  return `<section id="solutions" class="skyPanel"><div class="wrap pad platforms">
   <div class="tag">${copy.eyebrow}</div><h2>${copy.title}</h2>
   <div class="tabs">${copy.items.map((item, i) => `<button class="${i ? "" : "on"}" aria-pressed="${!i}">${item.tab}</button>`).join("")}</div>
   ${copy.items.map((item, index) => panel(copy, item, index, cta, lang)).join("")}
   <div class="minor"><small>${copy.more}</small>
    ${copy.clouds.map((c, i) => `<button id="${cloudIds[i]}" data-product="${i + 4}">${icon(16 + i)}${c.name}${arrow}<template>${c.description}</template></button>`).join("")}
   </div>
 </div></section>`;
}
export function processSection({ process, previous, next }) {
  const current = 2;
  const { total } = order(scenarios[0].defaults);
  const rail = process.steps
    .map(
      (
        step,
        i,
      ) => `<button class="${i === current ? "on" : ""}" aria-pressed="${i === current}">
   <i>${icon(i)}</i>${step.name}<template><h3>${step.question}</h3><p>${step.answer}</p><strong>${step.receipt}</strong></template>
 </button>`,
    )
    .join("");
  const step = process.steps[current];
  return `<section class="tint process" id="process"><div class="wrap pad">
  <div class="tag">Quote-to-Cash</div><h2>${process.title}</h2>
  <div class="rail">${rail}</div>
  <div class="info" aria-live="polite">
   <div><small>03 / 08 &nbsp; · &nbsp; ${step.name}</small><h3>${step.question}</h3><p>${step.answer}</p></div>
   <div class="receipt"><small>${process.example} · USD</small>
    <strong>${step.receipt.replace("{total}", money(total))}</strong>
    <div class="stepControls"><button aria-label="${previous}">${icon(15)}</button><button aria-label="${next}">${arrow}</button></div>
   </div>
  </div>
 </div></section>`;
}
