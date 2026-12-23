import { arrow, icon } from "./icons.js";
import { servicesLink } from "./process-link.js";
import { external, href, linkAttrs } from "../config/routes.js";
import { wave } from "./illustrations.js";
import { scenarios, order } from "../client/pricing.js";

const each = (items, render) => items.map(render).join("");
const options = (items, current = 0) =>
  each(
    items,
    (item, i) =>
      `<option value="${i}"${i === current ? " selected" : ""}>${item}</option>`,
  );
const heading = (s) =>
  `<div class="tag">${s.tag}</div><h2>${s.title}</h2>${s.description ? `<p>${s.description}</p>` : ""}`;
const talk = (label, service = "", style = "rc-text") =>
  `<a class="${style}" href="#contact" data-interest="${service}">${label} ${arrow}</a>`;

// A single curved line carries the order through three transaction documents.
function graphic(h, lang) {
  const initial = order(scenarios[0].defaults);
  const usd = (value) =>
    "$" + value.toLocaleString(lang === "es" ? "es-AR" : "en-US");
  const curve = (i) =>
    `M-150 ${430 + i * 3} C100 ${440 + i * 4},250 ${35 + i * 4},470 ${76 + i * 2} S700 ${200 + i * 5},900 10`;
  const path = each(
    Array.from({ length: 47 }),
    (_, i) => `<path d="${curve(i - 23)}"/>`,
  );
  return `<div class="rc-visual">
    <svg class="rc-flow" viewBox="-145 0 900 470" aria-hidden="true" fill="none">
      <g stroke="#3487bc" stroke-opacity=".35" stroke-width=".85">${path}</g>
      <path d="${curve(0)}" stroke="#ffc607" stroke-width="4"/>
      <path class="rc-motion" d="${curve(0)}" stroke="white" stroke-linecap="round" stroke-width="5" stroke-dasharray="30 1200"/>
    </svg>
    ${each(
      [
        [h.order, initial.total, 2],
        [h.invoice, initial.first, 5],
        [h.paid, initial.first, 6],
      ],
      ([label, amount, i], n) =>
        `<div class="rc-slip rc-slip-${n}"><span>${icon(i)}</span><div>${label}<strong>${usd(amount)}</strong></div><b>0${n + 1}</b></div>`,
    )}
    <div class="rc-caption">${h.frequency} · ${h.example}</div>
  </div>`;
}

export function opening(c, r, lang) {
  const { hero: h, trust: t } = r;
  return `<section id="home" class="rc-hero"><div class="wrap rc-top">
    <div><nav class="rc-crumb" aria-label="${h.home}"><a href="/${lang}/">${h.home}</a> / Revenue Cloud</nav>
    <div class="tag">Quote-to-Cash &amp; Billing</div>
    <h1>${h.title} <span>${h.emphasis}</span></h1>
    <p>${h.description}</p>
    <div class="rc-actions"><a class="pill" data-watch ${linkAttrs(external.youtube || "#walkthrough")}
      ${external.youtube ? `aria-label="${h.demo} · ${h.youtube}"` : ""}>${icon(13)} ${h.demo}</a>
      ${talk(c.cta, "", "rc-outline")}</div>
    </div>${graphic(h, lang)}
  </div></section>
  <div class="rc-proof"><div class="wrap">
    <a ${linkAttrs(external.appExchange)}>${icon(9)}${t.partner}</a>
    <span>${icon(18)}${t.years}</span><span>${icon(10)}${t.team}</span><span>${icon(11)}${t.scope}</span>
  </div></div>
  <section class="wrap rc-block rc-pain">${heading(r.pain)}
    <div class="rc-problems">${each(
      r.issues,
      (
        [title, text],
        i,
      ) => `<a href="#walkthrough" data-jump="${[0, 1, 2, 4, 6, 8][i]}">
      ${icon([0, 1, 3, 11, 5, 7][i])}<h3>${title} ${arrow}</h3><p>${text}</p></a>`,
    )}</div>
  </section>`;
}

const line = (label, key, initial) =>
  `<div class="rc-line"><span>${label}</span><strong data-amount="${key}">${initial}</strong></div>`;
const check = (key, title) =>
  `<label class="rc-check"><input type="checkbox" data-switch="${key}">${title}</label>`;
const slider = (name, label, min, max, step, value, unit = "") =>
  `<label class="rc-slider">${label}<output for="${name}">${value}${unit}</output>
  <input id="${name}" type="range" min="${min}" max="${max}" step="${step}" value="${value}"></label>`;
const choice = (group, i, title) =>
  `<button data-choice="${group}" data-index="${i}" aria-pressed="${i === 0}">${title}</button>`;

export function walkthrough(c, r) {
  const d = r.deal,
    { defaults, ranges } = scenarios[0];
  return `<section id="walkthrough" class="rc-ice"><div class="wrap rc-block">
    ${heading(d)}
    <div class="rc-work">
      <div class="rc-numbers" role="group" aria-label="${d.tag}">
        ${each(r.steps, ([name], i) => choice("stage", i, `<span>0${i + 1}</span>${name}`))}
      </div>
      <div class="rc-inputs">
        ${each(r.steps, ([, title, body], i) => `<div class="rc-step" data-panel="stage" ${i ? "hidden" : ""}><h3>${title}</h3><p>${body}</p></div>`)}
        <div class="rc-split"><small>${d.terms}</small><button data-reset>${d.reset}</button></div>
        ${slider("seats", d.seats, ...ranges[0], defaults[0])}
        ${slider("discount", d.discount, ...ranges[1].slice(0, 3), defaults[1], "%")}
        <label>${d.cycle}<select id="cycle">${options([d.annual, d.quarterly, d.monthly], defaults[2])}</select></label>
        ${check("amend", d.amend)}${check("paid", d.pay)}${check("renew", d.renew)}
      </div>
      <div class="rc-ledger">
        <small>${d.year} · USD</small>
        ${line(d.net, "net", "$10,800") + line(d.setup, "setup", "$900") + line(d.added, "added", "$0")}
        <div class="rc-total" aria-live="polite">${line(d.total, "total", "$11,700")}</div>
        ${line(d.invoice, "first", "$3,600") + line(d.balance, "balance", "$3,600")}
        <div data-renew hidden>${line(d.renewal, "renewal", "$10,800")}<p>${d.explanation}</p></div>
        <p>${d.note}</p><div class="rc-step-links">
        <button class="rc-text" data-next data-again="${d.start}"><span>${d.next}</span>${arrow}</button>
        <a class="rc-text" href="#billing" data-schedule>${d.schedule} ${icon(5)}</a></div>
      </div>
    </div>
    ${talk(c.cta, 0, "rc-outline")}
  </div></section>`;
}

export function billing(c, r) {
  const { billing: b, deal: d } = r;
  const panels = [
    `<div data-calendar data-month="${d.month}"></div>`,
    check("amend", d.amend) +
      line(d.added, "added", "$0") +
      line(d.total, "total", "$11,700"),
    `${slider("calls", b.calls, 0, 250000, 5000, 145000)}
     <div class="rc-meter" aria-hidden="true"><i></i></div>
     ${line(b.included, "included", "100,000") + line(b.extra, "extra", "45,000")}
     ${line(b.base, "base", "$500") + line(b.overage, "overage", "$450")}
     <div class="rc-total" aria-live="polite">${line(b.total, "usage", "$950")}</div><p class="rc-fine">${b.note}</p>`,
    line(d.net, "period", "$2,700") +
      line(d.setup, "setup", "$900") +
      line(d.invoice, "first", "$3,600"),
    check("paid", d.pay) +
      line(d.invoice, "first", "$3,600") +
      line(b.pay, "payment", "$0") +
      line(b.balance, "balance", "$3,600"),
    line(b.invoiced, "first", "$3,600") +
      line(b.collected, "payment", "$0") +
      line(b.due, "balance", "$3,600") +
      `<p class="rc-fine">${b.first}</p>`,
  ];
  return `<section id="billing"><div class="wrap rc-block">
    <div class="rc-bill-head">${heading(b)}</div>
    <div class="rc-bill-tabs" role="group" aria-label="${b.tag}">${each(r.tabs, ([name], i) => choice("tab", i, name))}</div>
    ${each(
      r.tabs,
      (
        [, title, body],
        i,
      ) => `<div class="rc-bill" data-panel="tab" ${i ? "hidden" : ""}>
      <div><h3>${title}</h3><p>${body}</p>${talk(c.cta, 2)}</div>
      <div class="rc-sheet">${panels[i]}${i === 2 ? "" : `<a href="#walkthrough">${b.edit} ${icon(15)}</a>`}</div>
    </div>`,
    )}
  </div></section>`;
}

export function architecture(c, r) {
  const { erp: e } = r;
  return `<section id="models" class="wrap rc-block">${heading(r.models)}
    <div class="rc-models">${each(
      r.model,
      ([name, example, detail], i) =>
        `<button data-model="${i}" aria-pressed="false">${icon([0, 7, 18, 11, 1][i])}<strong>${name}</strong>
      <b>${example}</b><span>${detail}</span></button>`,
    )}</div>
    ${talk(c.cta)}
  </section>
  <section class="rc-ice" id="integrations"><div class="wrap rc-block rc-duo">
    <div>${heading(e)}
      ${each(
        [
          [e.sales, e.salesBody],
          [e.system, e.systemBody],
          [e.both, e.bothBody],
        ],
        ([title, body]) =>
          `<div class="rc-owner"><strong>${title}</strong><p>${body}</p></div>`,
      )}
      ${talk(c.cta, 4)}</div>
    <div class="rc-map">
      <div class="rc-branches">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M16 12 Q16 36 50 50 T84 88 M84 12 Q84 36 50 50 T16 88 M50 12V88"/></svg>
        ${each(r.systems, ([name], i) => choice("system", i, name))}
        <strong>Revenue Cloud</strong>
      </div>
      ${each(r.systems, ([name, detail], i) => `<p data-panel="system" ${i ? "hidden" : ""}><b>${name}</b> · ${detail}</p>`)}
    </div>
  </div></section>`;
}

export function consulting(c, r, lang) {
  const h = r.help;
  return `<section id="rc-services" class="wrap rc-block"><div class="tag">${h.tag}</div><h2>${h.title}</h2>
    <div class="rc-services">${each(
      r.services,
      ([name, text], i) => `<article>
      ${icon([11, 7, 5, 10][i])}<h3>${name}</h3><p>${text}</p>${talk(c.cta, i)}</article>`,
    )}</div>
    <a class="rc-text" href="${href("cpqMigration", lang)}" data-explore="3">${lang === "es" ? "Planifica tu migración de Salesforce CPQ" : "Plan your Salesforce CPQ migration"} ${arrow}</a>
    <a class="rc-text" href="${href("salesforceCpq", lang)}" data-explore="2">${h.cpqLink} ${arrow}</a>
    ${servicesLink(lang, "revenueCloud")}
  </section>
  <section class="rc-ice" id="experience"><div class="wrap rc-block rc-duo">
    <div class="rc-years">${wave(2)}<b>${c.experience.value}</b><strong>${h.years}</strong></div>
    <div><div class="tag">${h.why}</div><h2>${h.intro}</h2><p>${h.description}</p><p>${h.process}</p>
      <a class="rc-text" ${linkAttrs(external.appExchange)}>${h.profile} ${arrow}</a></div>
  </div></section>`;
}
