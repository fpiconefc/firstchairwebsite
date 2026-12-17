export function mountHeader(signal) {
  const header = document.querySelector(".site"),
    menu = header.querySelector(".menu"),
    nav = header.querySelector("#navigation");
  const group = nav.querySelector(".sol-nav");
  const trigger = group.querySelector("#solution-toggle");
  const list = group.querySelector("#solution-menu");
  const mobile = matchMedia("(max-width: 1023px)");
  let timer;
  let hoverOnly = false;

  function disclose(open, hover = false) {
    clearTimeout(timer);
    hoverOnly = hover;
    list.hidden = !open;
    trigger.setAttribute("aria-expanded", String(open));
  }
  function toggle(open) {
    if (!open) disclose(false);
    nav.classList.toggle("open", open);
    menu.setAttribute("aria-expanded", String(open));
  }

  menu.onclick = () => {
    const open = !nav.classList.contains("open");
    toggle(open);
    if (open) {
      nav.scrollTop = 0;
      trigger.focus({ preventScroll: true });
    }
  };
  trigger.onclick = () => disclose(list.hidden || hoverOnly);
  trigger.onkeydown = (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      disclose(true);
      list.querySelector("a").focus();
    }
  };
  group.onpointerenter = (e) => {
    clearTimeout(timer);
    if (!mobile.matches && e.pointerType === "mouse" && list.hidden)
      timer = setTimeout(() => disclose(true, true), 100);
  };
  group.onpointerleave = (e) => {
    clearTimeout(timer);
    if (
      !mobile.matches &&
      e.pointerType === "mouse" &&
      !list.contains(document.activeElement)
    )
      timer = setTimeout(() => disclose(false), 180);
  };
  nav.onclick = (event) => {
    const link = event.target.closest("a");
    if (!link) return;
    // A dialog opened from a menu link needs a visible focus return point.
    if (list.contains(link) && document.querySelector("dialog[open]")) {
      document.querySelector("dialog[open]").addEventListener(
        "close",
        () => {
          if (location.hash !== "#contact")
            (mobile.matches ? menu : trigger).focus({ preventScroll: true });
        },
        { once: true, signal },
      );
    }
    toggle(false);
  };
  document.addEventListener(
    "keydown",
    (event) => {
      if (event.key !== "Escape") return;
      if (!list.hidden) {
        disclose(false);
        trigger.focus();
      } else if (nav.classList.contains("open")) {
        toggle(false);
        menu.focus();
      }
    },
    { signal },
  );

  function outside(event) {
    if (!group.contains(event.target)) disclose(false);
    if (!nav.contains(event.target) && !menu.contains(event.target))
      toggle(false);
  }
  document.addEventListener("click", outside, { signal });
  document.addEventListener("focusin", outside, { signal });
  signal.addEventListener("abort", () => clearTimeout(timer), { once: true });
  mobile.addEventListener("change", () => toggle(false), { signal });

  const shade = () => header.classList.toggle("scrolled", scrollY > 4);
  addEventListener("scroll", shade, { passive: true, signal });
  shade();
}
