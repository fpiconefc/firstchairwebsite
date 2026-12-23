import { icon, arrow } from "./icons.js";
import { servicesLink } from "./process-link.js";
import { href, external, linkAttrs } from "../config/routes.js";
import {
  deal,
  limits,
  defaults,
  estimate,
  estimateView,
  format,
} from "../client/qtc-model.js";
import { inquiry } from "./cpq.js";
const each = (items, render) => items.map(render).join("");
const money = (n, lang) => format(n, lang, true);
const head = (s) =>
  `<div class="nu-section-head"><div class="tag">${s.tag}</div><h2>${s.title}</h2>${s.description ? `<p>${s.description}</p>` : ""}</div>`;
const radios = (key, labels, label) =>
  `<div class="qt-switch" role="group" aria-label="${label}" data-switch="${key}" hidden>${each(labels, (v, i) => `<button type="button" aria-pressed="${i === 0}" aria-controls="qt-${key}-${i}">${v}</button>`)}</div>`;
const check = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" aria-hidden="true"><path d="m5 12 4 4 10-10"/></svg>`;
const waves = `<svg class="qt-waves" viewBox="0 0 850 640" preserveAspectRatio="none" aria-hidden="true" fill="none" stroke="currentColor">${Array.from({ length: 25 }, (_, i) => `<path d="M0 ${452 + i * 8} C290 ${632 + i * 5} 500 ${-10 + i * 21} 880 ${170 + i * 6}"/>`).join("")}</svg>`;

export function opening(c, q, lang) {
  const h = q.hero;
  return `<section id="home" class="qt-hero"><div class="wrap rc-top">
 <div><nav class="rc-crumb" aria-label="${h.crumbLabel}"><a href="/${lang}/">${h.home}</a> / <span aria-current="page">${h.crumb}</span></nav>
 <div class="tag">${h.tag}</div>
 <h1>${h.title} <span>${h.accent}</span> ${h.end}</h1><p>${h.description}</p>
 <div class="rc-actions"><a class="pill" href="#contact">${c.cta} ${arrow}</a><a href="#assessment" class="rc-outline">${h.start}</a></div></div>
 <div class="qt-visual">${waves}
 <figure class="qt-ledger"><figcaption><strong>${h.example}</strong><span>${h.note}</span></figcaption>
 <ol>${each(h.steps, ([team, label], i) => `<li style="--i:${i}"><i>${icon([2, 4, 6][i])}</i><div><small>${team}</small><b>${label}</b></div><strong>${money(deal.net, lang)}</strong></li>`)}</ol>
 <div class="qt-cleared">${check} ${h.match}</div></figure>
 <a class="rc-text" href="#architecture">${h.story} ${arrow}</a></div>
 </div></section>`;
}

export function operations(q, lang) {
  const t = q.teams,
    f = q.flow;
  return `<section class="wrap rc-block" id="teams">${head(t)}
 ${radios(
   "team",
   t.items.map((r) => r[0]),
   t.title,
 )}
 <div class="qt-teams" aria-live="polite">${each(
   t.items,
   (
     [team, title, text, test],
     i,
   ) => `<article id="qt-team-${i}" aria-label="${team}">
 <div><small>${team} · ${t.problem}</small><h3>${title}</h3><p>${text}</p></div>
 <div><span class="qt-icon">${icon([1, 0, 5, 7][i])}</span><div><h3>${t.fix}</h3><p>${test}</p></div></div></article>`,
 )}</div></section>
 <section id="architecture" class="rc-ice"><div class="wrap rc-block">${head(f)}
 ${radios("workflow", f.labels, f.tag)}
 <div aria-live="polite" class="qt-flows">${each(
   f.labels,
   (title, i) => `<article id="qt-workflow-${i}" class="qt-flow">
 <h3 class="qt-fallback">${title}</h3>
 <ol>${each(f.nodes, ([name, before, after], j) => `<li><div class="qt-track"><span>${icon([2, 3, 4, 5][j])}</span>${j === 3 ? "" : arrow}</div><small>0${j + 1} · ${name}</small><strong>${money(!i && j > 1 ? deal.list : deal.net, lang)}</strong><p>${i ? after : before}</p></li>`)}</ol>
 <div class="qt-variance"><div><b>${f.delta}</b> <strong>${i ? "" : "+"}${money(i ? 0 : deal.list - deal.net, lang)}</strong></div><p>${f.captions[i]}</p></div></article>`,
 )}</div>
 <div class="qt-row"><p class="qt-note">${f.note}</p><a class="rc-text" href="#calculator">${f.calc} ${arrow}</a></div></div></section>`;
}
export function assessment(c, q, lang) {
  const a = q.quiz;
  return `<section id="assessment" class="wrap rc-block rc-duo">
 <div>${head(a)}<details class="qt-how"><summary>${a.logic}</summary><p>${a.note}</p></details><a class="rc-text" href="#calculator">${q.calc.tag} ${arrow}</a></div>
 <div class="qt-panel">
 <form id="qt-quiz" hidden>
 <small data-count></small><progress max="${a.items.length}" aria-label="${a.question}"></progress>
 ${each(
   a.items,
   (
     [area, question, ...rest],
     i,
   ) => `<fieldset hidden><legend tabindex="-1">${question}</legend>
 ${each(rest.slice(0, 3), (text, j) => `<label><input type="radio" id="qt-option-${i}-${j}" name="stage-${i}" value="${j}">${text}</label>`)}</fieldset>`,
 )}
 <div class="qt-row"><button class="rc-outline" data-back type="button">${icon(15)} ${c.previous}</button><button class="pill" data-next type="submit">${c.next}</button></div></form>
 <div id="qt-result" tabindex="-1" hidden><h3>${a.result}</h3>
 <dl>${each(a.items, ([area]) => `<div><dt>${area}</dt><dd></dd></div>`)}</dl>
 <h4>${a.actions}</h4><ol data-priorities></ol><p data-advanced hidden>${a.advanced}</p>
 <label><input type="checkbox" id="qt-share">${a.include}</label>
 <div class="qt-row"><button type="button" class="rc-text" data-review>${a.edit}</button><button type="button" class="rc-text" data-clear>${a.restart}</button></div>
 <a href="#contact" data-interest="review" class="pill">${c.cta} ${arrow}</a></div>
 <noscript><ol>${each(a.items, ([, question]) => `<li>${question}</li>`)}</ol><a href="#contact" class="rc-text">${c.cta}</a></noscript>
 </div></section>`;
}
export function calculator(q, lang) {
  const s = q.calc,
    r = estimateView(estimate(defaults), lang);
  return `<section class="qt-dark" id="calculator"><div class="wrap rc-block">${head(s)}
 <div class="qt-calc"><form id="qt-inputs">
 ${each(limits.slice(0, -1), ([val, max, precision], i) => `<label>${s.fields[i]}<input disabled id="qt-input-${i}" type="text" inputmode="${precision ? "decimal" : "numeric"}" value="${val}" maxlength="12" aria-describedby="qt-limit-${i}"><small id="qt-limit-${i}">0 – ${format(max, lang)}</small></label>`)}
 <label class="qt-range">${s.fields[5]} <output for="qt-input-5">${r.percent}%</output><input disabled id="qt-input-5" type="range" min="0" max="100" step="1" value="${r.percent}"></label>
 <p role="alert" hidden>${s.error}</p><button disabled type="reset" class="rc-text">${icon(7)} ${s.reset}</button></form>
 <div class="qt-totals" aria-live="polite">
 <div class="qt-potential"><span>${s.value}</span><strong data-value>${r.value}</strong></div>
 <dl>${each(s.metrics, (t, i) => `<div><dt>${t}</dt><dd data-metric>${r.metrics[i]}</dd></div>`)}</dl>
 <div class="qt-meter"><i style="width:${r.percent}%"></i></div>
 <div class="qt-key"><span>${s.left}</span><strong data-left>${r.left}</strong></div></div></div>
 <div class="qt-row"><p class="qt-note">${s.note}</p><a href="#contact" class="pill" data-interest="automation">${s.talk} ${arrow}</a></div>
 <details class="qt-how"><summary>${s.method}</summary><p>${s.formula}</p></details>
 </div></section>`;
}
const routes = ["revenueCloud", "nue", "salesforceCpq", "cpqMigration"];
const refs = [
  "https://www.salesforce.com/sales/cpq/quote-to-cash/",
  "https://www.salesforce.com/sales/cpq/end-of-life/",
  "https://www.nue.io/",
];
export function consulting(c, q, lang) {
  const p = q.paths,
    s = q.systems,
    m = q.method,
    w = q.proof,
    f = q.faq;
  return `<section id="platforms" class="wrap rc-block">${head(p)}
 <div class="qt-paths">${each(p.items, ([title, desc, action], i) => `<a id="qt-path-${i}" class="qt-path" href="${href(routes[i], lang)}" data-route="${routes[i]}"><div>${i < 2 ? `<img width="64" height="40" alt="" src="/images/partners/${i ? "nue" : "salesforce"}.svg">` : icon(i === 2 ? 0 : 7)}<h3>${title}</h3></div><p>${desc}</p><span>${action} ${arrow}</span></a>`)}</div></section>
 <section class="rc-ice" id="integrations"><div class="wrap rc-block">${head(s)}
 <div class="nu-table-wrap"><table class="nu-table" role="table"><caption class="nu-sr">${s.title}</caption>
 <thead role="rowgroup"><tr role="row">${each(s.headers, (label) => `<th scope="col" role="columnheader">${label}</th>`)}</tr></thead>
 <tbody role="rowgroup">${each(s.rows, ([name, ...entries]) => `<tr role="row"><th scope="row" role="rowheader">${name}</th>${each(entries, (v, i) => `<td role="cell" data-label="${s.headers[i + 1]}">${v}</td>`)}</tr>`)}</tbody></table></div>
 <a class="rc-text" href="#contact" data-interest="integration">${q.lead.services.integration} ${arrow}</a></div></section>
 <section id="method" class="wrap rc-block rc-duo"><div>${head(m)}<p class="qt-note">${m.scope}</p>${servicesLink(lang, "quoteToCash")}</div>
 <div class="qt-steps">${each(m.items, ([title, body, deliverable], i) => `<details name="method" ${i ? "" : "open"}><summary><b>0${i + 1}</b>${title}</summary><p>${body}</p><strong>${deliverable}</strong></details>`)}</div></section>
 <section class="qt-dark" id="experience"><div class="wrap rc-block"><div><div class="tag">${w.tag}</div><h2>${w.title}</h2><p>${w.text}</p><a class="rc-text" ${linkAttrs(external.appExchange)}>${w.link} ${arrow}</a></div><div class="qt-years"><b>${c.experience.value}</b>${w.years}</div></div></section>
 <section class="wrap rc-block rc-faq nu-faq" id="questions"><div>${head(f)}<small>${f.docs}</small>${each(f.sources, (name, i) => `<a ${linkAttrs(refs[i])}>${name} ${arrow}</a>`)}</div>
 <div>${each(f.items, ([title, body]) => `<details><summary>${title}</summary><p>${body}</p></details>`)}</div></section>
 ${inquiry(q)}`;
}
