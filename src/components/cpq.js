import { arrow } from "./icons.js";
import { servicesLink } from "./process-link.js";
import { external, href, linkAttrs } from "../config/routes.js";
import { nueLogo } from "./nue-simulator.js";
import {
  SCENARIOS,
  HEALTH,
  HEALTH_PANEL,
  fields,
  initialState,
  approval,
  lifecycle,
  catalog,
} from "../client/cpq-math.js";
import { results, money, number, percent, fill, mark } from "../client/cpq-view.js";

const each = (items, render) => items.map(render).join("");
const heading = (s, extra = "") =>
  `<div class="nu-section-head${extra}"><div class="tag">${s.tag}</div><h2>${s.title}</h2>${s.description ? `<p>${s.description}</p>` : ""}</div>`;

// Official Salesforce logo from the partner assets, never resized out of ratio.
export const salesforceLogo = (width = 72, alt = "Salesforce") =>
  `<img class="cq-logo" src="/images/partners/salesforce.svg" alt="${alt}" width="${width}" height="${Math.round((width * 699.242) / 999)}">`;
// Logo plus a typographic product label, as used across the page.
export const productMark = (width = 64) =>
  `<span class="cq-mark-lockup">${salesforceLogo(width)}<b>CPQ</b></span>`;

// Stroke icons drawn for this page on the same 24px grid as icons.js.
const paths = {
  clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2",
  boxes: "M3 7l9-4 9 4-9 4zM3 7v10l9 4V11M21 7v10l-9 4M7.5 5l9 4",
  tag: "M3 12V3h9l9 9-9 9zM7.5 7.5h.01",
  route: "M6 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM18 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM6 15V9a4 4 0 0 1 4-4h6M18 9v6a4 4 0 0 1-4 4H8",
  refresh: "M20 11a8 8 0 0 0-14.9-3.9L3 9M3 4v5h5M4 13a8 8 0 0 0 14.9 3.9L21 15M21 20v-5h-5",
  layers: "M12 3l9 5-9 5-9-5zM3 13l9 5 9-5M3 17.5l9 5 9-5",
  stethoscope: "M6 3v6a4 4 0 0 0 8 0V3M10 13v3a5 5 0 0 0 10 0v-2M20 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4z",
  sliders: "M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6",
  lifebuoy: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM5.6 5.6l3.6 3.6M14.8 14.8l3.6 3.6M18.4 5.6l-3.6 3.6M9.2 14.8l-3.6 3.6",
  code: "M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16",
  team: "M16 20v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2M9.5 10a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7M21 20v-2a4 4 0 0 0-3-3.9M15.5 3.2a3.5 3.5 0 0 1 0 6.6",
  map: "M9 4L3 6v14l6-2 6 2 6-2V4l-6 2zM9 4v14M15 6v14",
  cloud: "M7 18a4.5 4.5 0 0 1-.6-9A6 6 0 0 1 18 8.5a4.5 4.5 0 0 1-.5 9.5z",
  file: "M14 3H6v18h12V7zM14 3v4h4M9 13h6M9 17h6",
  pen: "M4 20l4-1 11-11-3-3L5 16zM14 6l3 3M4 20h16",
  receipt: "M5 3h14v18l-3-2-2 2-2-2-2 2-2-2-3 2zM9 8h6M9 12h6",
  building: "M4 21V5l8-3v19M12 8h8v13M8 9h.01M8 13h.01M8 17h.01M16 12h.01M16 16h.01M2 21h20",
  plug: "M9 3v5M15 3v5M6 8h12v3a6 6 0 0 1-12 0zM12 17v4",
  pause: "M8 5v14M16 5v14",
  play: "M7 4l13 8-13 8z",
  check: "M20 6L9 17l-5-5",
  back: "M19 12H5M11 6l-6 6 6 6",
};
const draw = (name, size = 24) =>
  `<svg width="${size}" height="${size}" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`;

// ---- 01 Hero -----------------------------------------------------------------
export function opening(c, q, lang) {
  const h = q.hero,
    v = h.visual;
  const a = approval({ licenses: 100, additional: 10, support: "premium" });
  const $ = (cents) => money(cents, lang);
  // Each row appears at a step; the static page shows the final quote.
  const row = (step, label, value, extra = "") =>
    `<div class="cq-qrow${extra}" data-from="${step}"><span>${label}</span><strong>${value}</strong></div>`;
  return `<section id="home" class="rc-hero nu-hero cq-hero"><div class="wrap rc-top nu-top">
    <div>
      <nav class="rc-crumb" aria-label="${h.crumbLabel}"><a href="/${lang}/">${h.home}</a> / <span aria-current="page">${h.crumb}</span></nav>
      <div class="tag">${h.tag}</div>
      <h1>${h.lead} <span>${h.emphasis}</span></h1>
      <p>${h.description}</p>
      <div class="rc-actions">
        <a class="pill" href="#contact" data-service="optimization" data-soft data-talk="hero">${h.talk} ${arrow}</a>
        <a class="rc-outline" data-watch ${linkAttrs(external.cpqYoutube || "#simulator")}${external.cpqYoutube ? ` aria-label="${h.demo} · ${h.youtube}"` : ""}>${draw("play", 18)} ${h.demo}</a>
      </div>
    </div>
    <div class="nu-hero-visual cq-hero-visual">
      <figure class="nu-card cq-quote" data-quote data-step="5" aria-label="${v.label}">
        <div class="cq-quote-head">
          ${productMark(54)}
          <figcaption><small>${v.quote}</small><strong>${v.bundle}</strong></figcaption>
          <button type="button" class="nu-pause" data-pause aria-pressed="false" data-pause-label="${v.pause}" data-play-label="${v.play}" aria-label="${v.pause}">${draw("pause", 16)}${draw("play", 16)}</button>
        </div>
        <ol class="cq-qsteps">${each(v.steps, (name, i) => `<li data-qstep="${i + 1}"><span>${i + 1}</span>${name}</li>`)}</ol>
        <div class="cq-qbody">
          ${row(1, v.licenses, $(a.gross), " cq-qitem")}
          ${row(2, v.volume, "−" + $(a.volumeAmount), " cq-qcut")}
          ${row(3, v.additional, "−" + $(a.additionalAmount), " cq-qcut")}
          ${row(3, v.net, $(a.net))}
          ${row(5, v.support, $(a.support))}
          ${row(5, v.total, $(a.total), " cq-qtotal")}
          <div class="cq-qmeta">
            ${row(3, v.effective, percent(a.effective, lang))}
            <div class="cq-qrow cq-approval" data-from="4"><span>${v.approval}</span><strong>${mark("ok")} ${v.approved}</strong></div>
          </div>
          <div class="cq-qdoc" data-from="5">${draw("file", 18)} ${v.document}</div>
        </div>
        <p class="nu-card-note">${v.note}</p>
        <p class="nu-sr" data-quote-live aria-live="off">${fill(v.step, { n: 5, name: v.steps[4] })}</p>
      </figure>
    </div>
  </div></section>`;
}

// ---- 02 Product status ---------------------------------------------------------
export function status(q) {
  const s = q.status;
  const glyph = [draw("check"), draw("layers"), draw("map")];
  return `<section id="status" class="cq-status-section"><div class="wrap rc-block">
    <div class="cq-status-grid">
      <div>
        <div class="tag">${s.tag}</div><h2>${s.title}</h2>
        <p class="nu-answer cq-answer">${s.answer}</p>
        <p class="cq-reviewed">${fill(s.reviewed, { date: `<time datetime="2026-12-17">${s.date}</time>` })}</p>
        <p class="cq-official"><a ${linkAttrs("https://www.salesforce.com/sales/cpq/end-of-life/")}>${s.source} ${arrow}</a></p>
        <p class="cq-official"><a ${linkAttrs("https://help.salesforce.com/s/articleView?id=release-notes.rn_revenue.htm&amp;language=en_US&amp;release=262&amp;type=5")}>${s.releaseNotes} ${arrow}</a></p>
      </div>
      <ol class="cq-status-cards">${each(
        s.cards,
        ([title, text], i) =>
          `<li><span class="cq-status-icon">${glyph[i]}</span><div><h3>${title}</h3><p>${text}</p></div></li>`,
      )}</ol>
    </div>
  </div></section>`;
}

// ---- 03 Common challenges ------------------------------------------------------
export function challenges(q) {
  const ch = q.challenges;
  const glyph = ["clock", "boxes", "tag", "route", "refresh", "layers"];
  return `<section id="challenges" class="rc-ice"><div class="wrap rc-block">
    ${heading(ch)}
    <ol class="cq-challenges">${each(
      ch.items,
      (item, i) => `<li><details class="cq-challenge">
        <summary><span class="cq-challenge-icon">${draw(glyph[i])}</span><small>0${i + 1}</small><h3>${item.title}</h3><p>${item.text}</p>
          <span class="cq-more">${ch.help}<b aria-hidden="true"></b></span></summary>
        <div class="cq-help"><p>${item.help}</p></div>
      </details></li>`,
    )}</ol>
  </div></section>`;
}

// ---- 04 Simulator ----------------------------------------------------------------
function control(scenario, key, rule, copy, state) {
  const id = `cq-${scenario}-${key}`;
  const value = state[key];
  if (rule.options) {
    // Edition and support use radio cards; they read better on touch screens.
    const labels = copy[`${key}s`] || copy.editions;
    return `<fieldset class="nu-field cq-choice" data-group="${key}"><legend>${copy[key]}</legend>
      ${each(
        rule.options,
        (option) =>
          `<label><input type="radio" name="${id}" id="${id}-${option}" value="${option}" data-field="${key}"${option === value ? " checked" : ""}><span>${labels[option]}</span></label>`,
      )}
      <p class="cq-locked" id="${id}-note" hidden></p></fieldset>`;
  }
  if (rule.boolean)
    return `<label class="nu-field cq-check" for="${id}"><input type="checkbox" id="${id}" data-field="${key}"${value ? " checked" : ""}><span>${copy[key]}</span></label>`;
  const hint = copy[`${key}Hint`];
  const describedby = `${id}-error${hint ? ` ${id}-hint` : ""}`;
  return `<div class="nu-field"><label for="${id}">${copy[key]}</label>
    <input id="${id}" type="text" inputmode="${rule.integer ? "numeric" : "decimal"}" autocomplete="off" spellcheck="false"
      value="${value ?? ""}" data-field="${key}" aria-describedby="${describedby}">
    ${hint ? `<small class="cq-hint" id="${id}-hint">${hint}</small>` : ""}
    <p class="nu-error" id="${id}-error" hidden></p></div>`;
}

export function simulator(q, lang) {
  const s = q.simulator;
  const state = initialState();
  const initial = "waterfall";
  const tabs = each(
    SCENARIOS,
    (scenario, i) =>
      `<button role="tab" id="cq-tab-${scenario}" aria-controls="cq-panel-${scenario}" data-tab="${scenario}"
        aria-selected="${scenario === initial}" tabindex="${scenario === initial ? 0 : -1}"><span>0${i + 1}</span>${s.tabs[i]}</button>`,
  );
  const panels = each(SCENARIOS, (scenario, i) => {
    const copy = s[scenario];
    const view = results(scenario, state[scenario], s, lang);
    const entries = Object.entries(fields[scenario]);
    const plain = entries.filter(([, r]) => !r.boolean);
    const optional = entries.filter(([, r]) => r.boolean);
    return `<div class="nu-panel cq-panel" role="tabpanel" id="cq-panel-${scenario}" aria-labelledby="cq-tab-${scenario}" data-model="${scenario}"${scenario === initial ? "" : " hidden"}>
      <form class="nu-config" novalidate data-config="${scenario}" aria-label="${s.settings} · ${s.tabs[i]}">
        <h3>${s.settings}</h3><p>${copy.intro}</p>
        <div class="nu-fields cq-fields">${each(plain, ([key, rule]) => control(scenario, key, rule, copy, state[scenario]))}
          ${optional.length ? `<fieldset class="nu-field cq-options"><legend>${copy.options}</legend>${each(optional, ([key, rule]) => control(scenario, key, rule, copy, state[scenario]))}</fieldset>` : ""}
        </div>
        <p class="nu-invalid" hidden>${s.invalid}</p>
        <button type="button" class="rc-text cq-reset" data-reset="${scenario}">${s.reset}</button>
      </form>
      <div class="nu-results"><h3>${s.results}</h3><div data-results="${scenario}">${view.html}</div>
        <details class="nu-assume"><summary>${s.rules}</summary><ul>${each(copy.rules, (r) => `<li>${r}</li>`)}</ul><p>${s.rounding}</p></details>
      </div>
    </div>`;
  });
  return `<section id="simulator" class="nu-sim-section"><div class="wrap rc-block">
    ${heading(s)}
    <div class="nu-sim cq-sim">
      <div class="nu-sim-head">
        <span class="nu-logo-box cq-logo-box">${productMark(46)}</span>
        <div><strong>${s.heading}</strong><small>${s.disclaimer}</small></div>
      </div>
      <div class="nu-tabs cq-tabs" role="tablist" aria-label="${s.label}">${tabs}</div>
      ${panels}
      <p class="nu-sr" aria-live="polite" data-live></p>
      <div class="nu-sim-cta">
        <div><strong>${s.ctaTitle}</strong><p>${s.ctaText}</p></div>
        <a class="pill" href="#contact" data-service="optimization" data-talk="simulator">${s.cta} ${arrow}</a>
      </div>
    </div>
  </div></section>`;
}

// ---- 05 Capabilities -------------------------------------------------------------
export const capabilityIds = [
  "product-configuration",
  "pricing",
  "quoting",
  "approvals",
  "contracts",
  "renewals",
];
export function capabilities(q) {
  const k = q.capabilities;
  const glyph = ["boxes", "tag", "file", "route", "pen", "refresh"];
  return `<section id="capabilities" class="wrap rc-block">
    ${heading(k)}
    <div class="cq-cap">
      <div class="cq-cap-list" role="tablist" aria-label="${k.label}" aria-orientation="vertical">${each(
        k.items,
        (item, i) =>
          `<button role="tab" id="cq-cap-tab-${capabilityIds[i]}" aria-controls="${capabilityIds[i]}" data-cap="${i}" aria-selected="${i === 0}" tabindex="${i ? -1 : 0}"><span>0${i + 1}</span>${item.title}</button>`,
      )}</div>
      ${each(
        k.items,
        (item, i) => `<article class="cq-cap-panel" role="tabpanel" id="${capabilityIds[i]}" aria-labelledby="cq-cap-tab-${capabilityIds[i]}" data-cap-panel="${i}"${i ? " hidden" : ""}>
        <div class="cq-cap-head"><span class="nu-module-icon">${draw(glyph[i])}</span><h3>${item.title}</h3>${item.addon ? `<em class="nu-type nu-type-custom">${k.addon}</em>` : ""}</div>
        <ul class="nu-chips" aria-label="${k.features}">${each(item.features, (f) => `<li>${f}</li>`)}</ul>
        <dl class="cq-cap-grid">
          <div><dt>${k.problem}</dt><dd>${item.problem}</dd></div>
          <div><dt>${k.how}</dt><dd>${item.how}</dd></div>
          <div><dt>${k.firstchair}</dt><dd>${item.firstchair}</dd></div>
          <div class="cq-cap-example"><dt>${k.example}</dt><dd>${item.example}</dd></div>
        </dl>
      </article>`,
      )}
    </div>
  </section>`;
}

// ---- 06 Health check ---------------------------------------------------------------
export function healthCheck(q) {
  const h = q.health;
  const total = HEALTH.length;
  const questions = each(
    HEALTH,
    (key, i) => `<fieldset class="cq-q" data-question="${i}"${i ? " hidden" : ""}>
      <legend><small>${h.categories[key]}</small><span>${h.questions[i][0]}</span></legend>
      <div class="cq-answers">${each(
        h.questions[i][1],
        (answer, value) =>
          `<label><input type="radio" name="cq-health-${key}" id="cq-health-${key}-${value}" value="${value}" data-answer="${i}"><span>${answer}</span></label>`,
      )}</div>
    </fieldset>`,
  );
  const tiles = each(
    HEALTH_PANEL,
    (key) =>
      `<li data-category="${key}"><span class="cq-tile-icon" aria-hidden="true"></span><div><strong>${h.categories[key]}</strong><span data-category-status></span></div></li>`,
  );
  return `<section id="health-check" class="cq-health"><div class="wrap rc-block">
    <div class="nu-section-head nu-on-dark"><div class="tag">${h.tag}</div><h2>${h.title}</h2><p>${h.description}</p></div>
    <div class="cq-hc" data-health>
      <form class="cq-hc-form" data-health-form novalidate aria-label="${h.title}">
        <div class="cq-progress"><span data-progress-text>${fill(h.progress, { n: 1, total })}</span>
          <div class="cq-progress-bar" role="progressbar" aria-label="${h.tag}" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="0"><i style="width:0%"></i></div></div>
        ${questions}
        <p class="cq-hc-hint" data-health-hint hidden role="alert">${h.choose}</p>
        <div class="cq-hc-nav">
          <button type="button" class="rc-outline" data-health-prev disabled>${draw("back", 18)} ${h.previous}</button>
          <button type="button" class="pill" data-health-next data-next="${h.next}" data-finish="${h.finish}">${h.next} ${arrow}</button>
        </div>
      </form>
      <div class="cq-hc-results" data-health-results hidden tabindex="-1" aria-labelledby="cq-results-title">
        <h3 id="cq-results-title">${h.resultsTitle}</h3><p>${h.resultsText}</p>
        <ul class="cq-tiles">${tiles}</ul>
        <h4 data-rec-title data-default="${h.recommendationsTitle}" data-preventive="${h.preventiveTitle}">${h.recommendationsTitle}</h4>
        <ol class="cq-recs" data-recs></ol>
        <p class="rc-fine">${h.disclaimer}</p>
        <div class="rc-actions">
          <a class="pill" href="#contact" data-service="health" data-health-cta>${h.cta} ${arrow}</a>
          <button type="button" class="rc-outline" data-health-restart>${h.restart}</button>
        </div>
        <button type="button" class="rc-text cq-summary" data-health-summary>${h.summary}</button>
        <p class="rc-fine" data-summary-done hidden role="status">${h.summaryDone}</p>
      </div>
    </div>
  </div></section>`;
}

// ---- 07 Contract lifecycle -------------------------------------------------------
export function contractLifecycle(q, lang) {
  const l = q.lifecycle;
  const data = lifecycle();
  const $ = (v) => money(v, lang);
  return `<section id="lifecycle" class="rc-ice"><div class="wrap rc-block">
    ${heading(l)}
    <div class="cq-life">
      <div class="cq-life-track" role="tablist" aria-label="${l.label}">${each(
        l.events,
        (e, i) =>
          `<button role="tab" id="cq-life-tab-${i}" aria-controls="cq-life-${i}" data-life="${i}" aria-selected="${i === 0}" tabindex="${i ? -1 : 0}" style="--at:${((data[i].month + 0.5) / 12) * 100}%">
            <small>${e.month}</small><strong>${e.title}</strong><span>${e.summary}</span></button>`,
      )}</div>
      ${each(l.events, (e, i) => {
        const d = data[i];
        const amount = d.key === "renewal" ? d.renewal : d.amount;
        return `<article class="cq-life-panel" role="tabpanel" id="cq-life-${i}" aria-labelledby="cq-life-tab-${i}" data-life-panel="${i}"${i ? " hidden" : ""}>
          <div class="cq-life-main">
            <h3><small>${e.month}</small>${e.title}</h3>
            <dl>
              <div><dt>${l.commercial}</dt><dd>${e.commercial}</dd></div>
              <div><dt>${l.records}</dt><dd><ul class="nu-chips">${each(e.records, (r) => `<li>${r}</li>`)}</ul></dd></div>
              <div><dt>${l.calculation}</dt><dd>${fill(e.calculation, { amount: $(amount) })}</dd></div>
              <div><dt>${l.review}</dt><dd>${e.review}</dd></div>
              <div><dt>${l.renewal}</dt><dd>${e.renewal}</dd></div>
            </dl>
          </div>
          <aside class="cq-life-side">
            <div class="cq-life-stat"><span>${l.licenses}</span><strong>${number(d.owned.licenses, lang)}</strong></div>
            <div class="cq-life-stat"><span>${l.analytics}</span><strong>${number(d.owned.analytics, lang)}</strong></div>
            <div class="cq-life-stat is-key"><span>${d.key === "renewal" ? l.annual : l.contract}</span><strong>${$(d.key === "renewal" ? d.renewal : d.contract)}</strong></div>
          </aside>
        </article>`;
      })}
      <p class="rc-fine cq-life-rules">${l.rules}</p>
    </div>
  </div></section>`;
}

// ---- 08 Integrations --------------------------------------------------------------
export function integrations(q) {
  const g = q.integrations;
  const left = g.items.slice(0, 3);
  const right = g.items.slice(3);
  const glyph = {
    crm: draw("cloud"),
    clm: draw("file"),
    esign: draw("pen"),
    billing: draw("receipt"),
    erp: draw("building"),
    platform: draw("plug"),
  };
  const node = (s, i) =>
    `<button type="button" data-system="${s.key}" aria-pressed="${s.key === "crm"}" aria-controls="cq-system-${s.key}">
      <span class="nu-node-icon">${glyph[s.key]}</span><span><b>${s.title}</b><small>${s.systems}</small></span>
      <em class="nu-type cq-type-${s.type}">${g[s.type]}</em></button>`;
  const panel = (s) => `<div class="nu-system" id="cq-system-${s.key}" data-system-panel="${s.key}"${s.key === "crm" ? "" : " hidden"}>
      <h3>${s.title} <span class="nu-type cq-type-${s.type}">${g[s.type]}</span></h3>
      <p class="cq-systems-line">${s.systems}</p>
      <dl>
        <div><dt>${g.data}</dt><dd>${s.data}</dd></div>
        <div><dt>${g.stage}</dt><dd>${s.stage}</dd></div>
        <div><dt>${g.architecture}</dt><dd>${s.architecture}</dd></div>
        <div><dt>${g.firstchair}</dt><dd>${s.firstchair}</dd></div>
      </dl></div>`;
  return `<section id="integrations" class="wrap rc-block">
    ${heading(g)}
    <div class="nu-arch cq-arch">
      <svg class="nu-wires" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${each(g.items, (s) => `<path data-wire="${s.key}"/>`)}</svg>
      <div class="nu-column" role="group" aria-label="${g.inputs}"><h3>${g.inputs}</h3>${each(left, node)}</div>
      <div class="nu-core cq-core"><span class="nu-logo-box">${salesforceLogo(96)}</span><strong>${g.core}</strong><small>${g.coreText}</small></div>
      <div class="nu-column" role="group" aria-label="${g.outputs}"><h3>${g.outputs}</h3>${each(right, node)}</div>
    </div>
    <div class="nu-systems" aria-live="polite">${each(g.items, panel)}</div>
    <p class="rc-fine cq-note">${g.note}</p>
  </section>`;
}

// ---- 09 Optimize or migrate ---------------------------------------------------------
export function comparison(c, q, lang) {
  const m = q.comparison;
  const heads = [
    `<span class="cq-th-mark">${productMark(36)}</span>${m.columns[0]}`,
    `<span class="cq-th-mark">${salesforceLogo(36, "")}</span>${m.columns[1]}`,
    `<span class="cq-th-mark"><span class="nu-logo-box nu-mini">${nueLogo(58)}</span></span><span class="nu-sr">${m.columns[2]}</span>`,
  ];
  return `<section id="comparison" class="rc-ice"><div class="wrap rc-block">
    <div class="cq-decide">
      <div class="nu-section-head"><div class="tag">${m.tag}</div><h2>${m.title}</h2><p class="nu-answer cq-answer">${m.answer}</p></div>
      <div class="cq-factors"><h3>${m.factorsTitle}</h3><ul>${each(m.factors, (f) => `<li>${f}</li>`)}</ul></div>
    </div>
    <div class="nu-table-wrap"><table class="nu-table cq-table" role="table">
      <caption class="nu-sr">${m.caption}</caption>
      <thead role="rowgroup"><tr role="row"><th scope="col" role="columnheader">${m.criterion}</th>${each(heads, (h) => `<th scope="col" role="columnheader">${h}</th>`)}</tr></thead>
      <tbody role="rowgroup">${each(
        m.rows,
        ([criterion, ...cells]) =>
          `<tr role="row"><th scope="row" role="rowheader">${criterion}</th>${each(cells, (cell, i) => `<td role="cell" data-label="${m.columns[i]}">${cell}</td>`)}</tr>`,
      )}</tbody>
    </table></div>
    <div class="cq-explore">
      <a class="rc-outline" href="${href("revenueCloud", lang)}" data-explore="0" data-track="cpq_revenue_cloud_click">${m.explore.revenueCloud} ${arrow}</a>
      <a class="rc-outline" href="${href("nue", lang)}" data-explore="1" data-track="cpq_nue_click">${m.explore.nue} ${arrow}</a>
      <a class="rc-outline" href="${href("cpqMigration", lang)}" data-explore="3" data-track="cpq_migration_click">${m.explore.migration} ${arrow}</a>
    </div>
  </div></section>`;
}

// ---- 10 Services --------------------------------------------------------------------
export function services(q, lang) {
  const s = q.services;
  const glyph = {
    health: "stethoscope",
    optimization: "sliders",
    support: "lifebuoy",
    development: "code",
    staff: "team",
    migration: "map",
  };
  return `<section id="services" class="wrap rc-block">
    ${heading(s)}
    <ol class="cq-services">${each(
      s.items,
      (item) => `<li>
        <span class="cq-service-icon">${draw(glyph[item.key])}</span>
        <h3>${item.title}</h3><p>${item.text}</p>
        <p class="cq-need"><b>${s.need}</b> ${item.need}</p>
        <a class="rc-text" href="#contact" data-service="${item.key}" data-talk="services">${item.cta} ${arrow}</a>
      </li>`,
    )}</ol>
    <p class="nu-nearshore cq-nearshore">${s.nearshore}</p>
    ${servicesLink(lang, "salesforceCpq")}
  </section>`;
}

// ---- 11 FAQ -------------------------------------------------------------------------
export function questions(q) {
  const f = q.faq;
  return `<section class="wrap rc-block rc-faq nu-faq" id="questions">
    <div><div class="tag">${f.tag}</div><h2>${f.title}</h2>
      <small>${f.docs}</small>
      ${each(f.sources, ([title, url]) => `<a ${linkAttrs(url)}>${title} ${arrow}</a>`)}
    </div>
    <div>${each(
      f.groups,
      (group, i) =>
        `<h3>${group}</h3>${each(
          f.items.slice(i * 4, i * 4 + 4),
          ([question, answer, link, label]) =>
            `<details><summary>${question}</summary><p>${answer}</p>${link ? `<a class="nu-source" ${linkAttrs(link)}>${label} ${arrow}</a>` : ""}</details>`,
        )}`,
    )}</div>
  </section>`;
}

// ---- 12 Contact ----------------------------------------------------------------------
// The form opens an email draft. To use a real endpoint later, change `action`
// here and the submit handler in src/client/cpq.js.
export function inquiry(q) {
  const l = q.lead;
  return `<section id="contact"><div class="wrap rc-block rc-duo">
    <div><div class="tag">${l.tag}</div><h2>${l.title}</h2><p>${l.description}</p>
      <a class="rc-text" href="mailto:info@firstchairservices.com">info@firstchairservices.com ${arrow}</a></div>
    <form class="rc-inquiry nu-inquiry cq-inquiry" action="mailto:info@firstchairservices.com" method="post" enctype="text/plain" data-subject="${l.subject}"${q.health ? " novalidate" : ""}>
      <small>${l.product}</small>
      <label class="nu-wide">${l.name}<input name="name" id="cq-name" autocomplete="name" required maxlength="120" pattern=".*\\S.*"></label>
      <label class="nu-wide">${l.email}<input name="email" id="cq-email" type="email" autocomplete="email" required maxlength="160"></label>
      <label class="nu-wide">${l.company}<input name="company" id="cq-company" autocomplete="organization" required maxlength="100" pattern=".*\\S.*"></label>
      <label class="nu-wide">${l.need}<select name="service" id="cq-service" required>
        <option value="">${l.choose}</option>${each(Object.entries(l.services), ([value, text]) => `<option value="${value}">${text}</option>`)}</select></label>
      <label class="nu-wide">${l.details}<textarea name="details" id="cq-details" rows="4" maxlength="1500"></textarea></label>
      <label class="nu-wide" hidden>${l.summary ?? q.health.summaryTitle}<textarea id="cq-assessment" name="assessment" rows="7" maxlength="800" disabled></textarea></label>
      <button class="pill" type="submit">${l.submit} ${arrow}</button><p class="rc-fine">${l.note}</p>
    </form>
  </div></section>`;
}

export { catalog };
