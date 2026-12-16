import { mountHeader } from "./header.js";
import { subscription, usage } from "./revenue-math.js";

const one = (selector) => document.querySelector(selector);
const all = (selector) => [...document.querySelectorAll(selector)];
const active = { stage: 0, tab: 0, system: 0 };
let lifecycle,
  started = false;
const seen = new Set();

function track(event, data = {}) {
  const detail = {
    event,
    solution: "revenue_cloud",
    language: document.documentElement.lang,
    ...data,
  };
  window.dispatchEvent(new CustomEvent("firstchair:analytics", { detail }));
  window.dataLayer?.push(detail);
}

function choose(group, index) {
  active[group] = index;
  all(`[data-choice="${group}"]`).forEach((el, i) =>
    el.setAttribute("aria-pressed", i === index),
  );
  all(`[data-panel="${group}"]`).forEach((el, i) => (el.hidden = i !== index));
  if (group === "stage") {
    const next = one("[data-next]");
    next.querySelector("span").textContent =
      index === 8 ? next.dataset.again : next.dataset.next;
  }
}

function start() {
  if (started) return;
  started = true;
  track("demo_started", { format: "interactive" });
}

function visit(group, index) {
  choose(group, index);
  if (group === "stage") {
    start();
    if (!seen.has(index)) {
      seen.add(index);
      if (seen.size === 9) track("demo_completed", { format: "interactive" });
    }
  }
  if (group === "tab") track("billing_topic_selected", { topic: index });
}

function refresh() {
  const fmt = new Intl.NumberFormat(
    document.documentElement.lang === "es" ? "es-AR" : "en-US",
  );
  const input = (key) => Number(one("#" + key).value);
  const enabled = (key) => one(`[data-switch="${key}"]`).checked;
  const sale = subscription(
    input("seats"),
    input("discount"),
    input("cycle"),
    enabled("amend"),
    enabled("paid"),
  );
  const bill = usage(input("calls"));
  const money = (value) => "$" + fmt.format(value);
  const amounts = {
    ...sale,
    included: 100000,
    extra: bill.extra,
    base: 500,
    overage: bill.overage,
    usage: bill.total,
  };
  for (const slider of all(".rc-slider input")) {
    slider.previousElementSibling.value =
      fmt.format(slider.value) + (slider.id === "discount" ? "%" : "");
  }
  for (const el of all("[data-amount]")) {
    const key = el.dataset.amount;
    el.textContent = ["extra", "included"].includes(key)
      ? fmt.format(amounts[key])
      : money(amounts[key]);
  }
  one("[data-renew]").hidden = !enabled("renew");
  one(".rc-meter i").style.width = input("calls") / 2500 + "%";
  one(".rc-meter i").style.setProperty(
    "--threshold",
    10000000 / Math.max(1, input("calls")) + "%",
  );
  const calendar = one("[data-calendar]");
  calendar.innerHTML = sale.schedule
    .map(
      ({ month, amount }) =>
        `<div class="rc-line"><span>${calendar.dataset.month} ${month}</span><strong>${money(amount)}</strong></div>`,
    )
    .join("");
}

function model(index, emit = true) {
  one("#model").value = index;
  all("[data-model]").forEach((el) =>
    el.setAttribute("aria-pressed", el.dataset.model === String(index)),
  );
  if (emit) track("billing_model_selected", { model: index });
}

function mount() {
  lifecycle?.abort();
  lifecycle = new AbortController();
  mountHeader(lifecycle.signal);
  one("[data-year]").textContent = new Date().getFullYear();
  one(".langs").onclick = switchLanguage;
  const next = one("[data-next]");
  next.dataset.next = next.querySelector("span").textContent;
  for (const group in active) choose(group, active[group]);
  for (const button of all("[data-choice]")) {
    button.onclick = () =>
      visit(button.dataset.choice, Number(button.dataset.index));
    button.onkeydown = (event) => {
      const step = { ArrowUp: -1, ArrowDown: 1, ArrowLeft: -1, ArrowRight: 1 }[
        event.key
      ];
      if (!step) return;
      event.preventDefault();
      const buttons = all(`[data-choice="${button.dataset.choice}"]`);
      const i =
        (buttons.indexOf(button) + step + buttons.length) % buttons.length;
      buttons[i].click();
      buttons[i].focus();
    };
  }
  for (const link of all("[data-jump]"))
    link.onclick = () => visit("stage", Number(link.dataset.jump));
  one("[data-schedule]").onclick = () => visit("tab", 0);
  next.onclick = () => {
    visit("stage", (active.stage + 1) % 9);
    one(".rc-inputs").scrollIntoView({ block: "nearest" });
  };
  for (const control of all(".rc-slider input,#cycle,[data-switch]")) {
    control.oninput = () => {
      if (control.closest("#walkthrough")) start();
      const key = control.dataset.switch;
      if (key)
        for (const el of all(`[data-switch="${key}"]`))
          el.checked = control.checked;
      refresh();
    };
  }
  one("[data-reset]").onclick = () => {
    for (const el of all("#walkthrough input[type=range]"))
      el.value = el.defaultValue;
    for (const el of all("[data-switch]")) el.checked = false;
    one("#cycle").selectedIndex = [...one("#cycle").options].findIndex(
      (o) => o.defaultSelected,
    );
    choose("stage", 0);
    refresh();
  };
  one("[data-watch]").onclick = (event) => {
    const local = event.currentTarget.getAttribute("href").startsWith("#");
    track("view_demo_click", {
      destination: local ? "walkthrough" : "youtube",
    });
    if (local) visit("stage", 0);
  };
  for (const el of all("[data-model]"))
    el.onclick = () => model(el.dataset.model);
  one("#model").onchange = (event) => model(event.target.value);
  one("#interest").onchange = (event) =>
    track("solution_service_selected", { service: event.target.value });
  for (const el of all('a[href="#contact"]'))
    el.onclick = () => {
      if (el.dataset.interest) {
        one("#interest").value = el.dataset.interest;
        track("solution_service_selected", { service: el.dataset.interest });
      }
      track("talk_to_expert_click", {
        source:
          el.closest("section,header,footer")?.id ||
          el.closest("header,footer")?.tagName,
      });
    };
  const form = one(".rc-inquiry");
  form.addEventListener("input", () => track("contact_form_started"), {
    once: true,
  });
  form.onsubmit = (event) => {
    event.preventDefault();
    const body = [...form.querySelectorAll("label")]
      .map((label) => {
        const el = label.control;
        const value = el.selectedOptions
          ? el.selectedOptions[0].text
          : el.value.trim();
        return value ? label.firstChild.textContent + " — " + value : "";
      })
      .filter(Boolean)
      .join("\r\n");
    track("email_draft_requested");
    location.href =
      form.action +
      "?subject=Salesforce%20Revenue%20Cloud&body=" +
      encodeURIComponent(body);
  };
  model(one("#model").value, false);
  refresh();
}

// Keep in-progress values only in memory. The alternate page has the same control IDs.
async function switchLanguage(event) {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  const url = new URL(event.currentTarget.href);
  url.hash = location.hash;
  url.search = location.search;
  try {
    const response = await fetch(url, { signal: lifecycle.signal });
    if (!response.ok) throw new Error("Translation unavailable");
    const doc = new DOMParser().parseFromString(
      await response.text(),
      "text/html",
    );
    for (const el of all(".rc input,.rc select,.rc textarea")) {
      if (el.type === "checkbox") {
        doc
          .querySelectorAll(`[data-switch="${el.dataset.switch}"]`)
          .forEach((t) => (t.checked = el.checked));
      } else {
        const target = doc.querySelector(
          el.id ? "#" + el.id : `[name="${el.name}"]`,
        );
        target.value = el.value;
      }
    }
    all("details").forEach(
      (d, i) => (doc.querySelectorAll("details")[i].open = d.open),
    );
    for (const node of all(
      'title,meta[name="description"],meta[property],link[rel="canonical"],script[type="application/ld+json"]',
    )) {
      const attr = ["property", "name", "rel", "type"].find((k) =>
        node.hasAttribute(k),
      );
      node.replaceWith(
        doc.querySelector(
          attr
            ? `${node.localName}[${attr}="${node.getAttribute(attr)}"]`
            : "title",
        ),
      );
    }
    document.documentElement.lang = doc.documentElement.lang;
    one("#root").replaceWith(doc.querySelector("#root"));
    history.replaceState(null, "", url);
    mount();
    one(".langs").focus({ preventScroll: true });
  } catch (error) {
    if (error.name !== "AbortError") location.assign(url);
  }
}

mount();
