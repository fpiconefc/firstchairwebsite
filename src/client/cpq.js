import { mountHeader } from "./header.js";
import {
  SCENARIOS,
  HEALTH,
  HEALTH_PANEL,
  fields,
  initialState,
  parseField,
  crossCheck,
  catalog,
  health,
} from "./cpq-math.js";
import { results, fill, number } from "./cpq-view.js";

const one = (selector, root = document) => root.querySelector(selector);
const all = (selector, root = document) => [
  ...root.querySelectorAll(selector),
];

// Module state survives the in-place language switch.
const state = {
  scenario: "waterfall",
  values: initialState(),
  answers: HEALTH.map(() => null),
  question: 0,
  finished: false,
  summaryIncluded: false,
  capability: 0,
  life: 0,
  system: "crm",
  paused: false,
  step: 0,
};
const sent = new Set();
let lifecycle, copy, lang, liveTimer;

// Same contract as the other solution pages: a CustomEvent plus the dataLayer
// when present. Never send names, emails, companies, free text, simulator
// amounts or health check answers.
function track(event, data = {}) {
  const detail = { event, solution: "salesforce-cpq", language: lang, ...data };
  window.dispatchEvent(new CustomEvent("firstchair:analytics", { detail }));
  window.dataLayer?.push(detail);
}
function trackOnce(event, data, key = event) {
  if (sent.has(key)) return;
  sent.add(key);
  track(event, data);
}
const sourceOf = (el) =>
  el.dataset.talk ||
  el.closest("section")?.id ||
  el.closest("header,footer")?.tagName.toLowerCase();
const start = () =>
  trackOnce("cpq_simulator_start", { scenario: state.scenario });

// ---- Simulator ---------------------------------------------------------------
function render(scenario, announce = false) {
  const view = results(scenario, state.values[scenario], copy.simulator, lang);
  one(`[data-results="${scenario}"]`).innerHTML = view.html;
  const fix = one(`[data-results="${scenario}"] [data-switch-edition]`);
  if (fix) fix.onclick = switchEdition;
  if (scenario === "configuration") lockSupport();
  if (!announce) return;
  // One polite summary after the visitor pauses, not one per keystroke.
  clearTimeout(liveTimer);
  liveTimer = setTimeout(() => {
    const live = one("[data-live]");
    if (live) live.textContent = view.summary;
  }, 700);
}

// Selection rule: from 500 licenses Premium Support is required. The visitor's
// own choice is kept in state and comes back when the rule no longer applies.
function lockSupport() {
  const { licenses, support } = state.values.configuration;
  const required = Number(licenses) >= catalog.premiumFrom;
  const premium = one("#cq-configuration-support-premium");
  const standard = one("#cq-configuration-support-standard");
  const note = one("#cq-configuration-support-note");
  if (!premium || !standard || !note) return;
  standard.disabled = required;
  premium.checked = required || support === "premium";
  standard.checked = !required && support === "standard";
  note.hidden = !required;
  note.textContent = required
    ? fill(copy.simulator.configuration.locked, {
        n: number(catalog.premiumFrom, lang),
      })
    : "";
}

function switchEdition() {
  const enterprise = one("#cq-configuration-edition-enterprise");
  enterprise.checked = true;
  // Same path as choosing the edition by hand, so results and analytics agree.
  enterprise.dispatchEvent(new Event("change"));
  enterprise.focus();
}

function selectScenario(scenario, { focus = false, emit = false, source } = {}) {
  if (!SCENARIOS.includes(scenario)) return;
  const changed = state.scenario !== scenario;
  state.scenario = scenario;
  for (const tab of all("[data-tab]")) {
    const on = tab.dataset.tab === scenario;
    tab.setAttribute("aria-selected", String(on));
    tab.tabIndex = on ? 0 : -1;
    if (on && focus) tab.focus();
  }
  for (const panel of all(".cq-panel"))
    panel.hidden = panel.dataset.model !== scenario;
  if (valid(scenario)) render(scenario);
  if (emit && changed) {
    track("cpq_scenario_change", { scenario, source });
    start();
  }
}

function showError(input, error, scenario, key) {
  const rule = fields[scenario][key];
  const message = one(`#${input.id}-error`);
  if (!message) return;
  if (error) {
    input.setAttribute("aria-invalid", "true");
    message.textContent = fill(
      copy.simulator.errors[error] ?? copy.simulator.errors.number,
      {
        min: number(rule.min, lang),
        max: number(rule.max, lang),
        decimals: rule.decimals,
      },
    );
    message.hidden = false;
  } else {
    input.removeAttribute("aria-invalid");
    message.hidden = true;
  }
}

// Each field keeps its last valid value in state, so results never show NaN
// or a half-typed number; the field explains what to change. Results update
// only while the whole form is valid, including cross-field rules.
function readField(input) {
  const scenario = input.closest("[data-model]").dataset.model;
  const key = input.dataset.field;
  if (input.type === "radio" && !input.checked) return;
  const raw = input.type === "checkbox" ? input.checked : input.value;
  const { value, error } = parseField(scenario, key, raw, lang);
  if (input.type === "text") showError(input, error, scenario, key);
  if (!error) state.values[scenario][key] = value;
  // A cross-field error belongs to the field that has to change.
  const cross = crossCheck(scenario, state.values[scenario]);
  for (const field of Object.keys(fields[scenario])) {
    const el = one(`#cq-${scenario}-${field}`);
    if (!el || el.type !== "text") continue;
    const own = parseField(scenario, field, el.value, lang).error;
    showError(el, own || cross[field] || null, scenario, field);
  }
  const form = input.closest("form");
  one(".nu-invalid", form).hidden = valid(scenario);
}
const valid = (scenario) =>
  !one(`[data-config="${scenario}"] [aria-invalid='true']`);

function writeField(scenario, key, value) {
  const rule = fields[scenario][key];
  if (rule.options) {
    for (const option of rule.options) {
      const radio = one(`#cq-${scenario}-${key}-${option}`);
      radio.disabled = false;
      radio.checked = option === value;
    }
    return one(`#cq-${scenario}-${key}-${value}`);
  }
  const input = one(`#cq-${scenario}-${key}`);
  if (rule.boolean) input.checked = value;
  else input.value = value ?? "";
  return input;
}

function resetScenario(scenario) {
  state.values[scenario] = initialState()[scenario];
  for (const [key, value] of Object.entries(state.values[scenario])) {
    const input = writeField(scenario, key, value);
    if (input.type === "text") readField(input);
  }
  render(scenario);
  one("[data-live]").textContent = copy.simulator.resetDone;
  one(`[data-results="${scenario}"]`).closest(".cq-panel").querySelector("input")?.focus();
}

function mountSimulator() {
  const tabs = all("[data-tab]");
  for (const tab of tabs) {
    tab.onclick = () =>
      selectScenario(tab.dataset.tab, { emit: true, source: "tab" });
    tab.onkeydown = (event) => {
      const i = tabs.indexOf(tab);
      const next = {
        ArrowRight: (i + 1) % tabs.length,
        ArrowLeft: (i - 1 + tabs.length) % tabs.length,
        Home: 0,
        End: tabs.length - 1,
      }[event.key];
      if (next === undefined) return;
      event.preventDefault();
      selectScenario(tabs[next].dataset.tab, {
        focus: true,
        emit: true,
        source: "keyboard",
      });
    };
  }
  for (const form of all("[data-config]"))
    form.onsubmit = (event) => event.preventDefault();
  // Choices come from state (they survive a language switch even while a
  // rule locks them); typed text comes from the field, so a half-typed value
  // and its message are kept.
  for (const scenario of SCENARIOS)
    for (const [key, rule] of Object.entries(fields[scenario]))
      if (rule.options || rule.boolean)
        writeField(scenario, key, state.values[scenario][key]);
  for (const input of all("[data-field]")) {
    if (input.type === "text") readField(input);
    const type = input.type === "text" ? "input" : "change";
    input.addEventListener(type, () => {
      readField(input);
      const scenario = input.closest("[data-model]").dataset.model;
      start();
      if (!valid(scenario)) return;
      render(scenario, true);
      if (scenario === "configuration" && one("[data-status]")?.dataset.status === "valid")
        trackOnce("cpq_configuration_complete", { edition: state.values.configuration.edition });
    });
  }
  for (const button of all("[data-reset]"))
    button.onclick = () => resetScenario(button.dataset.reset);
  for (const scenario of SCENARIOS)
    if (scenario !== state.scenario && valid(scenario)) render(scenario);
  selectScenario(state.scenario);
}

// ---- Hero ----------------------------------------------------------------------
// The quote card builds up step by step: configure, price, discount, approve,
// quote. The static HTML shows the final step for no-JS and reduced motion.
function mountHero(signal) {
  const card = one("[data-quote]");
  const pause = one("[data-pause]", card);
  const live = one("[data-quote-live]", card);
  const steps = copy.hero.steps;
  const show = (step) => {
    card.dataset.step = String(step);
    for (const li of all("[data-qstep]", card)) {
      const n = Number(li.dataset.qstep);
      li.classList.toggle("is-done", n < step);
      li.classList.toggle("is-current", n === step);
      if (n === step) li.setAttribute("aria-current", "step");
      else li.removeAttribute("aria-current");
    }
    for (const row of all("[data-from]", card))
      row.classList.toggle("is-hidden", Number(row.dataset.from) > step);
    const approval = one(".cq-approval strong", card);
    if (approval)
      approval.dataset.state = step >= 4 ? "approved" : "pending";
    live.textContent = fill(copy.hero.step, { n: step, name: steps[step - 1] });
  };
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    pause.hidden = true;
    show(5);
    return;
  }
  const STEP = 1500,
    HOLD = 3500;
  let timer = 0,
    visible = false;
  const tick = () => {
    state.step = state.step >= 5 ? 1 : state.step + 1;
    show(state.step);
    timer = setTimeout(tick, state.step === 5 ? HOLD : STEP);
  };
  const run = () => {
    if (timer || state.paused || !visible) return;
    timer = setTimeout(tick, state.step ? STEP : 400);
  };
  const stop = () => {
    clearTimeout(timer);
    timer = 0;
  };
  const setPaused = (paused) => {
    state.paused = paused;
    pause.setAttribute("aria-pressed", String(paused));
    pause.setAttribute(
      "aria-label",
      paused ? pause.dataset.playLabel : pause.dataset.pauseLabel,
    );
    // Pausing settles on the complete quote, so nothing is left half-built.
    if (paused) {
      stop();
      state.step = 5;
      show(5);
    } else run();
  };
  pause.onclick = () => setPaused(!state.paused);
  if (state.step) show(state.step);
  setPaused(state.paused);
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    visible ? run() : stop();
  });
  observer.observe(card);
  signal.addEventListener("abort", () => {
    observer.disconnect();
    stop();
  });
}

// ---- Tabs shared by capabilities and the contract lifecycle --------------------
function tablist(selector, panelSelector, key, onSelect) {
  const tabs = all(selector);
  const select = (index, focus = false) => {
    state[key] = index;
    tabs.forEach((tab, i) => {
      tab.setAttribute("aria-selected", String(i === index));
      tab.tabIndex = i === index ? 0 : -1;
      if (i === index && focus) tab.focus();
    });
    all(panelSelector).forEach((panel, i) => (panel.hidden = i !== index));
    onSelect?.(index);
  };
  for (const [i, tab] of tabs.entries()) {
    tab.onclick = () => select(i);
    tab.onkeydown = (event) => {
      const vertical = tab.parentElement.getAttribute("aria-orientation") === "vertical";
      const forward = vertical ? ["ArrowDown", "ArrowRight"] : ["ArrowRight", "ArrowDown"];
      const back = vertical ? ["ArrowUp", "ArrowLeft"] : ["ArrowLeft", "ArrowUp"];
      let next;
      if (forward.includes(event.key)) next = (i + 1) % tabs.length;
      else if (back.includes(event.key)) next = (i - 1 + tabs.length) % tabs.length;
      else if (event.key === "Home") next = 0;
      else if (event.key === "End") next = tabs.length - 1;
      if (next === undefined) return;
      event.preventDefault();
      select(next, true);
    };
  }
  select(state[key]);
  return select;
}

// ---- Health check --------------------------------------------------------------
function mountHealth() {
  const h = copy.health;
  const form = one("[data-health-form]");
  const resultsBox = one("[data-health-results]");
  const summary = one("#cq-assessment");
  function setSummaryVisible(visible) {
    state.summaryIncluded = visible;
    summary.disabled = !visible;
    summary.closest("label").hidden = !visible;
    one("[data-summary-done]").hidden = !visible;
  }
  const prev = one("[data-health-prev]");
  const next = one("[data-health-next]");
  const hint = one("[data-health-hint]");
  const total = HEALTH.length;
  const label = (text) => `${text} <svg width="16" height="16" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>`;

  const progress = () => {
    const answered = state.answers.filter((a) => a !== null).length;
    one("[data-progress-text]").textContent = fill(h.progress, {
      n: state.question + 1,
      total,
    });
    const bar = one(".cq-progress-bar");
    bar.setAttribute("aria-valuenow", String(answered));
    bar.setAttribute("aria-valuetext", fill(h.progress, { n: answered, total }));
    one("i", bar).style.width = (answered / total) * 100 + "%";
  };

  const showQuestion = (index, focus = false) => {
    state.question = index;
    for (const fieldset of all("[data-question]"))
      fieldset.hidden = Number(fieldset.dataset.question) !== index;
    prev.disabled = index === 0;
    next.innerHTML = label(index === total - 1 ? next.dataset.finish : next.dataset.next);
    hint.hidden = true;
    progress();
    if (focus) {
      const current = one(`[data-question="${index}"]`);
      (one("input:checked", current) || one("input", current)).focus();
    }
  };

  const showResults = (focus) => {
    const r = health(state.answers);
    if (!r.complete) return;
    state.finished = true;
    form.hidden = true;
    resultsBox.hidden = false;
    for (const key of HEALTH_PANEL) {
      const tile = one(`[data-category="${key}"]`);
      const status = r.categories[key];
      tile.dataset.state = status;
      one("[data-category-status]", tile).textContent = h.status[status];
    }
    const title = one("[data-rec-title]");
    title.textContent = r.preventive ? title.dataset.preventive : title.dataset.default;
    one("[data-recs]").innerHTML = r.recommendations
      .map((key) => `<li data-rec="${key}">${h.recommendations[key]}</li>`)
      .join("");
    if (focus) resultsBox.focus();
    return r;
  };

  for (const input of all("[data-answer]")) {
    input.checked = state.answers[Number(input.dataset.answer)] === Number(input.value);
    input.onchange = () => {
      const i = Number(input.dataset.answer);
      if (state.answers.every((a) => a === null))
        trackOnce("cpq_health_check_start", {}, "health_start");
      state.answers[i] = Number(input.value);
      hint.hidden = true;
      progress();
    };
  }
  prev.onclick = () => showQuestion(Math.max(0, state.question - 1), true);
  next.onclick = () => {
    if (state.answers[state.question] === null) {
      hint.hidden = false;
      one(`[data-question="${state.question}"] input`).focus();
      return;
    }
    if (state.question < total - 1) return showQuestion(state.question + 1, true);
    const r = showResults(true);
    // Only counts and statuses — never the individual answers.
    if (r)
      track("cpq_health_check_complete", {
        priority: Object.values(r.categories).filter((s) => s === "priority").length,
        attention: Object.values(r.categories).filter((s) => s === "attention").length,
      });
  };
  form.onsubmit = (event) => event.preventDefault();
  one("[data-health-restart]").onclick = () => {
    summary.value = "";
    setSummaryVisible(false);
    state.answers = HEALTH.map(() => null);
    state.finished = false;
    sent.delete("health_start");
    for (const input of all("[data-answer]")) input.checked = false;
    resultsBox.hidden = true;
    form.hidden = false;
    showQuestion(0, true);
  };
  one("[data-health-cta]").addEventListener("click", () =>
    track("cpq_health_check_cta_click"),
  );
  // Keep the optional assessment separate from the visitor's own notes.
  // Repeated clicks preserve any edits made to the current summary.
  one("[data-health-summary]").onclick = () => {
    const r = health(state.answers);
    if (!r.complete) return;
    if (summary.disabled || !summary.value.trim()) {
      summary.value = HEALTH_PANEL.map(
        (key) => `- ${h.categories[key]}: ${h.status[r.categories[key]]}`,
      ).join("\n");
    }
    setSummaryVisible(true);
    const service = one("#cq-service");
    if (!service.value) service.value = "health";
  };
  if (state.finished) showResults(false);
  else showQuestion(state.question);
  setSummaryVisible(state.finished && state.summaryIncluded);
}

// ---- Integrations ----------------------------------------------------------------
function selectSystem(key, emit) {
  state.system = key;
  for (const button of all("[data-system]"))
    button.setAttribute("aria-pressed", String(button.dataset.system === key));
  for (const panel of all("[data-system-panel]"))
    panel.hidden = panel.dataset.systemPanel !== key;
  for (const wire of all("[data-wire]"))
    wire.classList.toggle("is-active", wire.dataset.wire === key);
  if (emit) trackOnce("cpq_integration_view", { system: key }, "system:" + key);
}

// Connectors follow the real position of each node, so they stay attached at any width.
function drawWires() {
  const arch = one(".cq-arch");
  const svg = one(".nu-wires", arch);
  if (getComputedStyle(svg).display === "none") return;
  const box = arch.getBoundingClientRect();
  const core = one(".cq-core .nu-logo-box", arch).getBoundingClientRect();
  svg.setAttribute("viewBox", `0 0 ${box.width} ${box.height}`);
  const cy = core.top + core.height / 2 - box.top;
  for (const path of all("[data-wire]", svg)) {
    const node = one(`[data-system="${path.dataset.wire}"]`, arch).getBoundingClientRect();
    const left = node.right <= core.left;
    const x1 = (left ? node.right : node.left) - box.left;
    const y1 = node.top + node.height / 2 - box.top;
    const x2 = (left ? core.left : core.right) - box.left;
    const mid = (x1 + x2) / 2;
    path.setAttribute("d", `M${x1} ${y1} C${mid} ${y1},${mid} ${cy},${x2} ${cy}`);
  }
}

function mountIntegrations(signal) {
  const buttons = all("[data-system]");
  for (const button of buttons) {
    button.onclick = () => selectSystem(button.dataset.system, true);
    button.onkeydown = (event) => {
      const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[event.key];
      if (!step) return;
      event.preventDefault();
      const next = buttons[(buttons.indexOf(button) + step + buttons.length) % buttons.length];
      next.focus();
      selectSystem(next.dataset.system, true);
    };
  }
  selectSystem(state.system, false);
  const arch = one(".cq-arch");
  const observer = new IntersectionObserver(([entry]) =>
    arch.classList.toggle("is-paused", !entry.isIntersecting),
  );
  observer.observe(arch);
  const resize = new ResizeObserver(drawWires);
  resize.observe(arch);
  signal.addEventListener("abort", () => {
    observer.disconnect();
    resize.disconnect();
  });
}

// ---- Contact -----------------------------------------------------------------------
function mountContact() {
  const form = one(".cq-inquiry");
  const service = one("#cq-service");
  for (const link of all('main a[href="#contact"]')) {
    link.addEventListener("click", () => {
      const source = sourceOf(link);
      const choice = link.dataset.service;
      // A soft choice never replaces a service the visitor already picked.
      if (choice && !(link.hasAttribute("data-soft") && service.value))
        service.value = choice;
      if (link.dataset.talk === "services")
        track("cpq_service_cta_click", { service: choice });
    });
  }
  form.addEventListener("input", () => trackOnce("cpq_contact_start"), {
    once: true,
  });
  form.onsubmit = (event) => {
    event.preventDefault();
    track("cpq_contact_submit_attempt", { valid: form.checkValidity() });
    if (!form.reportValidity()) return;
    const body = all("label", form)
      .map((label) => {
        const el = label.control;
        if (el.disabled) return "";
        const value =
          el.tagName === "SELECT"
            ? el.value
              ? el.selectedOptions[0].text
              : ""
            : el.value.trim();
        return value ? label.firstChild.textContent.trim() + ": " + value : "";
      })
      .filter(Boolean)
      .join("\r\n");
    // Opening an email draft is not a received lead: no success message, no conversion.
    location.href = `${form.getAttribute("action")}?subject=${encodeURIComponent(form.dataset.subject)}&body=${encodeURIComponent(body)}`;
  };
}

function mount() {
  lifecycle?.abort();
  lifecycle = new AbortController();
  const { signal } = lifecycle;
  lang = document.documentElement.lang;
  copy = JSON.parse(one("#cq-copy").textContent);
  mountHeader(signal);
  one("[data-year]").textContent = new Date().getFullYear();
  one(".langs").onclick = switchLanguage;
  mountSimulator();
  mountHero(signal);
  tablist("[data-cap]", "[data-cap-panel]", "capability", (i) => {
    if (i) trackOnce("cpq_capability_view", { capability: i }, "cap:" + i);
  });
  tablist("[data-life]", "[data-life-panel]", "life");
  mountHealth();
  mountIntegrations(signal);
  mountContact();
  one("[data-watch]").onclick = (event) => {
    const local = event.currentTarget.getAttribute("href").startsWith("#");
    track("cpq_demo_click", { destination: local ? "simulator" : "youtube" });
    if (local) selectScenario("waterfall");
  };
  for (const link of all("[data-track]"))
    link.addEventListener("click", () => track(link.dataset.track, { source: sourceOf(link) }));
}

// Swap the page for the other language in place, keeping every control's value,
// the open accordions, the selected tabs, the health check answers and the
// visible section.
async function switchLanguage(event) {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  const url = new URL(event.currentTarget.href);
  url.hash = location.hash;
  try {
    const response = await fetch(url, { signal: lifecycle.signal });
    if (!response.ok) throw new Error("Translation unavailable");
    const doc = new DOMParser().parseFromString(await response.text(), "text/html");
    for (const el of all("main [id]:is(input,select,textarea)")) {
      const target = doc.getElementById(el.id);
      if (!target) continue;
      if (el.type === "checkbox" || el.type === "radio") target.checked = el.checked;
      else if (el.dataset.field && el.inputMode === "decimal" && /^\d+[.,]\d{1,2}$/.test(el.value))
        target.value = el.value.replace(/[.,]/, doc.documentElement.lang === "es" ? "," : ".");
      else target.value = el.value;
      if (el.tagName === "TEXTAREA") target.textContent = el.value;
    }
    const open = all("main details").map((d) => d.open);
    const anchor = all("main > section").find((s) => s.getBoundingClientRect().bottom > 110);
    const offset = anchor?.getBoundingClientRect().top;
    for (const node of all(
      'title,meta[name="description"],meta[property],link[rel="canonical"],script[type="application/ld+json"]',
    )) {
      const attr = ["property", "name", "rel", "type"].find((k) => node.hasAttribute(k));
      const match = doc.querySelector(attr ? `${node.localName}[${attr}="${node.getAttribute(attr)}"]` : "title");
      if (match) node.replaceWith(match);
    }
    document.documentElement.lang = doc.documentElement.lang;
    one("#root").replaceWith(doc.querySelector("#root"));
    history.replaceState(null, "", url);
    mount();
    // Results re-render in the new language; accordions keep their state after that.
    all("main details").forEach((d, i) => (d.open = open[i] ?? d.open));
    if (anchor) {
      const same = document.getElementById(anchor.id);
      if (same) scrollTo({ top: scrollY + same.getBoundingClientRect().top - offset, behavior: "instant" });
    }
    one(".langs").focus({ preventScroll: true });
  } catch (error) {
    if (error.name !== "AbortError") location.assign(url);
  }
}

mount();
