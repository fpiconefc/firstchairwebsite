import {
  assess,
  dimensions,
  tasks,
  entryPoints,
  planLines,
} from "./managed-model.js";

const one = (query, root = document) => root.querySelector(query);
const all = (query, root = document) => [...root.querySelectorAll(query)];
function moveTo(section, focus) {
  focus.focus({ preventScroll: true });
  section.scrollIntoView({ block: "start", behavior: "instant" });
}
function mountPlan({ copy, state, track }) {
  const p = copy.managed.plan;
  const box = one(".ms-builder"),
    form = one("#ms-plan"),
    list = one("dl", box),
    request = one("[data-request]", box),
    status = one("#ms-status"),
    summary = one("#ms-summary"),
    remove = one("#ms-remove");
  box.hidden = false;
  if (!state.started) {
    state.started = true;
    const origin = location.hash.match(/^#support-([a-zA-Z]+)$/)?.[1];
    if (Object.hasOwn(entryPoints, origin)) {
      for (const key of entryPoints[origin])
        one("#ms-products-" + key).checked = true;
      state.notice = "context";
    }
  }
  function read() {
    const data = new FormData(form);
    return {
      ...Object.fromEntries(data),
      products: data.getAll("products"),
      work: data.getAll("work"),
    };
  }
  function render() {
    const lines = planLines(read(), p);
    list.replaceChildren();
    for (const [label, value] of lines) {
      const row = document.createElement("div"),
        key = document.createElement("dt"),
        val = document.createElement("dd");
      key.textContent = label;
      val.textContent = value;
      row.append(key, val);
      list.append(row);
    }
    request.disabled = !lines.length;
    request.textContent = state.plan ? p.update : p.request;
    one("[data-empty]", box).hidden = !!lines.length;
    status.textContent =
      state.notice === "context"
        ? p.context
        : state.notice === "applied"
          ? copy.managed.assessment.applied
          : "";
  }
  function sync() {
    const active = !!state.plan;
    one("#ms-block").hidden = remove.hidden = summary.disabled = !active;
    // Translate a snapshot only if the visitor has not edited the attachment.
    if (!active) summary.value = state.previous = "";
    else if (summary.value === state.previous)
      summary.value = state.previous = planLines(state.plan, p)
        .map(([key, value]) => key + ": " + value)
        .join("\n");
    render();
  }
  const allow = (prompt) =>
    !summary.value ||
    summary.value === state.previous ||
    window.confirm(prompt);
  remove.onclick = () => {
    if (!allow(copy.lead.remove)) return;
    state.plan = null;
    sync();
    one("#sv-message").focus();
  };
  request.onclick = () => {
    if (!allow(copy.lead.replace)) return;
    state.plan = read();
    summary.value = state.previous = "";
    sync();
    track("managed_plan_attached");
    moveTo(one("#contact"), one("#sv-name"));
  };
  form.onchange = () => {
    state.notice = "";
    if (!state.tracked) {
      track("managed_plan_started");
      state.tracked = true;
    }
    render();
  };
  one("[data-plan-reset]", form).onclick = () => {
    form.reset();
    state.notice = "";
    render();
  };
  sync();
  return (work) => {
    for (const key of work) one("#ms-work-" + key).checked = true;
    state.notice = "applied";
    render();
    track("managed_suggestions_applied");
    moveTo(one("#plan"), one("input", form));
  };
}

function mountAssessment({ copy, state, track }, apply) {
  const a = copy.managed.assessment,
    form = one("#ms-assessment"),
    sets = all("fieldset", form),
    result = one("#ms-result"),
    back = one("[data-back]", form),
    next = one("[data-next]", form);
  function display() {
    const data = new FormData(form);
    const answers = Object.fromEntries(
      dimensions
        .filter((k) => data.has(k))
        .map((k) => [k, Number(data.get(k))]),
    );
    const r = assess(answers);
    if (!r) {
      state.question = dimensions.findIndex((k) => !(k in answers));
      state.result = false;
      return;
    }
    const [title, body] = a.outcomes[r.outcome];
    one("h3", result).textContent = title;
    one("[data-advice]", result).textContent = body;
    const hints = one("[data-tasks]", result),
      add = one("[data-apply]", result);
    hints.hidden = add.hidden = !r.work.length;
    hints.textContent =
      a.tasks +
      " · " +
      r.work
        .map((key) => copy.managed.plan.tasks[tasks.indexOf(key)])
        .join(", ");
    add.onclick = () => apply(r.work);
    const route = ["managed", "transition"].includes(r.outcome)
      ? "plan"
      : ["staff", "project"].includes(r.outcome)
        ? r.outcome
        : "compare";
    one("[data-plan]", result).hidden = route !== "plan" || !!r.work.length;
    for (const link of all("[data-option]", result))
      link.hidden = route !== link.dataset.option;
  }
  function render(focus = false) {
    if (state.result) display();
    const i = state.question;
    form.hidden = state.result;
    result.hidden = !state.result;
    sets.forEach((set, j) => (set.hidden = j !== i));
    one("progress", form).value = i + 1;
    one("[data-step]", form).textContent =
      `${a.step} ${i + 1} / ${sets.length}`;
    next.disabled = !one(":checked", sets[i]);
    next.textContent = i === sets.length - 1 ? a.finish : a.next;
    back.hidden = i === 0;
    if (focus)
      moveTo(
        form.parentElement,
        state.result ? result : one("legend", sets[i]),
      );
  }
  form.onchange = () => {
    next.disabled = !one(":checked", sets[state.question]);
  };
  form.onsubmit = (e) => {
    e.preventDefault();
    if (next.disabled) return;
    if (state.question === sets.length - 1) {
      state.result = true;
      track("managed_assessment_completed");
    } else state.question++;
    render(true);
  };
  back.onclick = () => {
    state.question = Math.max(0, state.question - 1);
    render(true);
  };
  function restart(reset) {
    if (reset) form.reset();
    state.question = 0;
    state.result = false;
    render(true);
  }
  one("[data-review]", result).onclick = () => restart(false);
  one("[data-reset-assessment]", result).onclick = () => restart(true);
  render();
}

function mountWorkflow({ copy, state, track }) {
  const rail = one(".ms-rail"),
    buttons = all("button", rail),
    stages = all("#workflow article"),
    back = one("[data-prev]"),
    next = one("[data-forward]"),
    w = copy.managed.workflow;
  state.stage ??= 0;
  rail.hidden = back.parentElement.hidden = false;
  function show(i, interacted = false) {
    state.stage = i;
    stages.forEach((panel, j) => {
      panel.hidden = i !== j;
      buttons[j].setAttribute("aria-pressed", String(i === j));
    });
    const last = i === stages.length - 1;
    next.textContent = last ? w.reset : w.next;
    back.disabled = !i;
    if (interacted) {
      track(
        last
          ? "managed_incident_closure_viewed"
          : "managed_incident_step_viewed",
        { step: i + 1 },
      );
      if (!i && document.activeElement === back)
        next.focus({ preventScroll: true });
      if (matchMedia("(max-width: 800px)").matches) {
        rail.scrollIntoView({ block: "start", behavior: "instant" });
      }
    }
  }
  buttons.forEach((btn, i) => (btn.onclick = () => show(i, true)));
  back.onclick = () => show(Math.max(0, state.stage - 1), true);
  next.onclick = () => show((state.stage + 1) % stages.length, true);
  show(state.stage);
}

export function managedTools(context) {
  mountAssessment(context, mountPlan(context));
  mountWorkflow(context);
}
