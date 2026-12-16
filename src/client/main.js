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
  mountHeader(signal);
  // Footer links to services and other solutions open the matching detail dialog.
  for (const link of document.querySelectorAll("a[data-opens]"))
    link.onclick = (event) => {
      const target = document.querySelector(link.hash);
      if (!target) return;
      event.preventDefault();
      target.click();
    };
  document.querySelector("[data-year]").textContent = new Date().getFullYear();
  document.querySelector(".langs").onclick = changeLanguage;
}
function mountHeader(signal) {
  const header = document.querySelector(".site"),
    menu = header.querySelector(".menu"),
    nav = header.querySelector("#navigation");
  function toggle(open) {
    nav.classList.toggle("open", open);
    menu.setAttribute("aria-expanded", String(open));
  }
  menu.onclick = () => toggle(!nav.classList.contains("open"));
  nav.onclick = (event) => {
    if (event.target.closest("a")) toggle(false);
  };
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
  document.addEventListener(
    "click",
    (event) => {
      if (nav.classList.contains("open") && !header.contains(event.target))
        toggle(false);
    },
    { signal },
  );
  // A subtle shadow separates the sticky header from the content once the page scrolls.
  const shade = () => header.classList.toggle("scrolled", scrollY > 4);
  addEventListener("scroll", shade, { passive: true, signal });
  shade();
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
    for (const selector of [
      "meta[name=description]",
      "meta[property='og:title']",
      "meta[property='og:description']",
      "meta[property='og:url']",
      "meta[property='og:locale']",
    ])
      document.querySelector(selector).content =
        page.querySelector(selector).content;
    document.querySelector("link[rel=canonical]").href =
      page.querySelector("link[rel=canonical]").href;
    document.querySelector("script[type='application/ld+json']").textContent =
      page.querySelector("script[type='application/ld+json']").textContent;
    history.replaceState(null, "", url);
    mount();
    fields().forEach((field, i) => {
      if (field instanceof HTMLSelectElement) field.selectedIndex = values[i];
      else field.value = values[i];
    });
  } catch (error) {
    if (error.name !== "AbortError") location.assign(url);
  }
}
mount();
