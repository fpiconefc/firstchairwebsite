import { arrow, icon } from "./icons.js";
import { servicesLink } from "./process-link.js";
import { external, href, linkAttrs } from "../config/routes.js";
import { nueLogo } from "./nue-simulator.js";

const each = (items, render) => items.map(render).join("");
const heading = (s, extra = "") =>
  `<div class="nu-section-head${extra}"><div class="tag">${s.tag}</div><h2>${s.title}</h2>${s.description ? `<p>${s.description}</p>` : ""}</div>`;

// Stroke icons specific to this page, drawn on the same 24px grid as icons.js.
const paths = {
  users:
    "M16 20v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2M9.5 10a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7M21 20v-2a4 4 0 0 0-3-3.9M15.5 3.2a3.5 3.5 0 0 1 0 6.6",
  chip: "M9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3M5 5h14v14H5zM9.5 9.5h5v5h-5z",
  server: "M3 4h18v6H3zM3 14h18v6H3zM7 7h.01M7 17h.01M11 7h6M11 17h6",
  gauge: "M12 15l4.5-4.5M3.6 18.5a10 10 0 1 1 16.8 0M12 15h.01",
  coins:
    "M12 3c4.4 0 8 1.3 8 3s-3.6 3-8 3-8-1.3-8-3 3.6-3 8-3M4 6v6c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6",
  plug: "M9 3v5M15 3v5M6 8h12v3a6 6 0 0 1-12 0zM12 17v4",
  wallet: "M3 7h17v13H3zM3 7l13-4v4M16 13.5h1",
  code: "M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16",
  calendar: "M3 5h18v16H3zM3 10h18M8 3v4M16 3v4M7 14h3M7 17h3",
  split: "M4 12h6M14 6h6M14 18h6M10 12c2 0 2-6 4-6M10 12c2 0 2 6 4 6",
  bolt: "M13 2L4 14h7l-1 8 9-12h-7z",
  mix: "M4 21V14M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6",
  pause: "M8 5v14M16 5v14",
  play: "M7 4l13 8-13 8z",
};
const draw = (name) =>
  `<svg width="24" height="24" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`;

export const capabilityIds = [
  "product-price-builder",
  "cpq-quote-builder",
  "lifecycle-manager",
  "usage-credits-commits",
  "billing-invoicing",
  "collections-payments",
];

// Illustrative hero example: $1,200 prepaid plan, 10,000 credits, 12,500 consumed.
export const heroExample = {
  plan: 120000,
  included: 10000,
  consumed: 12500,
  rate: 0.2,
};

export function opening(c, n, lang) {
  const h = n.hero,
    v = h.visual;
  const local = new Intl.NumberFormat(lang === "es" ? "es-AR" : "en-US");
  const usd = (cents, digits = 2) =>
    new Intl.NumberFormat(lang === "es" ? "es-AR" : "en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: digits,
    }).format(cents / 100);
  const e = heroExample;
  const extra = e.consumed - e.included;
  const limit = (e.included / e.consumed) * 100;
  const curve = (i) =>
    `M-60 ${300 + i * 4} C140 ${330 + i * 3},260 ${60 + i * 5},420 ${110 + i * 3} S640 ${210 + i * 4},760 ${40 + i * 2}`;
  const demo = external.nueYoutube || "#simulator";
  return `<section id="home" class="rc-hero nu-hero"><div class="wrap rc-top nu-top">
    <div><nav class="rc-crumb" aria-label="${h.crumbLabel}"><a href="/${lang}/">${h.home}</a> / <span aria-current="page">${h.crumb}</span></nav>
      <div class="tag">${h.tag}</div>
      <h1>${h.lead} <span>${h.emphasis}</span></h1>
      <p>${h.description}</p>
      <div class="rc-actions"><a class="pill" data-watch ${linkAttrs(demo)}${external.nueYoutube ? ` aria-label="${h.demo} · ${h.youtube}"` : ""}>${icon(13)} ${h.demo}</a>
        <a class="rc-outline" href="#contact" data-service="implementation" data-soft>${c.cta} ${arrow}</a></div>
    </div>
    <div class="nu-hero-visual">
      <svg class="nu-waves" viewBox="0 0 700 470" aria-hidden="true" fill="none" preserveAspectRatio="none">
        <g stroke="#3487bc" stroke-opacity=".3" stroke-width=".8">${each(Array.from({ length: 30 }), (_, i) => `<path d="${curve(i - 15)}"/>`)}</g>
        <path d="${curve(0)}" stroke="#ffc607" stroke-width="3"/>
      </svg>
      <figure class="nu-card" data-hero aria-labelledby="nu-hero-label">
        <div class="nu-card-head">
          <span class="nu-logo-box">${nueLogo(92)}</span>
          <figcaption id="nu-hero-label"><small>${v.label}</small><strong>${v.plan} · ${usd(e.plan, 0)}</strong></figcaption>
          <button type="button" class="nu-pause" data-pause aria-pressed="false" aria-label="${v.pause}" data-play-label="${v.play}" data-pause-label="${v.pause}">${draw("pause")}${draw("play")}</button>
        </div>
        <div class="nu-bar" aria-hidden="true">
          <div class="nu-track"><i class="nu-fill" style="width:${limit}%"></i><i class="nu-extra" style="left:${limit}%;width:${100 - limit}%"></i>
            <b style="left:${limit}%"><span>${local.format(e.included)}</span></b></div>
          <div class="nu-scale"><span>0</span><span>${local.format(e.consumed)}</span></div>
        </div>
        <div class="nu-state" data-hv-state data-within="${v.within}" data-over="${v.over}"><span>${draw("bolt")}</span><b>${v.over}</b></div>
        <dl class="nu-card-grid">
          <div><dt>${v.included}</dt><dd>${local.format(e.included)}</dd></div>
          <div><dt>${v.consumed}</dt><dd data-hv="consumed">${local.format(e.consumed)}</dd></div>
          <div><dt>${v.additional}</dt><dd data-hv="additional">${local.format(extra)}</dd></div>
          <div><dt>${v.rate}</dt><dd>${usd(e.rate * 100)}</dd></div>
          <div><dt>${v.overage}</dt><dd data-hv="overage">${usd(Math.round(extra * e.rate * 100))}</dd></div>
        </dl>
        <div class="nu-card-total"><span>${v.total}</span><strong data-hv="total">${usd(e.plan + Math.round(extra * e.rate * 100))}</strong></div>
        <p class="nu-card-note">${v.note}</p>
      </figure>
    </div>
  </div></section>`;
}

export function overview(n) {
  const w = n.what;
  const marks = ["layout", "receipt", "refresh", "gauge", "invoice"];
  const glyph = {
    layout: icon(0),
    receipt: icon(2),
    refresh: icon(7),
    gauge: draw("gauge"),
    invoice: icon(5),
  };
  return `<section id="what" class="wrap rc-block nu-what">
    <div class="nu-what-top">
      <div><div class="tag">${w.tag}</div><h2>${w.title}</h2></div>
      <div><p class="nu-answer">${w.answer}</p>
        <a class="rc-text" ${linkAttrs("https://www.nue.io/resources/articles/nue-cpq-salesforce-native/")}>${w.docs} ${arrow}</a></div>
    </div>
    <h3 class="nu-flow-title">${w.flow}</h3>
    <ol class="nu-flow">${each(
      w.stages,
      ([name, text], i) =>
        `<li class="${i < 3 ? "nu-sf" : "nu-np"}"><span class="nu-flow-icon">${glyph[marks[i]]}</span><b>0${i + 1}</b><h3>${name}</h3><p>${text}</p></li>`,
    )}</ol>
    <div class="nu-bands" aria-hidden="true"><span class="nu-band-sf">${w.native}</span><span class="nu-band-np">${w.platform}</span></div>
    <p class="nu-sr">${w.native}: ${w.stages.slice(0, 3).map(([name]) => name).join(", ")}. ${w.platform}: ${w.stages.slice(3).map(([name]) => name).join(", ")}.</p>
  </section>`;
}

export function challenges(n) {
  const ch = n.challenges;
  // Each problem links to the example or module that addresses it.
  const targets = [
    ["#simulator", 'data-scenario="hybrid"', draw("mix")],
    ["#integrations", "", draw("plug")],
    ["#" + capabilityIds[4], "data-open", icon(5)],
    ["#simulator", 'data-scenario="usage"', draw("gauge")],
    ["#" + capabilityIds[2], "data-open", icon(7)],
    ["#simulator", 'data-scenario="credits"', draw("coins")],
  ];
  return `<section id="challenges" class="nu-blue"><div class="wrap rc-block">
    ${heading(ch, " nu-on-dark")}
    <div class="nu-problems">${each(ch.items, ([title, text, action], i) => {
      const [target, data, glyph] = targets[i];
      return `<a href="${target}" ${data}><span class="nu-problem-icon">${glyph}</span><h3>${title}</h3><p>${text}</p><span class="nu-go">${action} ${arrow}</span></a>`;
    })}</div>
  </div></section>`;
}

export function capabilities(n) {
  const k = n.capabilities;
  const glyphs = [icon(0), icon(3), icon(7), draw("coins"), icon(5), draw("wallet")];
  return `<section id="capabilities" class="rc-ice"><div class="wrap rc-block">
    ${heading(k)}
    <div class="nu-modules">${each(
      k.items,
      (item, i) => `<details id="${capabilityIds[i]}" data-capability="${i}">
      <summary><span class="nu-module-icon">${glyphs[i]}</span><span><b>${item.title}</b><small>${item.summary}</small></span></summary>
      <div class="nu-module">
        <dl>
          <div><dt>${k.does}</dt><dd>${item.does}</dd></div>
          <div><dt>${k.problem}</dt><dd>${item.problem}</dd></div>
          <div><dt>${k.implement}</dt><dd>${item.implement}</dd></div>
          <div class="nu-example"><dt>${k.example}</dt><dd>${item.example}</dd></div>
        </dl>
        <ul class="nu-chips">${each(item.features, (f) => `<li>${f}</li>`)}</ul>
        ${item.caveat ? `<p class="nu-caveat">${item.caveat}</p>` : ""}
      </div>
    </details>`,
    )}</div>
  </div></section>`;
}

export function industries(n) {
  const d = n.industries;
  const scenarios = ["subscription", "credits", "usage", "hybrid"];
  const glyphs = [draw("users"), draw("chip"), draw("server"), draw("mix")];
  return `<section id="industries" class="wrap rc-block">
    ${heading(d)}
    <div class="nu-industries">${each(
      d.items,
      ([title, example, model, detail], i) => `<article class="${i === 1 ? "nu-featured" : ""}">
      <span class="nu-industry-icon">${glyphs[i]}</span>
      <h3>${title}</h3><p>${example}</p>
      ${detail ? `<p class="nu-detail">${detail}</p><div class="nu-tokens" aria-hidden="true">${each([72, 46, 88, 30, 64, 52, 94, 38, 70, 58, 82, 44], (h) => `<i style="height:${h}%"></i>`)}</div>` : ""}
      <p class="nu-model"><small>${d.model}</small>${model}</p>
      <a class="rc-text" href="#simulator" data-scenario="${scenarios[i]}">${d.try} ${arrow}</a>
    </article>`,
    )}</div>
  </section>`;
}

export function integrations(n) {
  const g = n.integrations;
  const inputs = g.systems.filter((s) => s.group === "inputs");
  const outputs = g.systems.filter((s) => s.group === "outputs");
  const glyph = {
    salesforce: icon(9),
    usage: draw("gauge"),
    selfservice: icon(4),
    netsuite: icon(17),
    stripe: icon(6),
    avalara: icon(5),
    docusign: icon(3),
    rightrev: icon(18),
  };
  const node = (s) =>
    `<button type="button" data-system="${s.key}" aria-pressed="${s.key === "salesforce"}" aria-controls="nu-system-${s.key}">
      <span class="nu-node-icon">${glyph[s.key]}</span><span><b>${s.name}</b><small>${s.badge}</small></span>
      <em class="nu-type nu-type-${s.type}">${g[s.type]}</em></button>`;
  // Connector paths in a 0–100 box: left nodes end at x=30, right nodes start at x=70.
  const y = (i, count) => ((i + 0.5) / count) * 100;
  const lines = [
    ...inputs.map((_, i) => `M30 ${y(i, inputs.length)} C40 ${y(i, inputs.length)},40 50,50 50`),
    ...outputs.map((_, i) => `M70 ${y(i, outputs.length)} C60 ${y(i, outputs.length)},60 50,50 50`),
  ];
  const panel = (s) => `<div class="nu-system" id="nu-system-${s.key}" data-system-panel="${s.key}"${s.key === "salesforce" ? "" : " hidden"}>
      <h3>${s.name} <span class="nu-type nu-type-${s.type}">${g[s.type]}</span></h3>
      <dl>
        <div><dt>${g.connects}</dt><dd>${s.connects}</dd></div>
        <div><dt>${g.data}</dt><dd>${s.data}</dd></div>
        <div><dt>${g.why}</dt><dd>${s.why}</dd></div>
        <div><dt>${g.configure}</dt><dd>${s.configure}</dd></div>
      </dl></div>`;
  return `<section id="integrations" class="rc-ice"><div class="wrap rc-block">
    ${heading(g)}
    <div class="nu-arch">
      <svg class="nu-wires" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${each(lines, (d, i) => `<path d="${d}" data-wire="${[...inputs, ...outputs][i].key}"/>`)}</svg>
      <div class="nu-column" role="group" aria-label="${g.inputs}"><h3>${g.inputs}</h3>${each(inputs, node)}</div>
      <div class="nu-core"><span class="nu-logo-box">${nueLogo(150)}</span><small>${g.core}</small></div>
      <div class="nu-column" role="group" aria-label="${g.outputs}"><h3>${g.outputs}</h3>${each(outputs, node)}</div>
    </div>
    <div class="nu-systems" aria-live="polite">${each(g.systems, panel)}</div>
    <div class="nu-keep">
      <div><h3>${g.keep}</h3><p>${g.keepText}</p></div>
      <div><h3>${g.custom}</h3><p>${g.customText}</p></div>
    </div>
  </div></section>`;
}

export function comparison(c, n, lang) {
  const m = n.comparison;
  return `<section id="comparison" class="wrap rc-block">
    ${heading(m)}
    <div class="nu-table-wrap"><table class="nu-table" role="table">
      <caption class="nu-sr">${m.caption}</caption>
      <thead role="rowgroup"><tr role="row"><th scope="col" role="columnheader">${m.criterion}</th><th scope="col" role="columnheader"><span class="nu-logo-box nu-mini">${nueLogo(70)}</span></th><th scope="col" role="columnheader">${m.rc}</th></tr></thead>
      <tbody role="rowgroup">${each(
        m.rows,
        ([criterion, nue, rc]) =>
          `<tr role="row"><th scope="row" role="rowheader">${criterion}</th><td role="cell" data-label="${m.nue}">${nue}</td><td role="cell" data-label="${m.rc}">${rc}</td></tr>`,
      )}</tbody>
    </table></div>
    <a class="rc-text" href="${href("cpqMigration", lang)}" data-explore="3">${lang === "es" ? "Planifica tu migración de Salesforce CPQ" : "Plan your Salesforce CPQ migration"} ${arrow}</a>
    <a class="rc-text" href="${href("salesforceCpq", lang)}" data-explore="2">${m.cpqLink} ${arrow}</a>
    <div class="nu-fit">
      <div><h3>${m.nueFit}</h3><ul>${each(m.nueFitItems, (t) => `<li>${t}</li>`)}</ul></div>
      <div><h3>${m.rcFit}</h3><ul>${each(m.rcFitItems, (t) => `<li>${t}</li>`)}</ul></div>
    </div>
    <div class="rc-actions nu-compare-actions">
      <a class="rc-outline" href="${href("revenueCloud", lang)}" data-explore="0">${m.explore} ${arrow}</a>
      <a class="pill" href="#contact" data-service="evaluation">${m.talk} ${arrow}</a>
    </div>
  </section>`;
}

export function services(n, lang) {
  const v = n.services;
  const glyphs = [icon(11), icon(7), draw("code"), icon(10)];
  return `<section id="nue-services" class="rc-ice"><div class="wrap rc-block">
    ${heading(v)}
    <div class="nu-services">${each(
      v.items,
      (item, i) => `<article>
      <span class="nu-industry-icon">${glyphs[i]}</span><h3>${item.title}</h3>
      <dl><div><dt>${v.problem}</dt><dd>${item.problem}</dd></div><div><dt>${v.scope}</dt><dd>${item.scope}</dd></div></dl>
      <h4>${v.deliverables}</h4><ul>${each(item.deliverables, (d) => `<li>${d}</li>`)}</ul>
      <a class="rc-text" href="#contact" data-service="${item.key}">${item.cta} ${arrow}</a>
    </article>`,
    )}</div>
    <p class="nu-nearshore">${icon(10)}<span>${v.nearshore}</span></p>
    ${servicesLink(lang, "nue")}
  </div></section>`;
}

export function questions(n) {
  const f = n.faq;
  const sources = f.sources;
  return `<section class="wrap rc-block rc-faq nu-faq" id="questions">
    <div><div class="tag">${f.tag}</div><h2>${f.title}</h2>
      <small>${f.docs}</small>
      ${each(sources, ([title, url]) => `<a ${linkAttrs(url)}>${title} ${arrow}</a>`)}
    </div>
    <div>${each(
      f.groups,
      (group, i) =>
        `<h3>${group}</h3>${each(
          f.items.slice(i * 4, i * 4 + 4),
          ([q, a, url]) =>
            `<details><summary>${q}</summary><p>${a}</p>${url ? `<a class="nu-source" ${linkAttrs(url)}>${new URL(url).hostname.replace("www.", "")}${new URL(url).pathname.replace(/\/$/, "")} ${arrow}</a>` : ""}</details>`,
        )}`,
    )}</div>
  </section>`;
}

export function inquiry(n) {
  const l = n.lead;
  const select = (id, label, options, required) =>
    `<label class="nu-wide">${label}<select name="${id}" id="nu-${id}"${required ? " required" : ""}>
      <option value="">${l.choose}</option>${each(Object.entries(options), ([value, text]) => `<option value="${value}">${text}</option>`)}</select></label>`;
  return `<section id="contact"><div class="wrap rc-block rc-duo">
    <div><div class="tag">${l.tag}</div><h2>${l.title}</h2><p>${l.description}</p>
      <a class="rc-text" href="mailto:info@firstchairservices.com">info@firstchairservices.com ${arrow}</a></div>
    <form class="rc-inquiry nu-inquiry" action="mailto:info@firstchairservices.com" method="post" enctype="text/plain" data-subject="${l.subject}">
      <small>${l.product}</small>
      <label>${l.first}<input name="first" id="nu-first" autocomplete="given-name" required maxlength="60" pattern=".*\\S.*"></label>
      <label>${l.last}<input name="last" id="nu-last" autocomplete="family-name" required maxlength="60" pattern=".*\\S.*"></label>
      <label class="nu-wide">${l.email}<input name="email" id="nu-email" type="email" autocomplete="email" required maxlength="160"></label>
      <label class="nu-wide">${l.company}<input name="company" id="nu-company" autocomplete="organization" required maxlength="100" pattern=".*\\S.*"></label>
      ${select("service", l.need, l.services, true)}
      ${select("platform", l.platform, l.platforms)}
      ${select("model", l.model, l.models)}
      <label class="nu-wide">${l.details}<textarea name="details" id="nu-details" rows="3" maxlength="800"></textarea></label>
      <button class="pill" type="submit">${l.prepare} ${arrow}</button><p class="rc-fine">${l.note}</p>
    </form>
  </div></section>`;
}
