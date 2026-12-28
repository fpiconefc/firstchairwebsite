import { head, waves } from "./services-page.js";
import { href } from "../config/routes.js";
import { icon, arrow } from "./icons.js";
import {
  dimensions,
  requirements,
  products,
  tasks,
  entryPoints,
  records,
} from "../client/managed-model.js";

const each = (items, fn) => items.map(fn).join("");
const money = (value, lang) =>
  String(value).replace(/(\d)(\d{3})$/, lang === "es" ? "$1.$2" : "$1,$2");
export function managedCopy(services, managed) {
  return {
    ...managed,
    hero: { ...services.hero, ...managed.hero, services: services.hero.crumb },
    evidence: services.evidence,
    lead: { ...services.lead, ...managed.lead },
  };
}

function hero(c, s, lang) {
  const h = s.hero;
  const documentRow = (label, amount, note, i) => `<div class="ms-doc">
    <span class="ms-doc-icon">${icon(i ? 5 : 2)}</span>
    <div><strong>${label}</strong><span>${note}</span></div>
    <b><small>USD</small> ${money(amount, lang)}</b></div>`;
  return `<section id="home" class="rc-hero"><div class="wrap rc-top">
    <div><nav class="rc-crumb" aria-label="${h.crumbLabel}"><a href="/${lang}/">${h.home}</a> / <a href="${href("services", lang)}">${h.services}</a> / <span aria-current="page">${h.crumb}</span></nav>
    <div class="tag">${h.tag}</div><h1>${h.title}</h1><p>${h.description}</p>
    <div class="rc-actions"><a href="#contact" class="pill">${c.cta} ${arrow}</a><a class="rc-outline" href="#assessment">${h.start}</a></div></div>
    <div class="sv-visual">${waves}
    <figure class="ms-case"><figcaption><span>${icon(20)} ${h.demo}</span><small>${h.ref}</small></figcaption>
    <div><h2>${h.issue}</h2>
    ${documentRow(h.quote, 9000, h.discount, 0)}
    ${documentRow(h.invoice, 10000, h.missing, 1)}
    <div class="ms-diff"><span>${h.variance}</span><b>+ USD ${money(1000, lang)}</b></div>
    <a href="#workflow" class="rc-text">${h.trace} ${arrow}</a></div></figure></div>
    </div></section>`;
}

function assessment(s, lang) {
  const a = s.assessment;
  return `<section class="rc-ice" id="assessment"><div class="wrap rc-block ms-split">
    <div>${head(a)}<details class="ms-logic"><summary>${a.rule}</summary><p>${a.logic}</p></details></div>
    <div class="ms-sheet"><form id="ms-assessment" hidden>
    <div class="ms-meter"><strong data-step></strong><progress aria-label="${a.step}" max="5" value="1"></progress></div>
    ${each(
      a.questions,
      (
        [question, answers],
        i,
      ) => `<fieldset hidden><legend tabindex="-1">${question}</legend>
    ${each(answers, (answer, j) => `<label><input type="radio" name="${dimensions[i]}" id="ms-q${i}-${j}" value="${j}">${answer}</label>`)}</fieldset>`,
    )}
    <div class="sv-actions"><button type="button" class="rc-outline" data-back>${a.back}</button>
    <button class="pill" type="submit" disabled data-next></button></div></form>
    <div id="ms-result" hidden tabindex="-1">
    <small>${a.reason}</small><h3></h3><p data-advice></p><p data-tasks></p>
    <div class="sv-actions">
    <button class="pill" data-apply>${a.apply} ${arrow}</button>
    <a class="pill" href="#plan" data-plan>${a.plan} ${arrow}</a>
    <a class="pill" href="${href("staffAugmentation", lang)}" data-option="staff">Staff Augmentation ${arrow}</a>
    <a class="pill" href="${href("services", lang)}#project-augmentation" data-option="project">Project Augmentation ${arrow}</a>
    <a class="pill" href="${href("services", lang)}#comparison" data-option="compare">${s.scope.compare} ${arrow}</a>
    </div><div class="sv-actions"><button data-review class="rc-text">${a.review}</button><button data-reset-assessment class="rc-text">${a.reset}</button></div></div>
    <noscript><a href="#contact" class="rc-text">${s.lead.title} ${arrow}</a></noscript></div>
    </div></section>`;
}

function workflow(s, lang) {
  const w = s.workflow;
  return `<section id="workflow" class="wrap rc-block">${head(w)}
    <div class="ms-flow">
    <div class="ms-rail" hidden role="group" aria-label="${w.tag}">
    ${each(w.stages, ([label], i) => `<button type="button" aria-label="0${i + 1} · ${label}" aria-controls="ms-stage-${i}"><b>0${i + 1}</b><span>${label}</span></button>`)}
    </div>
    <div class="ms-sheet">
    <div aria-live="polite" aria-atomic="true">${each(
      w.stages,
      ([label, title, body, output], i) => {
        const data = records(i);
        return `<article id="ms-stage-${i}">
      <small>${w.stage} ${i + 1} / 7 · ${label}</small><h3>${title}</h3>
      <p>${body}</p><div class="ms-records"><strong>${data.test ? w.test : w.live} · USD</strong>
      <dl>${each(w.labels, (key, j) => `<div class="${j === 2 ? (i >= 4 ? "ok" : "warn") : ""}"><dt>${key}</dt><dd>${data.values[j] === null ? w.pending : money(data.values[j], lang)}</dd></div>`)}</dl></div>
      <h4>${w.output}</h4><p>${output}</p></article>`;
      },
    )}</div>
    <div class="sv-actions" hidden><button class="rc-outline" data-prev>${w.back}</button><button class="pill" data-forward>${w.next}</button></div>
    </div></div>
    <p class="sv-note">${w.caption}</p></section>`;
}

function builder(s) {
  const p = s.plan;
  const checks = (
    title,
    group,
    keys,
    labels,
  ) => `<fieldset><legend>${title}</legend><span>${p.multiple}</span>
    <div class="ms-checks">${each(keys, (key, i) => `<label><input type="checkbox" id="ms-${group}-${key}" name="${group}" value="${key}">${labels[i]}</label>`)}</div></fieldset>`;
  return `<section id="plan" class="rc-ice"><div class="wrap rc-block">
    ${each(Object.keys(entryPoints), (key) => `<span class="ms-target" id="support-${key}"></span>`)}
    ${head(p)}<p class="sv-status" role="status" id="ms-status"></p>
    <div class="ms-builder" hidden>
    <form id="ms-plan">
    ${checks(p.products, "products", products, p.platforms)}
    ${checks(p.work, "work", tasks, p.tasks)}
    <div class="ms-fields">${each(p.fields, ([title, values], i) => `<label>${title}<select id="ms-${requirements[i]}" name="${requirements[i]}"><option value="">${p.unknown}</option>${each(values, (v, j) => `<option value="${j}">${v}</option>`)}</select></label>`)}</div>
    <button class="rc-text" type="button" data-plan-reset>${p.reset}</button></form>
    <aside class="ms-sheet"><h3>${p.summary}</h3><div aria-live="polite"><p data-empty>${p.empty}</p><dl></dl></div>
    <button type="button" class="pill" data-request disabled>${p.request}</button><p class="ms-note">${p.notice}</p></aside></div>
    <noscript><a href="#contact" class="rc-text">${s.lead.title} ${arrow}</a></noscript></div></section>`;
}

export function managedContent(c, s, lang) {
  const f = s.scope,
    n = s.start;
  return (
    hero(c, s, lang) +
    `<section class="wrap rc-block" id="scope">${head(f)}
    <ul class="sv-steps">${each(f.items, ([title, text], i) => `<li><span class="sv-icon">${icon([20, 17, 18, 11][i])}</span><h3>${title}</h3><p>${text}</p></li>`)}</ul>
    <p class="sv-note">${f.limit}</p><div class="sv-actions">${f.other}<a class="rc-text" href="${href("staffAugmentation", lang)}">${f.staff} ${arrow}</a><a class="rc-text" href="${href("services", lang)}#comparison">${f.compare} ${arrow}</a></div></section>` +
    assessment(s, lang) +
    workflow(s, lang) +
    builder(s) +
    `<section id="start" class="wrap rc-block">${head(n)}
    <ol class="sv-steps">${each(n.items, ([title, text], i) => `<li><b>0${i + 1}</b><h3>${title}</h3><p>${text}</p></li>`)}</ol>
    <div class="sv-actions"><strong>${n.related}</strong>${each(["revenueCloud", "nue", "salesforceCpq", "cpqMigration", "quoteToCash"], (key) => `<a class="rc-text" data-route="${key}" href="${href(key, lang)}">${c.footer.links[key]} ${arrow}</a>`)}</div></section>`
  );
}
