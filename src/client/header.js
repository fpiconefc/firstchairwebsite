export function mountHeader(signal) {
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
