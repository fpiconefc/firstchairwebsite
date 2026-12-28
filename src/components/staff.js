import { readFileSync } from "node:fs";
import { icon, arrow } from "./icons.js";
import { head, waves, teamBuilder } from "./services-page.js";
import { href } from "../config/routes.js";
import { order } from "../client/staff-model.js";
const map = readFileSync(new URL("./americas.svg", import.meta.url), "utf8");
const each = (a, f) => a.map(f).join("");
const symbols = [11, 2, 17, 0, 9, 21, 19, 18, 1, 6];
const platformKeys = [
  "revenueCloud",
  "nue",
  "salesforceCpq",
  null,
  "sales-cloud",
  "experience-cloud",
  "agentforce",
];
const routeForRole = [
  null,
  "quoteToCash",
  null,
  null,
  null,
  null,
  null,
  "revenueCloud",
  "salesforceCpq",
  "nue",
];

export function staffCopy(s, a) {
  return {
    ...a,
    hero: { ...s.hero, ...a.hero, services: s.hero.crumb },
    lead: { ...s.lead, ...a.lead },
    team: {
      ...s.team,
      ...a.team,
      roles: a.roles.map((r) => r[0]),
      outputs: a.roles.map((r) => r[3]),
      hints: a.roles.map((r) => r[2]),
      technologies: { ...s.team.technologies, ...a.team.technologies },
    },
    evidence: { ...s.evidence, ...a.evidence },
  };
}
function hero(c, s, lang) {
  const h = s.hero;
  const diagram = `<svg class="sa-wires" aria-hidden="true" viewBox="0 0 100 240" preserveAspectRatio="none">
 <path d="M0 40 C68 40 32 120 100 120M0 120 C68 120 32 200 100 200M0 200 C68 200 32 40 100 40"/>
 ${[40, 120, 200].map((y, i) => `<path data-wire="${i}" d="M0 ${[200, 40, 120][i]} C68 ${[200, 40, 120][i]} 32 ${y} 100 ${y}"/>`).join("")}</svg>`;
  return `<section class="sv-hero" id="home">
 ${each(["revenueCloud", "nue", "salesforceCpq", "cpqMigration", "quoteToCash"], (k) => `<span class="sa-origin" id="focus-${k}"></span>`)}
 <div class="wrap rc-top"><div>
 <nav class="rc-crumb" aria-label="${h.crumbLabel}"><a href="/${lang}/">${h.home}</a> / <a href="${href("services", lang)}">${h.services}</a> / <span aria-current="page">${h.crumb}</span></nav>
 <div class="tag">${h.tag}</div><h1>${h.title.replace(h.accent, `<span>${h.accent}</span>`)}</h1><p>${h.description}</p>
 <div class="rc-actions"><a class="pill" href="#contact">${c.cta} ${arrow}</a><a class="rc-outline" href="#roles">${h.start}</a></div></div>
 <div class="sv-visual">${waves}
 <figure class="sa-network"><figcaption>${h.example}<small>${h.task}</small></figcaption>
 <div class="sa-grid"><b>${h.teams[0]}</b><b>${h.teams[1]}</b>
 <div class="sa-left">${each(h.sample, (label, i) => `<div>${icon([0, 21, 18][i])}${label}</div>`)}</div>
 ${diagram}
 <div class="sa-right">${each([2, 0, 7], (role, i) => `<button type="button" disabled data-node="${i}" aria-pressed="${i === 0}" aria-controls="sa-task">${s.team.roles[role]}</button>`)}</div>
 </div>
 <div id="sa-task" aria-live="polite">${each(h.tasks, (t, i) => `<span ${i ? "hidden" : ""}>${t}</span>`)}</div>
 </figure><div class="sa-shared">${each(h.shared, (t) => `<span>${t}</span>`)}</div></div>
 </div></section>`;
}
function explorer(s, lang) {
  const e = s.explore;
  return `<section id="roles" class="rc-ice"><div class="wrap rc-block">${head(e)}
 <div class="sa-explorer">
 <div class="sa-options" hidden>
 <label class="sa-mobile">${e.select}<select id="sa-select">${each(order, (i) => `<option value="${i}">${s.roles[i][0]}</option>`)}</select></label>
 <div class="sa-desktop" role="group" aria-label="${e.select}">${each(order, (i) => `<button type="button" data-role="${i}" aria-controls="sa-panel-${i}">${icon(symbols[i])}<span>${s.roles[i][0]}</span>${arrow}</button>`)}</div></div>
 <div class="sa-panels">${each(order, (i) => {
   const [name, desc, skills, output, withWhom] = s.roles[i],
     key = routeForRole[i];
   return `<article class="sa-sheet" id="sa-panel-${i}">
 <div class="sa-profile-head"><span class="sv-icon">${icon(symbols[i])}</span><h3>${name}</h3></div>
 <p class="sa-intro">${desc}</p><dl>${each([skills, output, withWhom], (v, j) => `<div><dt>${[e.skills, e.output, e.with][j]}</dt><dd>${v}</dd></div>`)}</dl>
 ${key ? `<a class="rc-text" href="${href(key, lang)}">${s.team.technologies[key]} ${arrow}</a>` : ""}
 <div class="sv-actions" data-enhance hidden><a class="pill" href="#contact" data-profile="${i}">${e.ask} ${arrow}</a>
 <button class="rc-outline" type="button" data-add-role="${i}">+ ${e.add}</button></div>
 <div class="sa-feedback" role="status"></div>
 </article>`;
 })}</div></div><a class="rc-text" href="#role-finder">${e.help} ${arrow}</a></div></section>`;
}
function tech(s, lang) {
  const t = s.tech;
  return `<section id="expertise" class="wrap rc-block">${head(t)}
 <div class="sa-tech">${each(t.items, ([name, copy], i) => {
   const dest = platformKeys[i];
   const url = !dest
     ? "#roles"
     : i < 3
       ? href(dest, lang)
       : `/${lang}/#${dest}`;
   return `<a href="${url}" ${!dest ? "data-jump-dev" : ""}><h3>${i < 2 ? `<img src="/images/partners/${i ? "nue" : "salesforce"}.svg" alt="" width="56" height="38">` : icon([0, 0, 1, 11, 18, 17, 16][i])}${name} ${arrow}</h3><p>${copy}</p></a>`;
 })}</div>
 <div class="sv-actions"><a href="${href("cpqMigration", lang)}" class="rc-text">${t.migration} ${arrow}</a><a href="${href("quoteToCash", lang)}" class="rc-text">${t.process} ${arrow}</a></div></section>`;
}
function finder(s) {
  const f = s.find;
  return `<section class="sv-dark" id="role-finder"><div class="wrap rc-block sv-finder">
 <div>${head(f)}<details class="sv-how"><summary>${f.how}</summary><p>${f.logic}</p></details></div>
 <div class="sv-panel">
 <noscript><a href="#contact" class="rc-text">${s.explore.help} ${arrow}</a></noscript>
 <form id="sv-finder" hidden><div class="sv-progress"><small data-progress></small><progress max="5" aria-label="${f.step}"></progress></div>
 ${each(
   f.questions,
   ([q, options], i) => `<fieldset hidden><legend tabindex="-1">${q}</legend>
 ${each(i === 4 ? [...s.team.roles, ...options] : options, (label, j) => `<label class="sv-option"><input id="sa-q${i}-${j}" type="${i === 4 ? "checkbox" : "radio"}" name="sa-q${i}" value="${j}">${label}</label>`)}</fieldset>`,
 )}
 <div class="sv-actions"><button type="button" class="rc-text" data-prev>${icon(15)}${f.back}</button><button type="submit" class="pill" data-next>${f.next}</button></div></form>
 <div id="sv-result" hidden tabindex="-1"><div data-result></div><div class="sv-actions"><button type="button" class="rc-text" data-review>${f.review}</button><button type="button" class="rc-text" data-reset-finder>${f.reset}</button></div></div></div>
 </div></section>`;
}
export function staffContent(c, s, lang, names) {
  const f = s.fit,
    n = s.near,
    p = s.steps;
  return (
    hero(c, s, lang) +
    `<section id="fit" class="wrap rc-block">${head(f)}
 <div class="sa-fit">${each(f.items, ([title, body], i) => `<article><span class="sv-icon">${icon([11, 21, 9, 7][i])}</span><h3>${title}</h3><p>${body}</p></article>`)}</div>
 <div class="sa-alt"><a class="rc-text" href="${href("managedServices",lang)}">${lang === "es" ? "¿Prefieres delegar el soporte continuo? Explora el soporte gestionado" : "Want us to run ongoing support? Explore Managed Services"} ${arrow}</a></div>
 <div class="sa-alt">${f.other} <a class="rc-text" href="${href("services", lang)}#project-augmentation">${f.link} ${arrow}</a></div></section>` +
    explorer(s, lang) +
    tech(s, lang) +
    finder(s) +
    teamBuilder(s, names) +
    `<section id="onboarding" class="rc-ice"><div class="wrap rc-block rc-duo"><div>${head(p)}</div>
 <ol>${each(p.items, ([title, body], i) => `<li><span>0${i + 1}</span><div><h3>${title}</h3><p>${body}</p></div></li>`)}</ol></div></section>
 <section id="nearshore" class="wrap rc-block rc-duo">
 <div class="sa-map">${map.replace("{{label}}", n.map).replace(
   "<!-- markers -->",
   [
     [123, 81],
     [360, 428],
     [237, 221],
     [409, 381],
     [317, 351],
     [308, 423],
   ]
     .map(
       ([x, y]) =>
         `<circle cx="${x}" cy="${y}" r="8" fill="#ffc607" stroke="#113e62" stroke-width="3"/>`,
     )
     .join(""),
 )}</div>
 <div>${head(n)}${each(n.items, ([h, t]) => `<h3>${h}</h3><p>${t}</p>`)}</div></section>`
  );
}
