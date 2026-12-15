import { mountHero } from "./hero.js";
import { mountContact } from "./contact.js";
import { createState, mountSolutions } from "./solutions.js";

const state = createState();
let lifecycle, readStage;
function mount() {
  const stage = readStage?.();
  lifecycle?.abort();
  lifecycle = new AbortController();
  const { signal } = lifecycle;
  const showStep = mountSolutions(state);
  readStage = mountHero(
    document.querySelector(".hero"),
    showStep,
    signal,
    stage,
  );
  mountContact();
  const menu = document.querySelector(".menu"),
    nav = document.querySelector("nav");
  function toggle(open) {
    nav.classList.toggle("open", open);
    menu.setAttribute("aria-expanded", String(open));
  }
  menu.onclick = () => toggle(!nav.classList.contains("open"));
  nav.onclick = () => toggle(false);
  document.addEventListener(
    "keydown",
    (event) => {
      if (event.key === "Escape" && nav.classList.contains("open")) {
        toggle(false);
        menu.focus();
      }
    },
    { signal },
  );
  for (const link of document.querySelectorAll(".mobileLang,.langs"))
    link.onclick = changeLanguage;
}
const fields = () => [
  ...document.querySelectorAll(".form input,.form textarea,.form select"),
];
async function changeLanguage(event) {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  const url = new URL(event.currentTarget.href);
  url.hash = location.hash;
  // Swap the static translation in place, preserving unfinished input without browser storage.
  try {
    const response = await fetch(url, { signal: lifecycle.signal });
    if (!response.ok) throw new Error("Translation unavailable");
    const page = new DOMParser().parseFromString(
      await response.text(),
      "text/html",
    );
    const values = fields().map((field) =>
      field instanceof HTMLSelectElement ? field.selectedIndex : field.value,
    );
    document.querySelector("#root").replaceWith(page.querySelector("#root"));
    document.documentElement.lang = page.documentElement.lang;
    document.title = page.title;
    document.querySelector("meta[name=description]").content =
      page.querySelector("meta[name=description]").content;
    history.replaceState(null, "", url);
    mount();
    fields().forEach((field, i) => {
      if (field instanceof HTMLSelectElement) field.selectedIndex = values[i];
      else field.value = values[i];
    });
    updateClocks();
  } catch (error) {
    if (error.name !== "AbortError") location.assign(url);
  }
}
function updateClocks() {
  const now = new Date();
  document.querySelectorAll("[data-zone]").forEach((node) => {
    node.textContent = now.toLocaleTimeString("en-GB", {
      timeZone: node.dataset.zone,
      hour: "2-digit",
      minute: "2-digit",
    });
  });
}
mount();
updateClocks();
setInterval(updateClocks, 15000);
