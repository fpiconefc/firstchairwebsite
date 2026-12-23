import { mountHeader } from "./header.js";
import { assess, compare, scenarios, usd } from "./migration-model.js";
const one = (s, root = document) => root.querySelector(s);
const all = (s, root = document) => [...root.querySelectorAll(s)];
let lang, copy, lifecycle;
const state = {
  question: 0,
  done: false,
  scenario: 0,
  platform: 0,
  destination: 0,
  item: 0,
};
const sent = new Set();
function track(event, data = {}) {
  const detail = {
    event,
    solution: "salesforce-cpq-migration",
    language: lang,
    ...data,
  };
  window.dispatchEvent(new CustomEvent("firstchair:analytics", { detail }));
  window.dataLayer?.push(detail);
}
function once(event, data, key = event) {
  if (sent.has(key)) return;
  sent.add(key);
  track(event, data);
}
function select(key, index) {
  state[key] = index;
  all(`[data-${key}]`).forEach((b, i) =>
    b.setAttribute("aria-pressed", String(i === index)),
  );
  const panel = {
    scenario: "case",
    item: "map",
    platform: "tip",
    destination: "end",
  }[key];
  all(`[data-${panel}]`).forEach(
    (p) => (p.hidden = Number(p.dataset[panel]) !== index),
  );
  if (key === "destination")
    one("[data-target]").textContent = platforms[index];
  if (key === "scenario") render();
}
const platforms = ["Revenue Cloud", "Nue.io"];
function controls() {
  for (const key of ["destination", "item", "platform", "scenario"]) {
    select(key, state[key]);
    const buttons = all(`[data-${key}]`);
    buttons.forEach((b, i) => {
      b.onclick = () => {
        select(key, i);
        if (key === "destination" || key === "platform") {
          select(key === "destination" ? "platform" : "destination", i);
          track("migration_path_selected", { platform: platforms[i] });
        }
        if (key === "scenario") once("migration_simulator_started");
      };
      b.onkeydown = (e) => {
        const step = {
          ArrowUp: -1,
          ArrowLeft: -1,
          ArrowDown: 1,
          ArrowRight: 1,
        }[e.key];
        if (!step) return;
        e.preventDefault();
        const next = buttons[(i + step + buttons.length) % buttons.length];
        next.focus();
        next.click();
      };
    });
  }
  for (const a of all("[data-path]"))
    a.onclick = () =>
      track("migration_path_selected", { platform: platforms[a.dataset.path] });
  all("#strategy details").forEach((el, i) =>
    el.addEventListener("click", (e) => {
      if (e.target.closest("summary") && !el.open)
        track("migration_strategy_selected", { strategy: i });
    }),
  );
}
function quiz() {
  const form = one("#mg-form"),
    result = one("#mg-result"),
    sets = all("fieldset", form),
    a = copy.quiz;
  const check = one("#mg-include"),
    summary = one("#cq-assessment");
  const answers = () => sets.map((set) => Number(one(":checked", set)?.value));
  const include = () => {
    summary.disabled = !check.checked;
    summary.closest("label").hidden = summary.disabled;
    if (check.checked && !summary.value && !summary.dataset.edited) {
      const { need, complex, risks } = assess(answers());
      summary.value = [
        a.need + " — " + a.levels[need],
        a.complex + " — " + a.levels[complex],
        a.advice[need],
        a.effort[complex],
        ...risks.map((i) => a.risk[i]),
      ].join("\n");
    }
  };
  check.onchange = include;
  summary.oninput = () => {
    summary.dataset.edited = "true";
  };
  function show(focus) {
    const n = state.question;
    form.hidden = state.done;
    result.hidden = !state.done;
    sets.forEach((set, i) => (set.hidden = n !== i));
    one("progress", form).value = n + 1;
    one("[data-progress]").textContent = `${a.step} ${n + 1} / ${sets.length}`;
    one("[data-next]").textContent = n === sets.length - 1 ? a.finish : a.next;
    one("[data-next]").disabled = !one(":checked", sets[n]);
    one("[data-back]").disabled = n === 0;
    if (state.done) {
      const { need, complex, risks } = assess(answers());
      one("[data-assessment]").innerHTML =
        `<div class="mg-balance"><div>${a.need}<b>${a.levels[need]}</b></div><div>${a.complex}<b>${a.levels[complex]}</b></div></div><p>${a.advice[need]} ${a.effort[complex]}</p><p>${risks.map((i) => a.risk[i]).join(" ")}</p><p class="mg-note">${a.reason}</p>`;
      include();
    }
    if (focus) {
      const current = state.done ? result : one("legend", sets[n]);
      current.focus({ preventScroll: true });
      if (
        current.getBoundingClientRect().top < 100 ||
        current.getBoundingClientRect().top > innerHeight / 2
      )
        current.scrollIntoView({ block: "start", behavior: "instant" });
    }
  }
  form.onchange = () => {
    once("migration_assessment_started");
    show(false);
  };
  one("[data-back]").onclick = () => {
    state.question--;
    show(true);
  };
  form.onsubmit = (e) => {
    e.preventDefault();
    if (!one(":checked", sets[state.question])) return;
    if (state.question === sets.length - 1) {
      state.done = true;
      track("migration_assessment_completed");
    } else state.question++;
    show(true);
  };
  one("[data-restart]").onclick = () => {
    form.reset();
    check.checked = false;
    summary.value = "";
    delete summary.dataset.edited;
    include();
    state.done = false;
    state.question = 0;
    show(true);
  };
  show(false);
}
function render(changed = false) {
  const s = copy.sim,
    i = state.scenario,
    f = one(`[data-case="${i}"]`);
  const values = Object.fromEntries(
    scenarios[i].map((k) => [k, f.elements[k].valueAsNumber]),
  );
  const result = compare(i, values, Number(f.elements.rule.value)),
    out = one("[data-output]");
  one("[data-note]").textContent = s.notes[i];
  if (!result) {
    out.textContent = s.error;
    return;
  }
  const { base, target, expected, actual, delta } = result;
  const money = (n) => usd(n, lang);
  const row = (name, x, y) =>
    `<tr><th scope="row">${name}</th><td>${x}</td><td>${y}</td></tr>`;
  out.innerHTML = `<table><thead><tr><th scope="col">USD</th><th scope="col">${s.expected}</th><th scope="col">${s.actual}</th></tr></thead><tbody>${expected
    .map((v, j) => {
      const fmt = i === 1 && j < 2 ? String : money;
      return row(s.lines[i][j], fmt(v), fmt(actual[j]));
    })
    .join(
      "",
    )}${i === 2 ? row(s.total, money(base), money(target)) : ""}</tbody></table>
 <div class="mg-pass ${delta ? "mg-fail" : ""}"><span>${s.delta}</span><strong>${delta > 0 ? "+" : ""}${money(delta)}</strong></div>
 <p><b>${delta ? s.fail[i] : s.match}</b></p>`;
  if (changed)
    once("migration_scenario_completed", { scenario: i }, "scenario-" + i);
}
function lab() {
  one("[data-lab]").hidden = false;
  all("[data-case]").forEach((f) => {
    f.onsubmit = (e) => e.preventDefault();
    f.oninput = () => {
      once("migration_simulator_started");
      render();
    };
    f.onchange = () => render(true);
    one("[type=reset]", f).onclick = (event) => {
      event.preventDefault();
      f.reset();
      render();
    };
  });
  one("[data-replay]").onclick = () => {
    const form = one("[data-case]");
    form.reset();
    form.elements.rule.value = "1";
    once("migration_simulator_started");
    select("scenario", 0);
    render(true);
  };
}
function contact() {
  const form = one(".cq-inquiry"),
    service = one("#cq-service");
  if (!service.value) service.value = "assessment";
  all('a[href="#contact"]').forEach((a) =>
    a.addEventListener("click", () => {
      if (a.dataset.interest) service.value = a.dataset.interest;
      track("talk_to_expert_click", {
        source: a.closest("section")?.id || "navigation",
      });
    }),
  );
  form.oninput = () => once("contact_form_started");
  form.onsubmit = (e) => {
    e.preventDefault();
    if (!form.reportValidity()) return;
    const body = all("label", form)
      .flatMap((label) => {
        const el = label.control;
        const value =
          el === service ? el.selectedOptions[0].text : el.value.trim();
        return el.disabled || !value
          ? []
          : [label.firstChild.textContent.trim() + ": " + value];
      })
      .join("\r\n");
    track("email_draft_requested");
    location.href = `${form.getAttribute("action")}?subject=${encodeURIComponent(form.dataset.subject)}&body=${encodeURIComponent(body)}`;
  };
}
function mount() {
  lifecycle?.abort();
  lifecycle = new AbortController();
  lang = document.documentElement.lang;
  copy = JSON.parse(one("#mg-copy").textContent);
  mountHeader(lifecycle.signal);
  one("[data-year]").textContent = new Date().getFullYear();
  one(".langs").onclick = switchLanguage;
  controls();
  quiz();
  lab();
  contact();
}

async function switchLanguage(event) {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  const url = new URL(event.currentTarget.href);
  url.hash = location.hash;
  try {
    const response = await fetch(url, { signal: lifecycle.signal });
    if (!response.ok) throw new Error("Translation unavailable");
    const doc = new DOMParser().parseFromString(
      await response.text(),
      "text/html",
    );
    for (const el of all("main [id]:is(input,select,textarea)")) {
      const target = doc.getElementById(el.id);
      if (!target) continue;
      if (el.type === "checkbox" || el.type === "radio")
        target.checked = el.checked;
      else target.value = el.value;
      if (el.id === "cq-assessment" && !el.dataset.edited) target.value = "";
      if (el.dataset.edited) target.dataset.edited = "true";
    }
    const open = all("main details").map((d) => d.open);
    const anchor = all("main > section").find(
      (s) => s.getBoundingClientRect().bottom > 110,
    );
    const offset = anchor?.getBoundingClientRect().top;
    for (const node of all(
      'title,meta[name="description"],meta[property],link[rel="canonical"],script[type="application/ld+json"]',
    )) {
      const attr = ["property", "name", "rel", "type"].find((k) =>
        node.hasAttribute(k),
      );
      const match = doc.querySelector(
        attr
          ? `${node.localName}[${attr}="${node.getAttribute(attr)}"]`
          : "title",
      );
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
      if (same)
        scrollTo({
          top: scrollY + same.getBoundingClientRect().top - offset,
          behavior: "instant",
        });
    }
    one(".langs").focus({ preventScroll: true });
  } catch (error) {
    if (error.name !== "AbortError") location.assign(url);
  }
}

mount();
