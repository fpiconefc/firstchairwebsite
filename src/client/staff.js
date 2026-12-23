import {
  profiles,
  order,
  technologies,
  sample,
  defaultFocus,
  recommendRole,
} from "./staff-model.js";
import {
  parseCount,
  MAX_PEOPLE,
  teamSummary,
  teamTotals,
} from "./services-model.js";
const one = (s, root = document) => root.querySelector(s);
const all = (s, root = document) => Array.from(root.querySelectorAll(s));
const by = (prefix, i) => document.getElementById(prefix + i);
function jump(target) {
  target.focus({ preventScroll: true });
  target.scrollIntoView({ block: "center", behavior: "instant" });
}
function mountFinder({ state, copy, track }) {
  const f = copy.staff.find,
    e = copy.staff.explore,
    t = copy.team;
  const form = one("#sv-finder"),
    sets = all("fieldset", form),
    result = one("#sv-result"),
    content = one("[data-result]"),
    next = one("[data-next]", form),
    back = one("[data-prev]", form);
  function displayResult() {
    const answers = sets
      .slice(0, 4)
      .map((set) => Number(one(":checked", set).value));
    const owned = all(":checked", sets[4]).map((node) => Number(node.value));
    const r = recommendRole([...answers, owned]);
    const reasons = answers
      .slice(0, 3)
      .map((a, i) => f.questions[i][1][a])
      .join(" · ");
    // Only localized site copy and identifiers from the role model enter this template.
    content.innerHTML = r.roles.length
      ? `<small>${r.roles.length > 1 ? f.tie : f.top}</small>
   <p>${f.reason} · ${reasons}</p>
   ${r.roles.length > 1 ? `<p>${f.distinguish}</p>` : ""}
   ${r.roles
     .map(
       (
         i,
       ) => `<article class="sa-match"><h3>${t.roles[i]}</h3><p>${t.hints[i]}</p><p>${f.level} · <strong>${t.levels[r.level]}</strong></p>
   <p>${t.outputs[i]}</p>${owned.includes(i) ? `<p>${f.covered}</p>` : ""}
   <div class="sv-actions"><a class="pill" data-profile="${i}" data-level="${r.level}" data-focus="${r.focus}" href="#contact">${e.ask}</a>
   <button class="rc-outline" type="button" data-add-role="${i}" data-level="${r.level}" data-focus="${r.focus}">+ ${e.add}</button></div>
   <div class="sa-feedback" role="status"></div></article>`,
     )
     .join("")}
   ${r.companion != null ? `<p>${f.other} · <a href="#roles" data-jump="${r.companion}">${t.roles[r.companion]}</a></p>` : ""}`
      : `<h3>${f.none}</h3><p>${f.unsure}</p><a class="rc-text" href="#contact">${e.help}</a>`;
  }
  function show(focus = true) {
    const i = state.question;
    form.hidden = state.result;
    result.hidden = !state.result;
    sets.forEach((set, j) => (set.hidden = i !== j));
    one("[data-progress]").textContent = `${f.step} ${i + 1} / 5`;
    one("progress", form).value = i + 1;
    next.textContent = i === 4 ? f.finish : f.next;
    next.disabled = !one(":checked", sets[i]);
    back.hidden = i === 0;
    if (state.result) displayResult();
    if (focus) {
      const target = state.result ? result : one("legend", sets[i]);
      target.focus({ preventScroll: true });
      const panel = one(".sv-panel");
      if (
        panel.getBoundingClientRect().top < 90 ||
        panel.getBoundingClientRect().top > innerHeight * 0.5
      )
        panel.scrollIntoView({ block: "start", behavior: "instant" });
    }
  }
  form.onchange = ({ target }) => {
    if (state.question === 4) {
      const unsure = by("sa-q4-", profiles.length);
      if (target === unsure && target.checked)
        all("input", sets[4]).forEach((el) => (el.checked = el === unsure));
      else if (target.checked) unsure.checked = false;
    }
    next.disabled = !one(":checked", sets[state.question]);
  };
  form.onsubmit = (event) => {
    event.preventDefault();
    if (next.disabled) return;
    if (state.question === 4) {
      state.result = true;
      track("staff_finder_completed");
    } else state.question++;
    show();
  };
  back.onclick = () => {
    state.question = Math.max(0, state.question - 1);
    show();
  };
  one("[data-review]").onclick = () => {
    state.question = 0;
    state.result = false;
    show();
  };
  one("[data-reset-finder]").onclick = () => {
    form.reset();
    state.question = 0;
    state.result = false;
    show();
  };
  show(false);
}

export function staffTools(ctx) {
  const { copy, state, track, signal } = ctx,
    t = copy.team,
    e = copy.staff.explore;
  const tech = one("#sv-team-technology"),
    contactTech = one("#sv-technology"),
    insert = one("#sa-insert"),
    summary = one("#sa-summary");
  const count = (i) => by("sv-count-", i),
    level = (i) => by("sa-level-", i),
    focus = (i) => by("sa-focus-", i);
  const fresh = state.selected === undefined;
  const origin = location.hash.slice("#focus-".length);
  if (fresh) {
    if (
      location.hash.startsWith("#focus-") &&
      Object.hasOwn(t.technologies, origin)
    ) {
      tech.value = contactTech.value = origin;
      const idx = technologies.indexOf(origin);
      if (idx >= 0) by("sa-q1-", idx).checked = true;
    }
    state.selected = profiles.includes(origin) ? profiles.indexOf(origin) : 2;
    state.node = 0;
  }
  function highlight(i) {
    state.node = i;
    all("[data-node]").forEach((node, j) =>
      node.setAttribute("aria-pressed", String(i === j)),
    );
    all("[data-wire]").forEach((wire, j) =>
      wire.classList.toggle("active", i === j),
    );
    all("#sa-task span").forEach((item, j) => (item.hidden = i !== j));
  }
  all("[data-node]").forEach((node, i) => {
    node.disabled = false;
    node.onclick = () => highlight(i);
  });
  highlight(state.node);
  const select = one("#sa-select"),
    buttons = all("[data-role]");
  function choose(i, interacted = true) {
    select.value = i;
    state.selected = i;
    buttons.forEach((b) =>
      b.setAttribute("aria-pressed", String(Number(b.dataset.role) === i)),
    );
    order.forEach((j) => (by("sa-panel-", j).hidden = j !== i));
    if (interacted) track("staff_role_viewed");
  }
  select.onchange = () => choose(Number(select.value));
  buttons.forEach((button, index) => {
    button.onclick = () => choose(Number(button.dataset.role));
    button.onkeydown = (event) => {
      const i = {
        ArrowDown: index + 1,
        ArrowUp: index - 1,
        Home: 0,
        End: order.length - 1,
      }[event.key];
      if (i === undefined) return;
      event.preventDefault();
      const target = buttons[(i + buttons.length) % buttons.length];
      target.focus();
      target.click();
    };
  });
  choose(state.selected, false);
  one(".sa-options").hidden = false;
  all("[data-enhance]").forEach((el) => (el.hidden = false));
  one("[data-jump-dev]").onclick = () => choose(2);
  mountFinder(ctx);
  function showSummary(on) {
    one("#sa-block").hidden = one("#sa-remove").hidden = !on;
    summary.disabled = !on;
  }
  function allowChange() {
    return (
      !summary.value ||
      summary.value === state.blocks.team ||
      window.confirm(copy.lead.replace)
    );
  }
  if (state.snapshot && summary.value === state.blocks.team) {
    state.blocks.team = summary.value = teamSummary(
      state.snapshot.team,
      state.snapshot.options,
      t,
      copy.names,
      copy.locale,
    );
  }
  showSummary(!!state.snapshot);
  function clearSummary() {
    state.snapshot = null;
    state.blocks.team = null;
    summary.value = "";
    showSummary(false);
    one("[data-request]").textContent = t.request;
  }
  one("#sa-remove").onclick = () => {
    if (allowChange()) {
      clearSummary();
      one("#sv-message").focus();
    }
  };
  function profile(index, rank, technology, amount) {
    one("#sa-profile").value = index;
    one("#sa-rank").value = rank;
    one("#sa-people").value = amount;
    contactTech.value = technology;
  }
  function add(i, rank, technology) {
    const input = count(i),
      { value } = parseCount(input.value);
    if (value === undefined || value >= MAX_PEOPLE) return false;
    if (!value) {
      level(i).value = rank;
      focus(i).value = technology;
    }
    input.value = value + 1;
    input.dispatchEvent(new Event("input", { bubbles: true }));
    track("staff_role_added");
    return true;
  }
  insert.onchange = () => {
    if (insert.value === "") return;
    const i = Number(insert.value);
    insert.value = "";
    add(i, 0, i >= 7 || tech.value === "tbd" ? defaultFocus[i] : tech.value);
    jump(count(i));
  };
  const feedback = () =>
    all(".sa-feedback").forEach((el) => el.replaceChildren());
  one("main").addEventListener(
    "click",
    (event) => {
      const action = event.target.closest(
        "[data-jump],[data-profile],[data-add-role]",
      );
      if (!action) return;
      const data = action.dataset;
      if (data.jump !== undefined) {
        choose(Number(data.jump));
        return;
      }
      const i = Number(data.profile ?? data.addRole);
      const rank = data.level ?? 0;
      const selectedTech = data.focus ?? tech.value;
      const technology =
        i >= 7 || selectedTech === "tbd" ? defaultFocus[i] : selectedTech;
      if (data.profile !== undefined) {
        if (!allowChange()) {
          event.preventDefault();
          return;
        }
        clearSummary();
        profile(i, rank, technology, 1);
        one("#sa-duration").value = one("#sv-team-duration").value;
        track("staff_profile_requested");
      } else {
        const ok = add(i, rank, technology);
        const box = one(".sa-feedback", action.closest("article"));
        const link = document.createElement("a");
        link.href = "#team-builder";
        link.textContent = e.view;
        box.replaceChildren(
          ok ? `${e.added} · ${t.roles[i]} × ${count(i).value}. ` : e.max + " ",
          link,
        );
      }
    },
    { signal },
  );
  return {
    rows(team, parsed) {
      let any = false;
      team.forEach((row, i) => {
        const active = row.count > 0 || !!parsed[i].error;
        if (
          !active &&
          count(i).closest(".sv-role").contains(document.activeElement)
        ) {
          one(".sa-insert").hidden = false;
          insert.focus();
          feedback();
        }
        count(i).closest(".sv-role").hidden = !active;
        insert.options[i + 1].disabled = active;
        any ||= active;
      });
      one(".sa-insert span").textContent = any ? t.show : t.start;
      one(".sv-roles-head").hidden = !any;
      one(".sa-insert").hidden = team.every(
        (r, i) => r.count > 0 || parsed[i].error,
      );
    },
    example() {
      feedback();
      sample.forEach((n, i) => {
        count(i).value = n;
        by("sv-ded-", i).value = i === 0 || i === 4 ? "50" : "100";
        level(i).value = i === 0 || i === 7 || i === 2 ? "3" : "2";
        focus(i).value = i === 2 ? "platform" : "revenueCloud";
      });
      tech.value = "revenueCloud";
      one("#sv-team-duration").value = "long";
    },
    reset() {
      feedback();
    },
    edit() {
      jump(all(".sv-role:not([hidden]) input")[0] || insert);
    },
    transfer(team, options, text) {
      if (!allowChange()) return false;
      state.snapshot = { team, options };
      const active = team.filter((r) => r.count);
      const i = team.indexOf(active[0]);
      const common = (key) =>
        active.every((row) => row[key] === active[0][key]);
      const focus = common("focus") ? active[0].focus : "multi";
      profile(
        active.length === 1 ? i : "multi",
        common("level") ? active[0].level : 0,
        options.technology === "tbd" ? focus : options.technology,
        teamTotals(team).people,
      );
      one("#sa-duration").value = options.duration;
      summary.value = text;
      showSummary(true);
      return true;
    },
    contact() {
      one("#sv-name").focus({ preventScroll: true });
      one("#contact").scrollIntoView({ block: "start" });
    },
  };
}
