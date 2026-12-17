import { mountHeader } from "./header.js";
import { MODELS, fields, initialState, parseField } from "./nue-math.js";
import { results, fill, number } from "./nue-view.js";

const one = (selector, root = document) => root.querySelector(selector);
const all = (selector, root = document) => [
  ...root.querySelectorAll(selector),
];

// Module state survives the in-place language switch.
const state = {
  model: "credits",
  values: initialState(),
  system: "salesforce",
  paused: false,
  elapsed: 0,
};
const sent = new Set();
let lifecycle, copy, lang, liveTimer;

// Same contract as Revenue Cloud: a CustomEvent plus the dataLayer when present.
// Never send names, emails, companies, free text or simulator amounts.
function track(event, data = {}) {
  const detail = { event, solution: "nue", language: lang, ...data };
  window.dispatchEvent(new CustomEvent("firstchair:analytics", { detail }));
  window.dataLayer?.push(detail);
}
function trackOnce(event, data, key = event) {
  if (sent.has(key)) return;
  sent.add(key);
  track(event, data);
}
const start = () => trackOnce("simulator_started", { model: state.model });

function render(model, announce = false) {
  const view = results(model, state.values[model], copy, lang);
  one(`[data-results="${model}"]`).innerHTML = view.html;
  if (!announce) return;
  // One polite summary after the visitor pauses, not one per keystroke.
  clearTimeout(liveTimer);
  liveTimer = setTimeout(() => {
    const live = one("[data-live]");
    if (live) live.textContent = view.summary;
  }, 700);
}

function selectModel(model, { focus = false, emit = false, source } = {}) {
  if (!MODELS.includes(model)) return;
  state.model = model;
  for (const tab of all("[data-tab]")) {
    const on = tab.dataset.tab === model;
    tab.setAttribute("aria-selected", String(on));
    tab.tabIndex = on ? 0 : -1;
    if (on && focus) tab.focus();
  }
  for (const panel of all(".nu-panel"))
    panel.hidden = panel.dataset.model !== model;
  render(model);
  if (emit) {
    track("pricing_model_selected", { model, source });
    start();
  }
}

function readField(input) {
  const model = input.closest("[data-model]").dataset.model;
  const key = input.dataset.field;
  const rule = fields[model][key];
  const raw = input.type === "checkbox" ? input.checked : input.value;
  const { value, error } = parseField(model, key, raw);
  const message = one(`#${input.id}-error`);
  if (error) {
    input.setAttribute("aria-invalid", "true");
    message.textContent = fill(copy.errors[error] ?? copy.errors.number, {
      min: number(rule.min, lang),
      max: number(rule.max, lang),
      decimals: rule.decimals,
    });
    message.hidden = false;
  } else {
    input.removeAttribute("aria-invalid");
    if (message) message.hidden = true;
    state.values[model][key] = value;
    const range = input.parentElement.querySelector(`[data-range="${key}"]`);
    if (range) range.value = value;
  }
  const form = input.closest("form");
  one(".nu-invalid", form).hidden = !one("[aria-invalid='true']", form);
}

function resetSimulator() {
  state.values = initialState();
  for (const model of MODELS)
    for (const [key, rule] of Object.entries(fields[model])) {
      const input = one(`#nu-${model}-${key}`);
      if (rule.boolean) input.checked = rule.value;
      else input.value = rule.value;
      readField(input);
    }
  render(state.model);
  one("[data-live]").textContent = copy.resetDone;
  track("simulator_reset", { model: state.model });
}

function mountSimulator() {
  const tabs = all("[data-tab]");
  for (const tab of tabs) {
    tab.onclick = () => selectModel(tab.dataset.tab, { emit: true, source: "tab" });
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
      selectModel(tabs[next].dataset.tab, { focus: true, emit: true, source: "keyboard" });
    };
  }
  for (const form of all("[data-config]")) form.onsubmit = (e) => e.preventDefault();
  for (const input of all("[data-field]")) {
    readField(input);
    input.addEventListener(input.type === "checkbox" ? "change" : "input", () => {
      readField(input);
      render(state.model, true);
      start();
      if (input.dataset.field === "rollover")
        track("rollover_toggled", { rollover: input.checked ? "on" : "off" });
    });
  }
  for (const range of all("[data-range]")) {
    range.oninput = () => {
      const input = range.parentElement.querySelector("[data-field]");
      input.value = range.value;
      input.dispatchEvent(new Event("input"));
    };
  }
  one("[data-reset]").onclick = resetSimulator;
  for (const link of all("[data-scenario]"))
    link.addEventListener("click", () =>
      selectModel(link.dataset.scenario, {
        emit: true,
        source: link.closest("section")?.id,
      }),
    );
  selectModel(state.model);
}

// Hero: a fictional plan consumes 12,500 credits against 10,000 included.
// The static HTML already shows the final state for no-JS and reduced motion.
function mountHero(signal) {
  const card = one("[data-hero]");
  const pause = one("[data-pause]", card);
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    pause.hidden = true;
    return;
  }
  const plan = 120000,
    included = 10000,
    consumed = 12500,
    rate = 20; // cents per credit
  const locale = lang === "es" ? "es-AR" : "en-US";
  const count = new Intl.NumberFormat(locale);
  const usd = new Intl.NumberFormat(locale, { style: "currency", currency: "USD" });
  const out = (key) => one(`[data-hv="${key}"]`, card);
  const fillBar = one(".nu-fill", card),
    extraBar = one(".nu-extra", card),
    status = one("[data-hv-state]", card);
  const DURATION = 5200,
    HOLD = 3400;
  let raf = 0,
    origin = 0,
    visible = false;
  function draw(progress) {
    const used = Math.round((consumed * progress) / 50) * 50;
    const extra = Math.max(0, used - included);
    const charges = extra * rate;
    out("consumed").textContent = count.format(used);
    out("additional").textContent = count.format(extra);
    out("overage").textContent = usd.format(charges / 100);
    out("total").textContent = usd.format((plan + charges) / 100);
    fillBar.style.width = (Math.min(used, included) / consumed) * 100 + "%";
    extraBar.style.width = (extra / consumed) * 100 + "%";
    const over = extra > 0;
    status.classList.toggle("is-within", !over);
    one("b", status).textContent = over ? status.dataset.over : status.dataset.within;
  }
  function frame(now) {
    if (!origin) origin = now - state.elapsed;
    state.elapsed = (now - origin) % (DURATION + HOLD);
    const t = Math.min(1, state.elapsed / DURATION);
    draw(1 - Math.pow(1 - t, 2));
    raf = requestAnimationFrame(frame);
  }
  const run = () => {
    if (raf || state.paused || !visible) return;
    origin = 0;
    raf = requestAnimationFrame(frame);
  };
  const stop = () => {
    cancelAnimationFrame(raf);
    raf = 0;
  };
  const setPaused = (paused) => {
    state.paused = paused;
    pause.setAttribute("aria-pressed", String(paused));
    pause.setAttribute("aria-label", paused ? pause.dataset.playLabel : pause.dataset.pauseLabel);
    paused ? stop() : run();
  };
  pause.onclick = () => setPaused(!state.paused);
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

function selectSystem(key, emit) {
  state.system = key;
  for (const button of all("[data-system]"))
    button.setAttribute("aria-pressed", String(button.dataset.system === key));
  for (const panel of all("[data-system-panel]"))
    panel.hidden = panel.dataset.systemPanel !== key;
  for (const wire of all("[data-wire]"))
    wire.classList.toggle("is-active", wire.dataset.wire === key);
  if (emit) track("integration_selected", { system: key });
}

// Connectors follow the real position of each node, so they stay attached at any width.
function drawWires() {
  const arch = one(".nu-arch");
  const svg = one(".nu-wires", arch);
  if (getComputedStyle(svg).display === "none") return;
  const box = arch.getBoundingClientRect();
  const core = one(".nu-core .nu-logo-box", arch).getBoundingClientRect();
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
  const arch = one(".nu-arch");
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

function mountComparison(signal) {
  const observer = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return;
      trackOnce("comparison_viewed");
      observer.disconnect();
    },
    { threshold: 0.25 },
  );
  if (!sent.has("comparison_viewed")) observer.observe(one(".nu-table"));
  signal.addEventListener("abort", () => observer.disconnect());
}

function openCapability(id) {
  const details = id && one(`details[id="${id}"]`);
  if (details) details.open = true;
}

function mountContact() {
  const form = one(".nu-inquiry");
  const service = one("#nu-service");
  for (const link of all('a[href="#contact"]')) {
    link.addEventListener("click", () => {
      const source = link.closest("section,header,footer")?.id || link.closest("header,footer")?.tagName.toLowerCase();
      const choice = link.dataset.service;
      // A soft choice never replaces a service the visitor already picked.
      if (choice && !(link.hasAttribute("data-soft") && service.value)) {
        service.value = choice;
        track("solution_service_selected", { service: choice, source });
      }
      if (link.hasAttribute("data-from-simulator")) one("#nu-model").value = state.model;
      track("talk_to_expert_click", { source });
    });
  }
  service.onchange = () =>
    track("solution_service_selected", { service: service.value, source: "form" });
  form.addEventListener("input", () => trackOnce("contact_form_started"), { once: true });
  form.onsubmit = (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const body = all("label", form)
      .map((label) => {
        const el = label.control;
        const value = el.tagName === "SELECT" ? (el.value ? el.selectedOptions[0].text : "") : el.value.trim();
        return value ? label.firstChild.textContent.trim() + ": " + value : "";
      })
      .filter(Boolean)
      .join("\r\n");
    // Opening a draft is not a submitted lead: no success message is shown.
    track("email_draft_requested", { service: service.value || "unspecified" });
    location.href = `${form.getAttribute("action")}?subject=${encodeURIComponent(form.dataset.subject)}&body=${encodeURIComponent(body)}`;
  };
}

function mount() {
  lifecycle?.abort();
  lifecycle = new AbortController();
  const { signal } = lifecycle;
  lang = document.documentElement.lang;
  copy = JSON.parse(one("#nu-copy").textContent);
  mountHeader(signal);
  one("[data-year]").textContent = new Date().getFullYear();
  one(".langs").onclick = switchLanguage;
  mountSimulator();
  mountHero(signal);
  mountIntegrations(signal);
  mountComparison(signal);
  mountContact();
  one("[data-watch]").onclick = (event) => {
    const local = event.currentTarget.getAttribute("href").startsWith("#");
    track("view_demo_click", { destination: local ? "simulator" : "youtube" });
    if (local) selectModel("credits");
  };
  for (const link of all("a[data-open]"))
    link.addEventListener("click", () => openCapability(link.getAttribute("href").slice(1)));
  for (const details of all("[data-capability]"))
    details.addEventListener("toggle", () => {
      if (details.open)
        trackOnce("capability_expanded", { module: details.id }, "capability:" + details.id);
    });
  openCapability(decodeURIComponent(location.hash.slice(1)));
}

// Swap the page for the other language in place, keeping every control's value,
// the open accordions, the selected tab and system, and the visible section.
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
      if (el.type === "checkbox") target.checked = el.checked;
      else if (el.tagName === "SELECT") target.value = el.value;
      else target.setAttribute("value", el.value), (target.value = el.value);
      if (el.tagName === "TEXTAREA") target.textContent = el.value;
    }
    const open = all("main details").map((d) => d.open);
    doc.querySelectorAll("main details").forEach((d, i) => (d.open = open[i]));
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
