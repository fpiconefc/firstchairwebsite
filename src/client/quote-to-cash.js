import { mountHeader } from "./header.js";
import { switchLanguage } from "./solution-language.js";
import { readValue, estimate, estimateView, prioritize } from "./qtc-model.js";
const one = (s, root = document) => root.querySelector(s);
const all = (s, root = document) => [...root.querySelectorAll(s)];
const state = { team: 0, workflow: 0, question: 0, result: false };
let lifecycle, lang, copy;
const sent = new Set();
function track(event, fields = {}) {
  const detail = {
    event,
    solution: "quote-to-cash",
    language: lang,
    ...fields,
  };
  window.dispatchEvent(new CustomEvent("firstchair:analytics", { detail }));
  window.dataLayer?.push(detail);
}
function once(event) {
  if (sent.has(event)) return;
  sent.add(event);
  track(event);
}
function mountChoices() {
  for (const group of all("[data-switch]")) {
    const key = group.dataset.switch,
      buttons = all("button", group);
    const panels = buttons.map((b) =>
      document.getElementById(b.getAttribute("aria-controls")),
    );
    function select(i) {
      state[key] = i;
      buttons.forEach((b, j) => {
        b.setAttribute("aria-pressed", String(i === j));
        panels[j].hidden = i !== j;
      });
    }
    buttons.forEach((b, i) => {
      b.onclick = () => {
        select(i);
        track(key === "team" ? "qtc_team_selected" : "qtc_workflow_selected", {
          option: i,
        });
      };
      b.onkeydown = (e) => {
        const step = {
          ArrowLeft: -1,
          ArrowRight: 1,
          Home: -i,
          End: buttons.length - 1 - i,
        }[e.key];
        if (step === undefined) return;
        e.preventDefault();
        const next = buttons[(i + step + buttons.length) % buttons.length];
        next.focus();
        next.click();
      };
    });
    select(state[key]);
    group.hidden = false;
  }
}
function mountQuiz() {
  const quiz = one("#qt-quiz"),
    result = one("#qt-result"),
    sets = all("fieldset", quiz);
  const q = copy.quiz,
    share = one("#qt-share"),
    summary = one("#cq-assessment");
  const answers = () => sets.map((set) => Number(one(":checked", set)?.value));
  const next = one("[data-next]"),
    back = one("[data-back]");
  const syncSummary = () => {
    summary.disabled = !share.checked || !state.result;
    summary.closest("label").hidden = summary.disabled;
    if (!summary.disabled && !summary.dataset.edited) {
      const list = prioritize(answers());
      summary.value = list.length
        ? list.map((i) => q.items[i][0] + " — " + q.items[i][5]).join("\n")
        : q.advanced;
    }
  };
  summary.oninput = () => {
    summary.dataset.edited = "true";
  };
  share.onchange = syncSummary;
  function results() {
    const scores = answers(),
      priorities = prioritize(scores);
    all("dd", result).forEach((dd, i) => {
      dd.textContent = q.levels[scores[i]];
      dd.dataset.level = scores[i];
    });
    const list = one("[data-priorities]");
    list.replaceChildren();
    one("[data-advanced]").hidden = priorities.length > 0;
    // Link each issue to the process or solution that can help investigate it.
    const destinations = [
      "#qt-path-2",
      "#platforms",
      "#qt-path-2",
      "#qt-path-0",
      "#integrations",
      "#architecture",
      "#integrations",
      "#qt-path-0",
    ];
    for (const i of priorities) {
      const item = document.createElement("li"),
        a = document.createElement("a");
      a.href = destinations[i];
      a.textContent = q.items[i][0];
      item.append(a, " — " + q.items[i][5]);
      list.append(item);
    }
  }
  function show(focus) {
    const n = state.question;
    quiz.hidden = state.result;
    result.hidden = !state.result;
    sets.forEach((set, i) => {
      set.hidden = i !== n;
    });
    one("[data-count]").textContent =
      `${q.question} ${n + 1} / ${sets.length} · ${q.items[n][0]}`;
    one("progress", quiz).value = n + 1;
    next.textContent = n === sets.length - 1 ? q.finish : q.next;
    next.disabled = !one(":checked", sets[n]);
    back.disabled = n === 0;
    if (state.result) results();
    syncSummary();
    if (focus) {
      const current = state.result ? result : one("legend", sets[n]);
      current.focus({ preventScroll: true });
      const { top } = current.getBoundingClientRect();
      if (top < 100 || top > innerHeight / 2)
        current.scrollIntoView({ behavior: "instant", block: "start" });
    }
  }
  quiz.onchange = () => {
    once("qtc_assessment_started");
    next.disabled = false;
  };
  quiz.onsubmit = (e) => {
    e.preventDefault();
    if (!one(":checked", sets[state.question])) return;
    if (state.question === sets.length - 1) {
      state.result = true;
      track("qtc_assessment_completed");
    } else state.question++;
    show(true);
  };
  back.onclick = () => {
    if (state.question > 0) state.question--;
    show(true);
  };
  one("[data-review]").onclick = () => {
    state.result = false;
    state.question = 0;
    show(true);
  };
  one("[data-clear]").onclick = () => {
    quiz.reset();
    share.checked = false;
    summary.value = "";
    delete summary.dataset.edited;
    state.result = false;
    state.question = 0;
    show(true);
  };
  show(false);
}
function mountCalculator() {
  const form = one("#qt-inputs"),
    inputs = all("input", form),
    range = inputs.at(-1);
  for (const control of form.elements) control.disabled = false;
  const error = one("[role=alert]", form);
  function render() {
    const values = inputs.map((input) => input.value);
    inputs.forEach((el, i) =>
      el.setAttribute("aria-invalid", String(readValue(values[i], i) === null)),
    );
    const output = estimateView(estimate(values), lang);
    error.hidden = !!output;
    one("output", form).textContent = range.value + "%";
    one("[data-value]").textContent = output?.value ?? "—";
    all("[data-metric]").forEach(
      (dd, i) => (dd.textContent = output?.metrics[i] ?? "—"),
    );
    one(".qt-meter i").style.width = (output?.percent ?? 0) + "%";
    one("[data-left]").textContent = output?.left ?? "—";
    return !!output;
  }
  form.oninput = () => {
    once("qtc_calculator_started");
    render();
  };
  form.onchange = () => {
    if (render()) once("qtc_estimate_updated");
  };
  form.onsubmit = (e) => e.preventDefault();
  one("[type=reset]", form).onclick = (e) => {
    e.preventDefault();
    form.reset();
    render();
  };
  render();
}
function mountContact() {
  const form = one(".cq-inquiry"),
    service = one("#cq-service");
  if (!service.value) service.value = "review";
  for (const link of all('a[href="#contact"]')) {
    link.addEventListener("click", () => {
      if (link.dataset.interest) service.value = link.dataset.interest;
      track("talk_to_expert_click", {
        source: link.closest("section")?.id || "navigation",
      });
    });
  }
  for (const link of all("[data-route]"))
    link.onclick = () =>
      track("qtc_solution_selected", { destination: link.dataset.route });
  form.oninput = () => once("contact_form_started");
  form.onsubmit = (e) => {
    e.preventDefault();
    if (!form.reportValidity()) return;
    const body = all("label", form)
      .flatMap((label) => {
        const field = label.control;
        const value =
          field === service
            ? service.selectedOptions[0].text
            : field.value.trim();
        return field.disabled || !value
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
  copy = JSON.parse(one("#qt-copy").textContent);
  mountHeader(lifecycle.signal);
  one("[data-year]").textContent = new Date().getFullYear();
  one(".langs").onclick = (e) => switchLanguage(e, lifecycle.signal, mount);
  mountChoices();
  mountQuiz();
  mountCalculator();
  mountContact();
}
mount();
