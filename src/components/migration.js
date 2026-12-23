import { icon, arrow } from "./icons.js";
import { servicesLink } from "./process-link.js";
import { external, href, linkAttrs } from "../config/routes.js";
import { fields, scenarios, usd } from "../client/migration-model.js";
import { inquiry } from "./cpq.js";

const each = (a, fn) => a.map(fn).join("");
const platforms = ["Revenue Cloud", "Nue.io"];
const routes = ["revenueCloud", "nue"];
const sources = [
  [
    "Salesforce CPQ · End of sale",
    "https://www.salesforce.com/sales/cpq/end-of-life/",
  ],
  [
    "Salesforce · Migration",
    "https://www.salesforce.com/sales/cpq/migrations/",
  ],
  [
    "Salesforce · CPQ & Revenue Cloud",
    "https://help.salesforce.com/s/articleView?id=ind.rev_migration_revenue_differences_from_cpq.htm&language=en_US&type=5",
  ],
  [
    "Salesforce · Coexistence",
    "https://help.salesforce.com/s/articleView?id=ind.rev_cloud_coexistance_cpq_package.htm&language=en_US&type=5",
  ],
  [
    "Nue.io · CPQ migration",
    "https://www.nue.io/resources/articles/salesforce-cpq-nue-migration/",
  ],
  ["Nue.io · API", "https://api-docs.nue.io/query-nue-objects-using-graphql"],
  ["Nue.io · Platform", "https://www.nue.io/"],
];
const labelsEs = [
  "Salesforce · Fin de venta de CPQ",
  "Salesforce · Migración",
  "Salesforce · CPQ y Revenue Cloud",
  "Salesforce · Coexistencia",
  "Nue.io · Migración de CPQ",
  "Nue.io · API",
  "Nue.io · Plataforma",
];
const ref = (i, label = sources[i][0]) =>
  `<a class="rc-text" ${linkAttrs(sources[i][1])}>${label} ${arrow}</a>`;
const heading = (s) =>
  `<div class="nu-section-head"><div class="tag">${s.tag}</div><h2>${s.title}</h2>${s.description ? `<p>${s.description}</p>` : ""}</div>`;
const group = (name, labels, title) =>
  `<div class="mg-buttons" role="group" aria-label="${title}">${each(labels, (l, i) => `<button type="button" data-${name}="${i}" aria-pressed="${i === 0}">${l}</button>`)}</div>`;
const logo = (i) =>
  `<img src="/images/partners/${i ? "nue" : "salesforce"}.svg" width="78" height="46" alt="">`;

export function hero(c, q, lang) {
  const h = q.hero;
  return `<section id="home" class="rc-hero"><div class="wrap rc-top nu-top">
 <div><nav class="rc-crumb" aria-label="${h.crumbLabel}"><a href="/${lang}/">${h.home}</a> / <span aria-current="page">${h.crumb}</span></nav>
 <div class="tag">${h.tag}</div><h1>${h.lead} <span>${h.emphasis.replace("Revenue Cloud", "Revenue&nbsp;Cloud")}</span></h1><p>${h.description}</p>
 <div class="rc-actions"><a class="pill" href="#contact">${c.cta} ${arrow}</a><a class="rc-outline" href="#assessment">${h.start}</a></div></div>
 <div class="mg-console">
 <div class="mg-toolbar"><strong>${h.example}</strong>${group("destination", platforms, h.target)}</div>
 <div class="mg-flow"><div>${logo(0)}<b>Salesforce CPQ</b></div>
 <div class="mg-wire"><span>${icon(7)}</span>FirstChair</div>
 <div>${each(platforms, (p, i) => `<div data-end="${i}" ${i ? "hidden" : ""}>${logo(i)}<b>${p}</b></div>`)}</div></div>
 <div class="mg-checks">${each(h.checks, (v, i) => `<span style="--i:${i}">${v}</span>`)}</div>
 <div class="mg-balance"><div>Salesforce CPQ<b>${usd(12000000, lang)}</b></div><div><span data-target>Revenue Cloud</span><b>${usd(12000000, lang)}</b></div></div>
 <div class="mg-pass"><span>${h.diff}</span><strong>${usd(0, lang)}</strong></div>
 <a class="rc-text" href="#simulator">${h.tryIt} ${arrow}</a></div>
 </div></section>
 <div class="rc-proof"><div class="wrap"><a ${linkAttrs(external.appExchange)}>${icon(9)}${q.trust[0]}</a>${each(q.trust.slice(1), (t, i) => `<span>${icon([11, 7, 10][i])}${t}</span>`)}</div></div>`;
}
export function decision(c, q, lang) {
  const s = q.status,
    a = q.quiz;
  const links = [
    href("salesforceCpq", lang),
    href("salesforceCpq", lang) + "#health-check",
    "#platforms",
  ];
  return `<section class="wrap rc-block" id="status">${heading(s)}${ref(0, s.source)}
 <div class="mg-cards">${each(s.items, ([title, desc, link], i) => `<article>${icon([9, 2, 7][i])}<h3>${title}</h3><p>${desc}</p><a class="rc-text" href="${links[i]}">${link} ${arrow}</a></article>`)}</div></section>
 <section class="rc-ice" id="assessment"><div class="wrap rc-block rc-duo">
 <div>${heading(a)}<p class="mg-note">${a.note}</p><a href="#platforms" class="rc-text">${s.items[2][2]} ${arrow}</a></div>
 <div class="mg-box"><form id="mg-form" hidden>
 <small data-progress></small><progress max="7" aria-label="${a.step}"></progress>
 ${each(a.items, ([question, ...options], i) => `<fieldset hidden><legend tabindex="-1">${question}</legend>${each(options, (opt, j) => `<label><input type="radio" id="mg-${i}-${j}" name="question${i}" value="${j}">${opt}</label>`)}</fieldset>`)}
 <div class="mg-row"><button type="button" class="rc-outline" data-back>${a.back}</button><button class="pill" data-next>${a.next}</button></div></form>
 <div id="mg-result" hidden tabindex="-1"><h3>${a.result}</h3><div aria-live="polite" data-assessment></div>
 <label class="mg-include"><input type="checkbox" id="mg-include">${a.include}</label>
 <div class="mg-row"><a class="pill" data-interest="assessment" href="#contact">${c.cta}</a><button class="rc-text" data-restart>${a.again}</button></div></div>
 <noscript>${each(a.items, ([question]) => `<p>${question}</p>`)}<a class="rc-text" href="#contact">${c.cta}</a></noscript>
 </div></div></section>`;
}

export function destinations(q, lang) {
  const s = q.paths,
    m = q.mapping;
  return `<section id="platforms" class="wrap rc-block">${heading(s)}
 <div class="mg-cards two">${each(platforms, (p, i) => `<article>${logo(i)}<h3>${p}</h3><p>${s.cards[i]}</p><a href="${href(routes[i], lang)}" class="rc-text" data-path="${i}">${s.explore} ${p} ${arrow}</a></article>`)}</div>
 <div class="nu-table-wrap"><table class="nu-table"><caption class="nu-sr">${s.title}</caption><thead><tr>${each([s.criterion, ...platforms], (v) => `<th scope="col">${v}</th>`)}</tr></thead>
 <tbody>${each(s.rows, ([k, ...cells]) => `<tr><th scope="row">${k}</th>${each(cells, (v, i) => `<td data-label="${platforms[i]}">${v}</td>`)}</tr>`)}</tbody></table></div></section>
 <section id="mapping" class="rc-ice"><div class="wrap rc-block">${heading(m)}
 <div class="mg-map">${group(
   "item",
   m.items.map((r) => r[0]),
   m.tag,
 )}
 <div class="mg-box">${group("platform", platforms, q.hero.target)}
 <div aria-live="polite">${each(m.items, ([name, rc, nue, test, risk], i) => `<article data-map="${i}"><h3>${name}</h3>${each([rc, nue], (v, j) => `<p data-tip="${j}"><b>${platforms[j]}</b> · ${v}</p>`)}<div class="mg-test"><small>${m.check}</small><p>${test}</p></div><p><b>${m.risk}</b> · ${risk}</p></article>`)}</div>
 <a href="#simulator" class="rc-text">${q.hero.tryIt} ${arrow}</a></div></div></div></section>`;
}

export function simulator(q) {
  const s = q.sim;
  return `<section id="simulator" class="mg-dark"><div class="wrap rc-block">${heading(s)}
 <div class="mg-box" hidden data-lab>${group("scenario", s.titles, s.tag)}
 <div class="mg-lab"><div>
 ${each(
   scenarios,
   (keys, i) => `<form data-case="${i}" hidden><div class="mg-fields">${each(
     keys,
     (k) => {
       const [min, max, val] = fields[k];
       return `<label>${s.fields[k]}<input id="mg-${i}-${k}" name="${k}" type="number" inputmode="numeric" min="${min}" max="${max}" value="${val}" required><small>${min} – ${max}</small></label>`;
     },
   )}</div><label>${s.rule}<select id="mg-rule-${i}" name="rule">${each(s.rules[i], (v, j) => `<option value="${j}">${v}</option>`)}</select></label>
 <button class="rc-text" type="reset">${icon(7)} ${s.reset}</button></form>`,
 )}</div>
 <div class="mg-report"><div aria-live="polite" data-output></div><p data-note></p></div></div></div>
 <noscript><a href="#sample" class="pill">${q.why.sample}</a></noscript></div></section>`;
}

export function process(q, lang) {
  const s = q.strategy,
    m = q.method;
  return `<section class="wrap rc-block" id="strategy">${heading(s)}
 <div class="mg-plans">${each(
   [s.scopes, s.plans],
   (items, i) => `<div><h3>${i ? s.roll : s.scope}</h3>
 ${each(items, ([name, body, ...steps], j) => `<details name="mg-plan-${i}" ${j ? "" : "open"}><summary>${name}</summary><p>${body}</p>${steps.length ? `<ol class="mg-timeline">${each(steps, (v) => `<li>${v}</li>`)}</ol>` : ""}</details>`)}</div>`,
 )}</div>${ref(1, lang === "es" ? labelsEs[1] : undefined)}</section>
 <section id="method" class="rc-ice"><div class="wrap rc-block rc-duo"><div>${heading(m)}${servicesLink(lang, "cpqMigration")}</div>
 <div>${each(m.items, ([title, ...notes], i) => `<details name="mg-method" ${i ? "" : "open"}><summary><b>0${i + 1}</b>${title}</summary><dl>${each(notes, (v, j) => `<dt>${m.labels[j]}</dt><dd>${v}</dd>`)}</dl></details>`)}</div></div></section>`;
}

export function close(q, lang) {
  const s = q.cost,
    w = q.why,
    f = q.faq;
  return `<section class="wrap rc-block rc-duo" id="estimate"><div>${heading(s)}<strong class="mg-time">${s.time}</strong><p>${s.text}</p>${ref(0, lang === "es" ? labelsEs[0] : undefined)}</div>
 <div class="mg-box"><h3>${s.price}</h3><p>${s.detail}</p><a class="pill" href="#contact" data-interest="estimate">${s.cta} ${arrow}</a></div></section>
 <section id="sample" class="mg-dark"><div class="wrap rc-block rc-duo"><div>${heading(w)}<a class="rc-text" ${linkAttrs(external.appExchange)}>${w.proof} ${arrow}</a></div>
 <div class="mg-box"><small>${w.sample}</small><h3>${w.finding}</h3><strong class="mg-time">+${usd(1890000, lang)}</strong><p>${w.detail}</p><a class="rc-text" data-replay href="#simulator">${w.link} ${arrow}</a></div></div></section>
 <section class="wrap rc-block rc-faq nu-faq" id="questions"><div>${heading(f)}<small>${f.docs}</small>${each(sources, (_, i) => ref(i, lang === "es" ? labelsEs[i] : undefined))}</div><div>${each(f.items, ([question, answer]) => `<details><summary>${question}</summary><p>${answer}</p></details>`)}</div></section>
 ${inquiry(q)}`;
}
