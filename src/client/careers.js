import { mountHeader } from "./header.js";

const one = (s) => document.querySelector(s);
const all = (s) => [...document.querySelectorAll(s)];
const compact = matchMedia("(max-width: 820px)");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const normalize = (s) =>
  s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
let cycle;

function go(element) {
  element.focus({ preventScroll: true });
  element.scrollIntoView({ block: "start" });
}

function mountBoard(signal, initial) {
  const board = one(".jr-browser");
  const links = all("[data-job]");
  const base = board.dataset.base;
  const filters = all("#filters select");
  const keyword = one("#keyword");
  const toggle = one("#toggle-filters");
  const other = one(".langs");
  const alternate = board.dataset.other;
  const defaultTitle = document.title.split(" | ").at(-1);
  const suffix = (slug) => (slug ? slug + "/" : "");
  const current = () =>
    links.find((a) => a.dataset.job === board.dataset.selected);
  const currentPanel = () => one("[data-role]:not([hidden])");
  function display(slug, open) {
    board.dataset.selected = open ? slug : "";
    board.classList.toggle("jr-open", open);
    for (const link of links)
      link.setAttribute("aria-current", link.dataset.job === slug);
    for (const panel of all("[data-role]"))
      panel.hidden = panel.dataset.role !== slug;
    other.href = alternate + suffix(board.dataset.selected);
    document.title = current()
      ? current().querySelector("strong").textContent + " | " + defaultTitle
      : defaultTitle;
  }
  function filter() {
    const words = normalize(keyword.value.trim()).split(/\s+/);
    for (const a of links) {
      const search = normalize(a.textContent + " " + a.dataset.keywords);
      a.hidden =
        !words.every((word) => search.includes(word)) ||
        filters.some((f) => f.value && a.dataset[f.id] !== f.value);
    }
    const visible = links.filter((a) => !a.hidden);
    one("#count").textContent = visible.length;
    one("#no-match").hidden = visible.length > 0;
    if (!current() || current().hidden) {
      if (current()) history.replaceState(null, "", base + "#positions");
      display(visible[0]?.dataset.job || "", false);
    }
  }
  toggle.onclick = () =>
    toggle.setAttribute(
      "aria-expanded",
      toggle.getAttribute("aria-expanded") !== "true",
    );
  keyword.oninput = filter;
  filters.forEach((f) => (f.onchange = filter));
  function reset() {
    keyword.value = "";
    filters.forEach((f) => (f.value = ""));
    filter();
  }
  one("#clear").onclick = () => {
    reset();
    keyword.focus();
  };
  function showDetail() {
    if (!currentPanel()) return;
    go(
      compact.matches
        ? currentPanel().querySelector(".jr-back")
        : currentPanel().querySelector(".tag"),
    );
  }
  for (const link of links)
    link.onclick = (e) => {
      if (e.metaKey || e.shiftKey || e.ctrlKey || e.altKey) return;
      e.preventDefault();
      if (current() !== link) history.pushState(null, "", link.href);
      display(link.dataset.job, true);
      showDetail();
    };
  function back() {
    const last = current();
    history.replaceState(null, "", base + "#positions");
    display(last?.dataset.job || "", false);
    if (last) go(last);
  }
  all(".jr-back").forEach((b) => (b.onclick = back));
  for (const btn of all("[data-share]")) {
    const label = btn.querySelector("span"),
      original = label.textContent;
    btn.onclick = async () => {
      const slug = btn.closest("[data-role]").dataset.role;
      const link = links.find((a) => a.dataset.job === slug);
      try {
        if (navigator.share) {
          await navigator.share({
            title: link.querySelector("strong").textContent,
            url: link.href,
          });
          return;
        }
      } catch (err) {
        if (err.name === "AbortError") return;
      }
      try {
        await navigator.clipboard.writeText(link.href);
        label.textContent = btn.dataset.copied;
        setTimeout(() => (label.textContent = original), 2200);
      } catch {
        window.prompt(original, link.href);
      }
    };
  }
  function sync() {
    const target = links.find((a) => a.pathname === location.pathname);
    if (target?.hidden) reset();
    display(
      target?.dataset.job || links.find((a) => !a.hidden)?.dataset.job || "",
      !!target,
    );
    if (target && !location.hash) showDetail();
  }
  addEventListener("popstate", sync, { signal });
  filter();
  if (initial && !location.hash && current()) showDetail();
  all('a[href="#positions"]').forEach(
    (a) =>
      (a.onclick = (e) => {
        e.preventDefault();
        history.pushState(null, "", base + "#positions");
        display(currentPanel()?.dataset.role || "", false);
        go(one("#positions"));
      }),
  );
}

function mountForm() {
  const form = one("#application"),
    cv = one("#cv"),
    drop = one(".jr-drop"),
    remove = one("#remove-file"),
    checked = one("#checked");
  const position = one("#position"),
    specialty = one("#specialty");
  form.onsubmit = (e) => e.preventDefault();
  form.oninput = () => (checked.hidden = true);
  function select(prefill) {
    one("#selected").textContent = position.selectedOptions[0].text;
    if (prefill)
      specialty.value = position.value ? position.selectedOptions[0].text : "";
    checked.hidden = true;
  }
  select(false);
  position.onchange = () => select(true);
  for (const a of all("[data-apply]"))
    a.onclick = (e) => {
      e.preventDefault();
      if (position.value !== a.dataset.apply) {
        position.value = a.dataset.apply;
        select(true);
      }
      go(one("#apply"));
    };
  function validate(files) {
    checked.hidden = true;
    const file = files[0];
    const bad =
      files.length > 1 ||
      (file &&
        (!/\.(docx?|pdf)$/i.test(file.name) ||
          file.size > 5 * 1024 * 1024 ||
          file.size === 0));
    if (bad || !file) cv.value = "";
    else if (cv.files !== files) cv.files = files;
    cv.setCustomValidity(bad ? cv.dataset.invalid : "");
    cv.setAttribute("aria-invalid", String(!!bad));
    one("#file-info").textContent = bad ? cv.dataset.invalid : file?.name || "";
    remove.hidden = !cv.files.length;
  }
  cv.onchange = () => validate(cv.files);
  drop.ondragover = (e) => {
    e.preventDefault();
    drop.classList.add("jr-drag");
  };
  drop.ondragleave = () => drop.classList.remove("jr-drag");
  drop.ondrop = (e) => {
    e.preventDefault();
    drop.classList.remove("jr-drag");
    validate(e.dataTransfer.files);
  };
  remove.onclick = () => {
    validate([]);
    cv.focus();
  };
  if (cv.files.length) validate(cv.files);
  one("#review").onclick = () => {
    if (form.reportValidity()) {
      checked.hidden = false;
      checked.scrollIntoView({ block: "nearest" });
    }
  };
}

function mountTeam(signal) {
  const track = one(".jr-track"),
    buttons = all("[data-slide]");
  function refresh() {
    buttons[0].disabled = track.scrollLeft < 2;
    buttons[1].disabled =
      track.scrollLeft + track.clientWidth >= track.scrollWidth - 2;
  }
  track.onscroll = refresh;
  addEventListener("resize", refresh, { signal });
  buttons.forEach(
    (b) =>
      (b.onclick = () =>
        track.scrollBy({
          left:
            Number(b.dataset.slide) *
            (track.children[1].offsetLeft - track.children[0].offsetLeft),
          behavior: reduced.matches ? "instant" : "smooth",
        })),
  );
  refresh();
}

// Transfer only local DOM state. Never serialize an application into storage, URLs or requests.
async function translate(e) {
  if (e.metaKey || e.shiftKey || e.ctrlKey || e.altKey) return;
  e.preventDefault();
  const url = new URL(e.currentTarget.href);
  url.hash = location.hash;
  const signal = cycle.signal;
  try {
    const response = await fetch(url, { signal });
    if (!response.ok) throw Error();
    const doc = new DOMParser().parseFromString(
      await response.text(),
      "text/html",
    );
    for (const el of all(".jr input,.jr select,.jr textarea")) {
      const target = doc.getElementById(el.id);
      if (el.type === "file") target.files = el.files;
      else target.value = el.value;
    }
    all(".jr details").forEach(
      (d, i) => (doc.querySelectorAll(".jr details")[i].open = d.open),
    );
    doc
      .querySelector("#toggle-filters")
      .setAttribute(
        "aria-expanded",
        one("#toggle-filters").getAttribute("aria-expanded"),
      );
    const anchor = all(".jr section")
      .filter((el) => el.getBoundingClientRect().top <= 105)
      .at(-1);
    const top = anchor?.getBoundingClientRect().top;
    const index = all(".jr section").indexOf(anchor);
    document.documentElement.lang = doc.documentElement.lang;
    for (const selector of [
      "title",
      "meta[name=description]",
      "meta[property]",
      "link[rel=canonical]",
      "script[type='application/ld+json']",
      "#root",
    ]) {
      const newer = doc.querySelectorAll(selector);
      all(selector).forEach((old, i) => old.replaceWith(newer[i]));
    }
    history.replaceState(null, "", url);
    mount();
    if (anchor)
      scrollBy({
        top: all(".jr section")[index].getBoundingClientRect().top - top,
        behavior: "instant",
      });
    one(".langs").focus({ preventScroll: true });
  } catch (err) {
    if (err.name !== "AbortError") one(".langs").focus();
  }
}
function mount(initial = false) {
  cycle?.abort();
  cycle = new AbortController();
  mountHeader(cycle.signal);
  mountBoard(cycle.signal, initial);
  mountForm();
  mountTeam(cycle.signal);
  one(".langs").onclick = translate;
}
mount(true);
