// Services page sections. Every model fact comes from `s.models.items`
// (src/content/services-*.json) and every model name from the site copy, so
// the models, the Finder, the comparison and the forms never disagree.
import { icon, arrow } from "./icons.js";
import { href, external, linkAttrs } from "../config/routes.js";
import {
  MODELS,
  ANCHORS,
  QUESTIONS,
  DEDICATIONS,
  fill,
} from "../client/services-model.js";

const each = (items, render) => items.map(render).join("");
export const head = (s, id) =>
  `<div class="nu-section-head"><div class="tag">${s.tag}</div><h2${id ? ` id="${id}"` : ""}>${s.title}</h2>${s.description ? `<p>${s.description}</p>` : ""}</div>`;
const modelIcons = [0, 2, 19, 20];
const symbol = (model) => icon(modelIcons[MODELS.indexOf(model)]);
export const modelNames = (c) =>
  Object.fromEntries(MODELS.map((m) => [m, c.footer.links[m]]));

export const waves = `<svg class="sv-waves" viewBox="0 0 850 640" preserveAspectRatio="none" aria-hidden="true" fill="none" stroke="currentColor">${Array.from({ length: 22 }, (_, i) => `<path d="M0 ${430 + i * 9} C260 ${620 + i * 4} 520 ${10 + i * 20} 880 ${150 + i * 7}"/>`).join("")}</svg>`;

export function opening(c, s, lang, names) {
  const h = s.hero,
    f = h.figure;
  const rows = each(MODELS, (m) => {
    const [client, firstchair, lead] = f.rows[m];
    const mark = (side) =>
      lead === side ? `<em class="sv-lead">${f.lead}</em>` : "";
    return `<li class="sv-lane" data-lead="${lead}">
   <strong><span class="sv-icon">${symbol(m)}</span>${names[m]}</strong>
   <div class="sv-side"><small>${f.client}</small><p>${client}</p>${mark("client")}</div>
   <div class="sv-side sv-fc"><small>${f.firstchair}</small><p>${firstchair}</p>${mark("firstchair")}</div>
   ${lead === "shared" ? `<em class="sv-lead sv-shared">${f.shared}</em>` : ""}</li>`;
  });
  return `<section id="home" class="sv-hero"><div class="wrap rc-top">
 <div><nav class="rc-crumb" aria-label="${h.crumbLabel}"><a href="/${lang}/">${h.home}</a> / <span aria-current="page">${h.crumb}</span></nav>
 <div class="tag">${h.tag}</div>
 <h1>${h.title}</h1><p>${h.description}</p>
 <div class="rc-actions"><a class="pill" href="#contact">${c.cta} ${arrow}</a><a href="#finder" class="rc-outline">${h.start}</a></div></div>
 <div class="sv-visual">${waves}
 <figure class="sv-split"><figcaption><strong>${f.title}</strong><span>${f.goal}</span></figcaption>
 <ul>${rows}</ul></figure></div>
 </div></section>`;
}

export function models(c, s, names, lang) {
  const m = s.models,
    l = m.labels;
  const cards = each(MODELS, (key) => {
    const x = m.items[key],
      id = ANCHORS[key];
    return `<article id="${id}" class="sv-model" aria-labelledby="${id}-title">
  <header><span class="sv-icon">${symbol(key)}</span><div><h3 id="${id}-title">${names[key]}</h3><p>${x.summary}</p></div></header>
  <div class="sv-model-grid">
   <div><h4>${l.fits}</h4><ul>${each(x.fits, (t) => `<li>${t}</li>`)}</ul></div>
   <div><h4>${l.another}</h4><p>${x.another}</p><a class="rc-text" href="#${ANCHORS[x.anotherModel]}">${fill(l.see, { model: names[x.anotherModel] })} ${arrow}</a></div>
   <div class="sv-resp"><h4>${l.responsibilities}</h4><dl><div><dt>${l.client}</dt><dd>${x.client}</dd></div><div><dt>${l.firstchair}</dt><dd>${x.firstchair}</dd></div></dl></div>
   <div><h4>${l.deliverable}</h4><p>${x.deliverable}</p><h4>${l.limit}</h4><p>${x.limit}</p></div>
  </div>
  <div class="sv-example"><h4>${l.example}</h4><p>${x.example}</p></div>
  <a class="pill" href="#contact" data-model="${key}">${fill(l.ask, { model: names[key] })} ${arrow}</a>
  ${key === "managedServices" ? `<div><a class="rc-text" href="${href(key, lang)}">${lang === "es" ? "Explora el soporte gestionado" : "Explore managed support"} ${arrow}</a></div>` : ""}
  ${key === "staffAugmentation" ? `<div><a class="rc-text" href="${href(key, lang)}">${lang === "es" ? "Explora los perfiles Salesforce" : "Explore Salesforce roles"} ${arrow}</a></div>` : ""}
 </article>`;
  });
  return `<section id="models" class="wrap rc-block">${head(m)}
 <nav class="sv-jump" aria-label="${m.jump}">${each(MODELS, (k) => `<a href="#${ANCHORS[k]}"><span class="sv-icon">${symbol(k)}</span>${names[k]}</a>`)}</nav>
 <div class="sv-models">${cards}</div></section>`;
}

export function finder(s, names, lang) {
  const f = s.finder;
  const guide = `<table class="sv-guide"><caption class="nu-sr">${f.guideTitle}</caption>
 <thead><tr>${each(f.guideHead, (t) => `<th scope="col">${t}</th>`)}</tr></thead>
 <tbody>${each(MODELS, (m) => `<tr><th scope="row"><a href="#${ANCHORS[m]}">${names[m]}</a></th><td data-label="${f.guideHead[1]}">${f.guide[m][0]}</td><td data-label="${f.guideHead[2]}">${f.guide[m][1]}</td></tr>`)}</tbody></table>`;
  return `<section id="finder" class="sv-dark"><div class="wrap rc-block sv-finder">
 <div>${head(f)}
 <details class="sv-how"><summary>${f.rules}</summary><p>${f.rulesText}</p><h3>${f.guideTitle}</h3>${guide}</details></div>
 <div class="sv-panel">
 <noscript><p>${f.noscript}</p><a class="rc-text" href="#comparison">${s.compare.title} ${arrow}</a></noscript>
 <form id="sv-finder" hidden novalidate>
  <div class="sv-progress"><small data-step></small><progress max="${QUESTIONS.length}" value="1" aria-label="${f.tag}"></progress></div>
  ${each(
    QUESTIONS,
    (q, i) => `<fieldset data-question="${i}" hidden><legend tabindex="-1">${f.questions[i].title}</legend>
  ${each(Object.keys(q.options), (value) => `<label class="sv-option"><input type="radio" id="sv-q${i}-${value}" name="sv-q${i}" value="${value}"><span>${f.questions[i].options[value]}</span></label>`)}</fieldset>`,
  )}
  <p class="sv-error" id="sv-finder-error" role="alert" hidden>${f.required}</p>
  <div class="sv-row"><button type="button" class="rc-outline" data-back>${icon(15)} ${f.back}</button><button type="submit" class="pill" data-next>${f.next}</button></div>
 </form>
 <div id="sv-result" tabindex="-1" hidden>
  <small>${f.result}</small>
  <h3 data-title></h3>
  <p data-lead></p>
  <ul class="sv-pair" data-pair hidden></ul>
  <div data-clear>
   <h4>${f.why}</h4><ul data-reasons></ul>
   <h4>${f.alternative}</h4><p data-alternative></p>
   <h4>${f.change}</h4><p data-change></p>
  </div>
  <div data-tie hidden><h4>${f.tieQuestion}</h4><p data-tiebreak></p></div>
  <div class="sv-actions">
   <a data-managed-plan hidden class="rc-text" href="${href("managedServices", lang)}#plan">${lang === "es" ? "Configura tu plan de soporte" : "Build your support plan"} ${arrow}</a>
   <a data-staff-roles hidden class="rc-text" href="${href("staffAugmentation", lang)}">${lang === "es" ? "Explora perfiles" : "Explore roles"} ${arrow}</a>
   <a href="#comparison" class="rc-outline" data-compare>${icon(17)} ${f.compare}</a>
   <button type="button" class="pill" data-add>${f.add}</button>
  </div>
  <a href="#contact" class="rc-text" data-model="help" data-orientation hidden>${f.orientation} ${arrow}</a>
  <p class="sv-status" role="status" data-status></p>
  <div class="sv-row"><button type="button" class="rc-text" data-review>${f.review}</button><button type="button" class="rc-text" data-restart>${f.restart}</button></div>
 </div>
 </div></div></section>`;
}

export function comparison(s, names) {
  const k = s.compare,
    items = s.models.items,
    ask = s.models.labels.ask;
  const agreed = ["scope", "continuity"];
  const rows = each(
    Object.keys(k.rows),
    (row) => `<tr><th scope="row">${k.rows[row]}${agreed.includes(row) ? ` <span class="sv-agreed">${k.agreed}</span>` : ""}</th>${each(MODELS, (m) => `<td data-model="${m}" data-label="${names[m]}">${items[m][row]}</td>`)}</tr>`,
  );
  return `<section id="comparison" class="rc-ice"><div class="wrap rc-block">${head(k)}
 <fieldset class="sv-picker" hidden><legend>${k.legend}</legend>
  <div>${each(MODELS, (m) => `<label><input type="checkbox" id="sv-compare-${m}" value="${m}" checked aria-describedby="sv-compare-status">${names[m]}</label>`)}</div>
  <button type="button" class="rc-text" data-restore>${icon(7)} ${k.restore}</button>
 </fieldset>
 <p class="sv-status" id="sv-compare-status" role="status"></p>
 <div class="sv-table-wrap"><table class="sv-table">
 <caption class="nu-sr">${k.caption}</caption>
 <thead><tr><th scope="col">${k.criterion}</th>${each(MODELS, (m) => `<th scope="col" data-model="${m}"><a href="#${ANCHORS[m]}">${names[m]}</a></th>`)}</tr></thead>
 <tbody>${rows}</tbody>
 <tfoot><tr><th scope="row"><span class="nu-sr">${k.choose}</span></th>${each(MODELS, (m) => `<td data-model="${m}"><a class="rc-text" href="#contact" data-model="${m}">${fill(ask, { model: names[m] })} ${arrow}</a></td>`)}</tr></tfoot>
 </table></div>
 <p class="sv-note">${k.agreedNote}</p>
 </div></section>`;
}

export function teamBuilder(s, names) {
  const t = s.team;
  const select = (id, label, options, value) =>
    `<label>${label}<select id="${id}">${each(Object.entries(options), ([v, text]) => `<option value="${v}"${v === value ? " selected" : ""}>${text}</option>`)}</select></label>`;
  const roles = each(
    t.roles,
    (_, i) => `<div class="sv-role" data-index="${i}">
   <div class="sv-role-name"><strong id="sv-role-${i}">${t.roles[i]}</strong><small>${t.hints[i]}</small></div>
   <div class="sv-qty" role="group" aria-labelledby="sv-role-${i}">
    <button type="button" data-step="-1" aria-label="${fill(t.less, { role: t.roles[i] })}" aria-controls="sv-count-${i}">−</button>
    <input id="sv-count-${i}" type="text" inputmode="numeric" autocomplete="off" maxlength="3" value="0" aria-label="${t.quantity} · ${t.roles[i]}" aria-describedby="sv-count-error-${i}">
    <button type="button" data-step="1" aria-label="${fill(t.more, { role: t.roles[i] })}" aria-controls="sv-count-${i}">+</button>
   </div>
   <label class="sv-ded"><span class="nu-sr">${t.dedication} · ${t.roles[i]}</span><select id="sv-ded-${i}">${each(DEDICATIONS, (d) => `<option value="${d}"${d === "100" ? " selected" : ""}>${d === "tbd" ? t.tbd : d + "%"}</option>`)}</select></label>
   ${s.roles ? `<div class="sa-config">
   ${select("sa-level-"+i,t.level,t.levels,"0")}
   ${select("sa-focus-"+i,t.focus,t.technologies,"tbd")}</div>`:""}
   <p class="sv-error" id="sv-count-error-${i}" hidden></p>
  </div>`,
  );
  return `<section id="team-builder"><div class="wrap rc-block">${head(t)}
 <noscript><p class="sv-note">${t.noscript}</p><ul class="sv-role-list">${each(t.roles, (_, i) => `<li><strong>${t.roles[i]}</strong> — ${t.hints[i]}</li>`)}</ul><a class="rc-text" href="#contact">${t.general} ${arrow}</a></noscript>
 <div class="sv-team" hidden>
 <form id="sv-team" novalidate>
  <div class="sv-team-tools"><button type="button" class="rc-outline" data-example>${icon(19)} ${t.example}</button><button type="button" class="rc-text" data-reset>${icon(7)} ${t.reset}</button><p>${t.exampleHint}</p></div>
  <fieldset class="sv-roles"><legend>${t.profiles}</legend>
   <div class="sv-roles-head" aria-hidden="true"><span></span><span>${t.quantity}</span><span>${t.dedication}</span></div>
   ${roles}
   ${s.roles ? `<label class="sa-insert"><span>${t.show}</span><select id="sa-insert"><option value="">${t.choose}</option>${each(t.roles,(role,i)=>`<option value="${i}">${role}</option>`)}</select></label>`:""}
  </fieldset>
  <fieldset class="sv-team-options"><legend>${t.options}</legend>
   ${select("sv-team-technology", t.technology, t.technologies, "tbd")}
   ${select("sv-team-duration", t.duration, t.durations, "tbd")}
   ${s.roles ? '<input type="hidden" id="sv-team-model" value="staffAugmentation">' : select("sv-team-model", t.model, { "": t.decide, ...names }, "")}
  </fieldset>
 </form>
 <aside class="sv-team-summary" aria-labelledby="sv-team-title">
  <h3 id="sv-team-title">${t.summary}</h3>
  <dl class="sv-totals"><div><dt>${t.people}</dt><dd data-people>0</dd></div><div><dt>${t.fte}</dt><dd data-fte>0</dd></div></dl>
  <p class="sv-help">${t.fteHelp}</p>
  <p class="sv-help" data-fte-pending hidden>${t.ftePending}</p>
  <div class="sv-lines" data-lines aria-live="polite"><p>${t.empty}</p></div>
  <div class="sv-actions"><button type="button" class="pill" data-request>${t.request}</button><button type="button" class="rc-text" data-edit>${icon(3)} ${t.edit}</button></div>
  <p class="sv-status" role="status" data-team-status></p>
  <a class="rc-text" href="#contact">${t.general} ${arrow}</a>
  <p class="sv-note">${t.note}</p>
 </aside>
 </div></div></section>`;
}

export function nearshore(s) {
  const n = s.nearshore;
  const icons = [6, 10, 19, 17];
  return `<section id="nearshore" class="rc-ice"><div class="wrap rc-block">${head(n)}
 <ul class="sv-nearshore">${each(n.items, ([title, text], i) => `<li><span class="sv-icon">${icon(icons[i])}</span><h3>${title}</h3><p>${text}</p></li>`)}</ul>
 <p class="sv-note">${n.note}</p></div></section>`;
}

export function experience(c, s, lang) {
  const p = s.platforms,
    st = s.start;
  const groups = [
    ["revenueCloud", "nue", "salesforceCpq"],
    ["cpqMigration"],
    ["quoteToCash"],
  ];
  const mark = (key) =>
    key === "revenueCloud" || key === "nue"
      ? `<img width="56" height="36" alt="" src="/images/partners/${key === "nue" ? "nue" : "salesforce"}.svg">`
      : `<span class="sv-icon">${icon({ salesforceCpq: 0, cpqMigration: 7, quoteToCash: 5 }[key])}</span>`;
  return `<section id="salesforce" class="wrap rc-block">${head(p)}
 <div class="sv-platforms">${each(groups, (keys, g) => `<div><h3>${p.groups[g]}</h3>${each(keys, (key) => `<a href="${href(key, lang)}" data-route="${key}">${mark(key)}<span><strong>${c.footer.links[key]}</strong><span>${p.items[key]}</span></span>${arrow}</a>`)}</div>`)}</div></section>
 <section id="start" class="sv-start"><div class="wrap rc-block">${head(st)}
 <ol class="sv-steps">${each(st.items, ([title, text], i) => `<li><b>0${i + 1}</b><h3>${title}</h3><p>${text}</p></li>`)}</ol>
 <a class="pill" href="#contact">${c.cta} ${arrow}</a></div></section>`;
}

export function evidence(c, s, lang) {
  const e = s.evidence;
  const links = [
    `href="${href("revenueCloud", lang)}"`,
    linkAttrs(external.appExchange),
    linkAttrs(href("careers", lang)),
  ];
  return `<section id="evidence" class="sv-dark"><div class="wrap rc-block">
 <div class="nu-section-head"><div class="tag">${e.tag}</div><h2>${e.title}</h2></div>
 <ul class="sv-evidence">${each(e.items, ([value, text, action], i) => `<li><strong>${value}</strong><p>${text}</p><a class="rc-text" ${links[i]}>${action} ${arrow}</a></li>`)}</ul>
 <p class="sv-note">${e.note}</p></div></section>`;
}

export function questions(s) {
  const f = s.faq;
  return `<section class="wrap rc-block rc-faq nu-faq" id="questions"><div>${head(f)}</div>
 <div>${each(f.items, ([title, body]) => `<details><summary>${title}</summary><p>${body}</p></details>`)}</div></section>`;
}

function contactFields(s,names){
  const {lead:l,team:t}=s;
  return s.plan ? `<input id="sv-model" type="hidden" value="managedServices">
  <label class="nu-wide" id="ms-block" hidden>${l.config}<textarea name="plan" id="ms-summary" rows="8" disabled></textarea></label>
  <button type="button" class="rc-text" id="ms-remove" hidden>${l.clear}</button>` : `${s.roles ? `<input id="sv-model" type="hidden" value="staffAugmentation">
  <label class="nu-wide">${l.role}<select id="sa-profile" name="role"><option value="">${t.tbd}</option>${each(t.roles,(r,i)=>`<option value="${i}">${r}</option>`)}<option value="multi">${l.multi}</option></select></label>
  <label>${t.level}<select id="sa-rank" name="level">${each(t.levels,(r,i)=>`<option value="${i}">${r}</option>`)}</select></label>
  <label>${l.amount}<input id="sa-people" name="quantity" type="number" min="1" step="1" inputmode="numeric" placeholder="${t.tbd}"></label>
  <label class="nu-wide">${t.duration}<select id="sa-duration" name="duration">${each(Object.entries(t.durations),([v,r])=>`<option value="${v}">${r}</option>`)}</select></label>` :
  `<label class="nu-wide">${l.model}<select name="model" id="sv-model"><option value="help">${l.help}</option>${each(MODELS, (m) => `<option value="${m}">${names[m]}</option>`)}</select></label>`}
  <label class="nu-wide">${l.technology}<select name="technology" id="sv-technology">${each(Object.entries(t.technologies), ([v, text]) => `<option value="${v}">${text}</option>`)}</select></label>
  `;
}

export function contact(s, names) {
  const l = s.lead;
  return `<section id="contact"><div class="wrap rc-block rc-duo">
 <div><div class="tag">${l.tag}</div><h2>${l.title}</h2><p>${l.description}</p>
  <p class="sv-direct">${l.direct} <a href="mailto:info@firstchairservices.com">info@firstchairservices.com</a></p></div>
 <form class="rc-inquiry nu-inquiry sv-inquiry" id="sv-contact" action="mailto:info@firstchairservices.com" method="post" enctype="text/plain" data-subject="${l.subject}">
  <label class="nu-wide">${l.name}<input name="name" id="sv-name" autocomplete="name" required maxlength="120" pattern=".*\\S.*"></label>
  <label class="nu-wide">${l.email}<input name="email" id="sv-email" type="email" autocomplete="email" required maxlength="160"></label>
  <label class="nu-wide">${l.company}<input name="company" id="sv-company" autocomplete="organization" required maxlength="100" pattern=".*\\S.*"></label>
  ${contactFields(s,names)}
  ${s.roles ? `<label class="nu-wide" hidden id="sa-block">${l.config}<textarea id="sa-summary" name="team" rows="6"></textarea></label><button class="rc-text" type="button" id="sa-remove" hidden>${l.clear}</button>` : ""}
  <label class="nu-wide">${l.message}<textarea name="message" id="sv-message" rows="8" maxlength="3000" aria-describedby="sv-message-hint"></textarea></label>
  <small id="sv-message-hint">${l.messageHint}</small>
  <p class="sv-error" role="alert" data-invalid hidden>${l.invalid}</p>
  <div class="sv-actions"><button class="pill" type="submit">${l.submit} ${arrow}</button><button class="rc-outline" type="button" data-copy hidden>${icon(2)} ${l.copy}</button></div>
  <p class="rc-fine">${l.note}</p>
  <p class="sv-status" role="status" data-contact-status></p>
 </form>
 </div></section>`;
}
