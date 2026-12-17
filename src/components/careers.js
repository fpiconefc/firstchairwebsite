import { icon, arrow } from "./icons.js";
import { roles, team } from "../content/positions.js";
import { routes } from "../config/routes.js";
import { callArt } from "./careers-art.js";

const glyph = (d) =>
  `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${d}"/></svg>`;
const symbols = [
  glyph("M4 5h16v12H4zM2 20h20M9 10l3-2 3 2v3H9z"),
  glyph("M12 3v18M7 21h10M4 6h16M6 6l-4 9q4 4 8 0zm12 0-4 9q4 4 8 0z"),
  glyph("M12 3L1 8l11 5 11-5zM5 10v6q7 6 14 0v-6m3-1v6"),
  icon(18),
  icon(10),
  glyph("M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14"),
];
const heading = (tag, title) =>
  `<div class="tag">${tag}</div><h2>${title}</h2>`;
const general = (j) =>
  `<a href="#apply" class="pill" data-apply="">${j.upload} ${arrow}</a>`;

export function opening(j, lang) {
  return `<section id="home" class="jr-top"><div class="wrap">
<div><nav class="jr-crumb" aria-label="${j.nav}"><a href="/${lang}/">${j.home}</a> / ${j.nav}</nav>
<div class="tag">${j.tag}</div><h1>${j.headline} <span>${j.accent}</span></h1>
<p>${j.intro}</p><div class="jr-actions">${general(j)}<a class="jr-outline" href="#positions">${j.explore} ${arrow}</a></div></div>
${callArt()}</div></section>
<section class="wrap jr-section">${heading(j.why, j.growth)}
<div class="jr-grid">${j.benefits.map(([title, body], i) => `<article><div>${symbols[i]}</div><h3>${title}</h3><p>${body}</p></article>`).join("")}</div></section>`;
}

const apply = (j, r) =>
  `<a class="pill" href="#apply" data-apply="${r.slug}">${j.apply} ${arrow}</a>`;
const meta = (j, r) => [j[r.level], j.remote, j[r.region]].join(" · ");
function detail(j, r, lang, current) {
  const t = r[lang];
  return `<article data-role="${r.slug}" ${current === r.slug ? "" : "hidden"}>
<button class="jr-back link" type="button">${icon(15)} ${j.back}</button>
<div class="tag" tabindex="-1">${j.exampleRole}</div><h3>${r.title}</h3><p>${meta(j, r)} · ${j.full}</p>
<div class="jr-chips">${r.skills.map((s) => `<span>${s}</span>`).join("")}</div>
<div class="jr-actions">${apply(j, r)}<button class="link" data-share data-copied="${j.copied}">${glyph("M8 12a3 3 0 1 0-6 0 3 3 0 1 0 6 0M21 5a3 3 0 1 0-6 0 3 3 0 1 0 6 0M21 19a3 3 0 1 0-6 0 3 3 0 1 0 6 0M8 11l7-5M8 13l7 5")}<span aria-live="polite">${j.share}</span></button></div>
<p>${t.mission}</p>
<h4>${j.work}</h4><ul>${t.work.map((w) => `<li>${w}</li>`).join("")}</ul>
<h4>${j.need}</h4><p>${t.need}</p><h4>${j.plus}</h4><p>${t.plus}</p>
<div class="jr-sticky">${apply(j, r)}</div></article>`;
}
export function board(j, lang, slug) {
  const current = slug || roles[0]?.slug;
  return `<section tabindex="-1" id="positions" class="jr-ice"><div class="wrap jr-section">
${heading(j.open, j.find)}<p class="jr-note">${j.sample}</p>
<div class="jr-browser${slug ? " jr-open" : ""}" data-base="${routes.careers[lang]}" data-other="${routes.careers[lang === "en" ? "es" : "en"]}" data-selected="${slug}">
<div class="jr-toolbar">
<label>${j.search}<input type="search" id="keyword" placeholder="${j.example}"></label>
<button id="toggle-filters" class="jr-outline" aria-expanded="false" aria-controls="filters">${j.filters}</button>
<div id="filters">${["area", "level", "region"].map((key) => `<select id="${key}" aria-label="${j[key]}"><option value="">${j[key]}</option>${[...new Set(roles.map((r) => r[key]))].map((v) => `<option value="${v}">${j[v]}</option>`).join("")}</select>`).join("")}</div></div>
<div class="jr-results"><span role="status">${j.count} (<b id="count">${roles.length}</b>)</span><button class="link" id="clear">${j.reset}</button></div>
<div class="jr-board"><div class="jr-list">
${roles
  .map(
    (
      r,
    ) => `<a href="${routes.careers[lang]}${r.slug}/" data-job="${r.slug}" data-keywords="${r.skills.join(" ")}" data-area="${r.area}" data-level="${r.level}" data-region="${r.region}" aria-current="${current === r.slug}">
<strong>${r.title}</strong><span>${meta(j, r)}</span>${arrow}</a>`,
  )
  .join("")}
<p id="no-match" hidden>${j.empty}</p></div>
<div id="role-details">${roles.map((r) => detail(j, r, lang, current)).join("")}</div></div></div>
<div class="jr-general"><h3>${j.none}</h3>${general(j)}</div></div></section>`;
}

export function people(j) {
  return `<section class="jr-people"><div class="wrap jr-section">
<div class="jr-between"><div>${heading(j.life, j.meet)}</div>
<div><button type="button" aria-label="${j.prev}" data-slide="-1">${icon(15)}</button>
<button type="button" aria-label="${j.next}" data-slide="1">${arrow}</button></div></div>
<div class="jr-track" tabindex="0" role="group" aria-label="${j.life}">${team
    .map(
      (
        [name, role],
        i,
      ) => `<article><div class="jr-avatar" aria-hidden="true">${name
        .split(" ")
        .map((word) => word[0])
        .join("")}</div>
<h3>${name}</h3><strong lang="en">${role}</strong><p>${j.focus[i]}</p></article>`,
    )
    .join("")}</div>
</div></section>
<section class="wrap jr-section">${heading(j.process, j.expect)}<p>${j.stages}</p>
<ol class="jr-steps">${j.steps.map(([title, body], i) => `<li><span aria-hidden="true">0${i + 1}</span><h3>${title}</h3><p>${body}</p></li>`).join("")}</ol></section>`;
}

const regions =
  "AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS XK YE YT ZA ZM ZW".split(
    " ",
  );
export function application(j, lang) {
  const names = new Intl.DisplayNames([lang], { type: "region" });
  const list = regions
    .map((c) => names.of(c))
    .sort((a, b) => a.localeCompare(b, lang));
  const input = (id, attrs, optional = false) =>
    `<label>${j[id]}${optional ? ` (${j.optional})` : ""}<input id="${id}" ${attrs} ${optional ? "" : "required"}></label>`;
  const select = (id, options) =>
    `<label>${j[id]}<select required id="${id}"><option value="">${j.choose}</option>${options.map((s, i) => `<option value="${i}">${s}</option>`).join("")}</select></label>`;
  return `<section tabindex="-1" id="apply" class="jr-dark"><div class="wrap jr-section jr-split">
<div>${heading(j.form, j.join)}
<p>${j.disclaimer}</p><div class="jr-choice"><span>${j.position}</span><strong id="selected" aria-live="polite">${j.general}</strong>
<a href="#positions" class="link">${j.change} ${icon(15)}</a></div></div>
<form class="jr-form" autocomplete="off" id="application">
<label class="jr-wide">${j.position}<select id="position"><option value="">${j.general}</option>${roles.map((r) => `<option value="${r.slug}">${r.title}</option>`).join("")}</select></label>
${input("first", 'autocomplete="given-name"')}${input("last", 'autocomplete="family-name"')}
${input("email", 'type="email" autocomplete="email"')}${input("phone", 'type="tel" autocomplete="tel" placeholder="+…" ', true)}
${input("country", 'list="countries" autocomplete="country-name"')}<datalist id="countries">${list.map((c) => `<option>${c}</option>`).join("")}</datalist>
${input("specialty", 'placeholder="Salesforce Developer"')}
${select("experience", j.years)}${select("english", j.levels)}
<label class="jr-wide">${j.linkedin} (${j.optional})<input id="linkedin" type="url" placeholder="https://www.linkedin.com/in/…"></label>
<div class="jr-wide"><label class="jr-drop">${glyph("M12 16V3m-6 6 6-6 6 6M3 14v6h18v-6")}<b>CV · ${j.drag}</b>
<span>${j.filehint}</span><input id="cv" type="file" accept=".pdf,.doc,.docx" required data-invalid="${j.invalid}" aria-describedby="file-info"></label>
<div id="file-info" aria-live="polite"></div><button class="link" id="remove-file" type="button" hidden>${j.remove}</button></div>
<label class="jr-wide">${j.extra} (${j.optional})<textarea id="extra" rows="3"></textarea></label>
<button class="jr-wide pill" id="review" type="button">${j.review} ${arrow}</button>
<p class="jr-wide" role="status" id="checked" hidden>${j.checked}</p>
</form></div></section>`;
}
export function faq(j) {
  return `<section class="wrap jr-section jr-split" id="questions"><div>${heading(j.ask, j.faq)}</div><div>${j.faqs.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join("")}</div></section>`;
}
