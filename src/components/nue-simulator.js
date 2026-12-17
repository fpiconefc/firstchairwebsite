import { arrow } from "./icons.js";
import { MODELS, fields, initialState } from "../client/nue-math.js";
import { results } from "../client/nue-view.js";

const each = (items, render) => items.map(render).join("");
export const nueLogo = (width = 128) =>
  `<img class="nu-logo" src="/images/partners/nue.svg" alt="Nue.io" width="${width}" height="${Math.round((width * 170.47) / 544.67)}">`;

function control(model, key, rule, copy) {
  const id = `nu-${model}-${key}`;
  const label = /^month\d$/.test(key)
    ? copy.month.replace("{n}", key.slice(5))
    : copy[key];
  if (rule.options)
    return `<div class="nu-field"><label for="${id}">${label}</label>
      <select id="${id}" data-field="${key}">${each(
        rule.options,
        (option) =>
          `<option value="${option}"${option === rule.value ? " selected" : ""}>${copy.frequencies[option]}</option>`,
      )}</select></div>`;
  if (rule.boolean)
    return `<div class="nu-field nu-switch"><label for="${id}">${label}</label>
      <span><input id="${id}" type="checkbox" role="switch" data-field="${key}"${rule.value ? " checked" : ""}>
      <b aria-hidden="true" data-on="${copy.on}" data-off="${copy.off}"></b></span></div>`;
  const range = /^month\d$/.test(key)
    ? `<input type="range" min="0" max="30000" step="500" value="${rule.value}" data-range="${key}" aria-label="${label}" tabindex="-1">`
    : "";
  return `<div class="nu-field${range ? " nu-has-range" : ""}"><label for="${id}">${label}</label>
    <input id="${id}" type="text" inputmode="${rule.integer ? "numeric" : "decimal"}" autocomplete="off" spellcheck="false"
      value="${rule.value}" data-field="${key}" data-default="${rule.value}" aria-describedby="${id}-error">${range}
    <p class="nu-error" id="${id}-error" hidden></p></div>`;
}

export function simulator(n, lang) {
  const s = n.simulator;
  const state = initialState();
  const tabs = each(
    MODELS,
    (model, i) =>
      `<button role="tab" id="nu-tab-${model}" aria-controls="nu-panel-${model}" data-tab="${model}"
        aria-selected="${model === "credits"}" tabindex="${model === "credits" ? 0 : -1}"><span>0${i + 1}</span>${s.tabs[i]}</button>`,
  );
  const panels = each(MODELS, (model) => {
    const copy = s[model];
    const view = results(model, state[model], s, lang);
    return `<div class="nu-panel" role="tabpanel" id="nu-panel-${model}" aria-labelledby="nu-tab-${model}" data-model="${model}"${model === "credits" ? "" : " hidden"}>
      <form class="nu-config" novalidate data-config="${model}" aria-label="${s.settings} · ${s.tabs[MODELS.indexOf(model)]}">
        <h3>${s.settings}</h3><p>${copy.intro}</p>
        <div class="nu-fields">${each(Object.entries(fields[model]), ([key, rule]) => control(model, key, rule, copy))}</div>
        <p class="nu-invalid" hidden>${s.invalid}</p>
      </form>
      <div class="nu-results"><h3>${s.results}</h3><div data-results="${model}">${view.html}</div>
        <details class="nu-assume"><summary>${s.assumptions}</summary><p>${copy.assumptions}</p><p>${s.rounding}</p></details>
      </div>
    </div>`;
  });
  return `<section id="simulator" class="nu-sim-section"><div class="wrap rc-block">
    <div class="nu-section-head"><div class="tag">${s.tag}</div><h2>${s.title}</h2><p>${s.description}</p></div>
    <div class="nu-sim">
      <div class="nu-sim-head">
        <span class="nu-logo-box">${nueLogo(104)}</span>
        <div><strong>${s.heading}</strong><small>${s.disclaimer}</small></div>
        <button type="button" class="nu-reset" data-reset>${s.reset}</button>
      </div>
      <div class="nu-tabs" role="tablist" aria-label="${s.label}">${tabs}</div>
      ${panels}
      <p class="nu-sr" aria-live="polite" data-live></p>
      <div class="nu-sim-cta">
        <div><strong>${s.ctaTitle}</strong><p>${s.ctaText}</p></div>
        <a class="pill" href="#contact" data-service="implementation" data-from-simulator>${s.cta} ${arrow}</a>
      </div>
    </div>
  </div></section>`;
}
