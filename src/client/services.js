// Services page interactions. Rules live in services-model.js; this file only
// reads the form controls, renders results and moves text into the contact
// form when the visitor asks for it. Nothing is stored in the browser, the
// URL or analytics: state lives in memory and survives only a language switch.
import { mountHeader } from "./header.js";
import { switchLanguage } from "./solution-language.js";
import {
  MODELS,
  ANCHORS,
  QUESTIONS,
  EXAMPLE_TEAM,
  MAX_PEOPLE,
  DEFAULT_COMPARE,
  MOBILE_COMPARE,
  recommend,
  toggleModel,
  parseCount,
  teamTotals,
  finderSummary,
  teamSummary,
  formatFte,
  mergeBlock,
  fill,
} from "./services-model.js";

const one = (s, root = document) => root.querySelector(s);
const all = (s, root = document) => [...root.querySelectorAll(s)];
// In-memory only. `blocks` holds the last summary added to the message so it
// can be refreshed or translated instead of duplicated.
const state = {
  question: 0,
  result: false,
  compare: null,
  blocks: { finder: null, team: null },
  configured: false,
};
let lifecycle, lang, copy, message, modelField;
const sent = new Set();

function pageName() {
  return copy.managed ? "managed-services" : copy.staff ? "staff-augmentation" : "services";
}
function track(event, fields = {}) {
  const detail = { event, page: pageName(), language: lang, ...fields };
  window.dispatchEvent(new CustomEvent("firstchair:analytics", { detail }));
  window.dataLayer?.push(detail);
}
function once(event, fields) {
  if (sent.has(event)) return;
  sent.add(event);
  track(event, fields);
}
const answers = () =>
  QUESTIONS.map((_, i) => one(`input[name="sv-q${i}"]:checked`)?.value);

// ---- Contact form helpers ------------------------------------------------------
function addBlock(key, text) {
  message.value = mergeBlock(message.value, state.blocks[key], text);
  state.blocks[key] = text;
  once("contact_form_started");
}
// After a language switch, a summary that is still unedited in the message
// is replaced by the same summary in the new language.
function translateBlocks() {
  const fresh = { finder: finderText(), team: teamText() };
  for (const key of ["finder", "team"]) {
    const old = state.blocks[key];
    if (!old || !fresh[key]) continue;
    if (message.value.includes(old)) {
      message.value = message.value.replace(old, fresh[key]);
      state.blocks[key] = fresh[key];
    } else state.blocks[key] = null;
  }
}
const finderText = () =>
  state.result ? finderSummary(answers(), copy.finder, copy.names) : "";

// ---- Engagement Model Finder ---------------------------------------------------
function mountFinder() {
  const f = copy.finder,
    form = one("#sv-finder"),
    result = one("#sv-result"),
    sets = all("fieldset", form),
    error = one("#sv-finder-error"),
    next = one("[data-next]", form),
    back = one("[data-back]", form),
    add = one("[data-add]", result),
    status = one("[data-status]", result);
  form.hidden = false;
  const link = (m) => {
    const a = document.createElement("a");
    a.href = copy.detailUrls[m] ?? "#" + ANCHORS[m];
    a.textContent = copy.names[m];
    return a;
  };
  function render() {
    const r = recommend(answers());
    const clear = r.status === "clear";
    one("[data-title]", result).textContent =
      r.status === "clear"
        ? `${f.primary}: ${copy.names[r.primary]}`
        : r.status === "tie"
          ? f.tieTitle
          : f.unsureTitle;
    one("[data-lead]", result).textContent = clear
      ? copy.ideal[r.primary]
      : r.status === "tie"
        ? f.tieText
        : f.unsureText;
    const pair = one("[data-pair]", result);
    pair.hidden = clear;
    pair.replaceChildren(
      ...[r.primary, r.alternative].map((m) => {
        const li = document.createElement("li");
        const strong = document.createElement("strong");
        strong.append(link(m));
        li.append(strong, " " + copy.ideal[m]);
        return li;
      }),
    );
    one("[data-clear]", result).hidden = !clear;
    one("[data-tie]", result).hidden = clear;
    one("[data-orientation]", result).hidden = clear;
    one("[data-tiebreak]", result).textContent = f.tiebreak[r.pair];
    const reasons = one("[data-reasons]", result);
    reasons.replaceChildren(
      ...r.reasons.map(({ question, answer }) => {
        const li = document.createElement("li");
        li.textContent = f.reasons[question][answer];
        return li;
      }),
    );
    const alt = one("[data-alternative]", result);
    alt.replaceChildren(link(r.alternative), " — " + copy.ideal[r.alternative]);
    one("[data-change]", result).textContent = f.changes[r.alternative];
    add.textContent = state.blocks.finder ? f.update : f.add;
    one("[data-managed-service]", result).hidden = !(clear && r.primary === "managedServices");
    const roles = one("[data-staff-roles]", result);
    roles.hidden = !(clear && r.primary === "staffAugmentation");
    return r;
  }
  function show(focus) {
    const n = state.question;
    form.hidden = state.result;
    result.hidden = !state.result;
    sets.forEach((set, i) => (set.hidden = i !== n));
    one("[data-step]", form).textContent = fill(f.step, {
      n: n + 1,
      total: sets.length,
    });
    one("progress", form).value = n + 1;
    next.textContent = n === sets.length - 1 ? f.finish : f.next;
    back.hidden = n === 0;
    error.hidden = true;
    if (state.result) render();
    if (focus) {
      const target = state.result ? result : one("legend", sets[n]);
      target.focus({ preventScroll: true });
      const { top } = target.getBoundingClientRect();
      if (top < 100 || top > innerHeight * 0.6)
        target.scrollIntoView({ behavior: "instant", block: "start" });
    }
  }
  form.addEventListener("change", () => {
    error.hidden = true;
    once("services_finder_started");
  });
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!one(":checked", sets[state.question])) {
      error.hidden = false;
      one("input", sets[state.question]).focus();
      return;
    }
    if (state.question === sets.length - 1) {
      state.result = true;
      track("services_finder_completed", {
        status: recommend(answers()).status,
      });
    } else state.question++;
    show(true);
  });
  back.addEventListener("click", () => {
    if (state.question > 0) state.question--;
    show(true);
  });
  one("[data-review]", result).addEventListener("click", () => {
    state.result = false;
    state.question = 0;
    show(true);
  });
  one("[data-restart]", result).addEventListener("click", () => {
    form.reset();
    state.result = false;
    state.question = 0;
    status.textContent = "";
    show(true);
  });
  one("[data-compare]", result).addEventListener("click", () => {
    const r = recommend(answers());
    state.compare = MODELS.filter((m) => m === r.primary || m === r.alternative);
    renderComparison(copy.compare.fromFinder);
    track("services_comparison_changed", { source: "finder", count: 2 });
  });
  add.addEventListener("click", () => {
    const r = recommend(answers());
    addBlock("finder", finderText());
    modelField.value = r.status === "clear" ? r.primary : "help";
    add.textContent = f.update;
    status.textContent = f.added;
    track("services_summary_added", { source: "finder" });
  });
  show(false);
}

// ---- Comparison ------------------------------------------------------------------
function renderComparison(note) {
  const selected = state.compare;
  for (const box of all(".sv-picker input"))
    box.checked = selected.includes(box.value);
  for (const cell of all(".sv-table [data-model]"))
    cell.hidden = !selected.includes(cell.dataset.model);
  one(".sv-table").dataset.count = selected.length;
  if (note !== undefined) one("#sv-compare-status").textContent = note;
}
function mountComparison() {
  const picker = one(".sv-picker");
  picker.hidden = false;
  state.compare ??= matchMedia("(max-width: 760px)").matches
    ? [...MOBILE_COMPARE]
    : [...DEFAULT_COMPARE];
  picker.addEventListener("change", (e) => {
    const box = e.target;
    const next = toggleModel(state.compare, box.value, box.checked);
    state.compare = next.selected;
    renderComparison(
      next.refused
        ? copy.compare.min
        : fill(copy.compare.count, { n: next.selected.length }),
    );
    if (next.refused) box.focus();
    else
      track("services_comparison_changed", {
        source: "picker",
        count: next.selected.length,
      });
  });
  one("[data-restore]", picker).addEventListener("click", () => {
    state.compare = [...DEFAULT_COMPARE];
    renderComparison(fill(copy.compare.count, { n: MODELS.length }));
    track("services_comparison_changed", { source: "restore", count: 4 });
  });
  renderComparison();
}

// ---- Team Builder ------------------------------------------------------------------
const counts = () => copy.team.roles.map((_, i) => one(`#sv-count-${i}`));
const dedications = () => copy.team.roles.map((_, i) => one(`#sv-ded-${i}`));
function readTeam() {
  const parsed = counts().map((input) => parseCount(input.value));
  const team = parsed.map((p, i) => ({
    count: p.value ?? 0,
    dedication: dedications()[i].value,
    ...(copy.staff ? {level: Number(one("#sa-level-"+i).value),focus: one("#sa-focus-"+i).value} : {}),
  }));
  return { parsed, team, valid: parsed.every((p) => !p.error) };
}
const teamOptions = () => ({
  technology: one("#sv-team-technology").value,
  duration: one("#sv-team-duration").value,
  model: one("#sv-team-model").value,
});
function teamText() {
  const { team, valid } = readTeam();
  if (!valid || !teamTotals(team).people) return "";
  return teamSummary(team, teamOptions(), copy.team, copy.names, copy.locale);
}
function mountTeam(extension) {
  const t = copy.team,
    box = one(".sv-team"),
    form = one("#sv-team"),
    summary = one(".sv-team-summary"),
    status = one("[data-team-status]", summary),
    request = one("[data-request]", summary);
  box.hidden = false;
  function render() {
    const { parsed, team, valid } = readTeam();
    parsed.forEach((p, i) => {
      const input = counts()[i],
        error = one(`#sv-count-error-${i}`);
      input.setAttribute("aria-invalid", String(!!p.error));
      error.hidden = !p.error;
      error.textContent = p.error ? t.errors[p.error] : "";
      const row = input.closest(".sv-role");
      one('[data-step="-1"]', row).disabled = !p.error && p.value === 0;
      one('[data-step="1"]', row).disabled = !p.error && p.value >= MAX_PEOPLE;
    });
    extension?.rows(team, parsed);
    const totals = teamTotals(team);
    one("[data-people]", summary).textContent = totals.people;
    one("[data-fte]", summary).textContent =
      totals.fte === null ? t.tbd : formatFte(totals.fte, copy.locale);
    one("[data-fte-pending]", summary).hidden = totals.fte !== null;
    const lines = one("[data-lines]", summary);
    if (totals.people && valid) {
      const text = teamSummary(
        team,
        teamOptions(),
        t,
        copy.names,
        copy.locale,
      ).split("\n");
      const list = document.createElement("ul");
      list.append(
        ...text.slice(1).map((line) => {
          const li = document.createElement("li");
          li.textContent = line.replace(/^- /, "");
          return li;
        }),
      );
      lines.replaceChildren(list);
    } else {
      const p = document.createElement("p");
      p.textContent = valid ? t.empty : t.fixErrors;
      lines.replaceChildren(p);
    }
    request.textContent = state.blocks.team ? t.update : t.request;
    if (valid && totals.people && state.touched && !state.configured) {
      state.configured = true;
      track("services_team_configured");
    }
  }
  form.addEventListener("input", () => {
    state.touched = true;
    render();
  });
  form.addEventListener("change", () => {
    state.touched = true;
    render();
  });
  form.addEventListener("submit", (e) => e.preventDefault());
  form.addEventListener("click", (e) => {
    const step = e.target.closest("[data-step]");
    if (!step) return;
    const input = one(`#${step.getAttribute("aria-controls")}`);
    const current = parseCount(input.value).value ?? 0;
    input.value = Math.min(
      MAX_PEOPLE,
      Math.max(0, current + Number(step.dataset.step)),
    );
    state.touched = true;
    render();
    // Keep focus on a usable control when a button reaches its limit.
    if (step.disabled && input.offsetParent) input.focus();
  });
  one("[data-example]", form).addEventListener("click", () => {
    if (extension) extension.example();
    else {
      counts().forEach((input, i) => (input.value = EXAMPLE_TEAM[i]));
      dedications().forEach((select) => (select.value = "100"));
    }
    state.touched = true;
    status.textContent = "";
    render();
  });
  one("[data-reset]", form).addEventListener("click", () => {
    form.reset();
    extension?.reset();
    status.textContent = "";
    render();
  });
  one("[data-edit]", summary).addEventListener("click", () =>
    (extension ? extension.edit() : counts()[0].focus()),
  );
  request.addEventListener("click", () => {
    const { team, valid, parsed } = readTeam();
    if (!valid) {
      status.textContent = t.fixErrors;
      counts()[parsed.findIndex((p) => p.error)].focus();
      return;
    }
    if (!teamTotals(team).people) {
      status.textContent = t.needPeople;
      return;
    }
    const options = teamOptions();
    if (extension) {
      if (!extension.transfer(team, options, teamText())) return;
      once("contact_form_started");
      state.blocks.team = teamText();
    } else addBlock("team", teamText());
    // Keep a model only when the visitor chose one; never infer it.
    if (options.model) modelField.value = options.model;
    if (!extension && options.technology !== "tbd")
      one("#sv-technology").value = options.technology;
    request.textContent = t.update;
    status.textContent = t.added;
    track("services_summary_added", { source: "team" });
    if (extension) extension.contact();
  });
  render();
}

// ---- Contact ---------------------------------------------------------------------------
function compose(form) {
  return all("label", form)
    .flatMap((label) => {
      const field = label.control;
      if (!field || field.disabled) return [];
      const name = label.firstChild.textContent.trim();
      const value =
        field.localName === "select"
          ? field.selectedOptions[0].text
          : field.value.trim();
      if (!value) return [];
      return field === message ? [`${name}:`, value] : [`${name}: ${value}`];
    })
    .join("\r\n");
}
function mountContact() {
  const l = copy.lead,
    form = one("#sv-contact"),
    status = one("[data-contact-status]", form),
    invalid = one("[data-invalid]", form),
    copyButton = one("[data-copy]", form);
  for (const link of all('a[href="#contact"]')) {
    link.addEventListener("click", () => {
      if (link.dataset.model) modelField.value = link.dataset.model;
      track("talk_to_expert_click", {
        source: link.closest("section")?.id || "navigation",
      });
    });
  }
  for (const link of all("[data-route]"))
    link.addEventListener("click", () =>
      track("services_solution_selected", { destination: link.dataset.route }),
    );
  form.addEventListener("input", () => {
    invalid.hidden = form.checkValidity() || invalid.hidden;
    once("contact_form_started");
  });
  // Native validation stops the submit event, so explain it when a field is invalid.
  form.addEventListener("invalid", () => (invalid.hidden = false), true);
  copyButton.hidden = !navigator.clipboard;
  copyButton.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(compose(form));
      status.textContent = l.copied;
      track("services_message_copied");
    } catch {
      status.textContent = l.copyFail;
      message.focus();
    }
  });
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!form.checkValidity()) {
      invalid.hidden = false;
      form.reportValidity();
      return;
    }
    invalid.hidden = true;
    track("email_draft_requested", { source: pageName() });
    location.href = `${form.getAttribute("action")}?subject=${encodeURIComponent(form.dataset.subject)}&body=${encodeURIComponent(compose(form))}`;
  });
}

let staffTools, managedTools;
function mount() {
  lifecycle?.abort();
  lifecycle = new AbortController();
  lang = document.documentElement.lang;
  copy = JSON.parse(one("#sv-copy").textContent);
  message = one("#sv-message");
  modelField = one("#sv-model");
  mountHeader(lifecycle.signal);
  one("[data-year]").textContent = new Date().getFullYear();
  one(".langs").addEventListener(
    "click",
    (e) => switchLanguage(e, lifecycle.signal, mount),
    { signal: lifecycle.signal },
  );
  if (copy.managed) {
    managedTools({copy, state, track});
  } else if (copy.staff) {
    const extension = staffTools({copy, state, track, signal: lifecycle.signal});
    mountTeam(extension);
  } else {
    translateBlocks();
    mountFinder();
    mountComparison();
    mountTeam();
  }
  mountContact();
}
if (document.querySelector(".ms")) {
  ({managedTools} = await import("./managed.js"));
} else if (document.querySelector(".sa")) {
  ({staffTools} = await import("./staff.js"));
}
mount();
