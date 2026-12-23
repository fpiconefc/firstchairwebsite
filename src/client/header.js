// Shared header: the mobile menu button and every dropdown group
// (.nav-group > .nav-toggle + .nav-panel). Each button controls its own
// panel and only one panel is open at a time. Every listener is tied to
// `signal`, so a language switch or remount removes them with the timers.
export function mountHeader(signal) {
  const header = document.querySelector(".site"),
    menu = header.querySelector(".menu"),
    nav = header.querySelector("#navigation");
  const groups = [...nav.querySelectorAll(".nav-group")].map((root) => ({
    root,
    key: root.dataset.menu,
    trigger: root.querySelector(".nav-toggle"),
    panel: root.querySelector(".nav-panel"),
  }));
  const mobile = matchMedia("(max-width: 1023px)");
  const on = (target, type, handler, options = {}) =>
    target.addEventListener(type, handler, { ...options, signal });
  let timer;
  let open = null; // the group whose panel is visible
  let hoverOnly = false; // opened by mouse hover, not pinned by a click

  function report(key) {
    const detail = {
      event: "navigation_menu_opened",
      menu: key,
      language: document.documentElement.lang,
    };
    window.dispatchEvent(new CustomEvent("firstchair:analytics", { detail }));
    window.dataLayer?.push(detail);
  }
  function disclose(group, show, hover = false) {
    clearTimeout(timer);
    hoverOnly = show && hover;
    for (const g of groups) {
      const visible = show && g === group;
      g.panel.hidden = !visible;
      g.trigger.setAttribute("aria-expanded", String(visible));
    }
    const previous = open;
    open = show ? group : null;
    if (open && open !== previous) report(open.key);
  }
  const closeAll = () => disclose(null, false);
  function toggle(show) {
    if (!show) closeAll();
    nav.classList.toggle("open", show);
    menu.setAttribute("aria-expanded", String(show));
  }
  const links = (group) => [...group.panel.querySelectorAll("a")];

  on(menu, "click", () => {
    const show = !nav.classList.contains("open");
    toggle(show);
    if (show) {
      nav.scrollTop = 0;
      groups[0]?.trigger.focus({ preventScroll: true });
    }
  });
  for (const group of groups) {
    const { root, trigger, panel } = group;
    on(trigger, "click", () => disclose(group, open !== group || hoverOnly));
    on(trigger, "keydown", (e) => {
      if (e.key !== "ArrowDown") return;
      e.preventDefault();
      disclose(group, true);
      links(group)[0]?.focus();
    });
    // Arrow keys move between the panel's links; Tab keeps its usual order.
    on(panel, "keydown", (e) => {
      const items = links(group),
        i = items.indexOf(document.activeElement);
      const next = {
        ArrowDown: i + 1,
        ArrowUp: i - 1,
        Home: 0,
        End: items.length - 1,
      }[e.key];
      if (next === undefined || i < 0) return;
      e.preventDefault();
      if (next < 0) trigger.focus();
      else items[Math.min(next, items.length - 1)].focus();
    });
    on(root, "pointerenter", (e) => {
      clearTimeout(timer);
      if (!mobile.matches && e.pointerType === "mouse" && open !== group)
        timer = setTimeout(() => disclose(group, true, true), 100);
    });
    on(root, "pointerleave", (e) => {
      clearTimeout(timer);
      if (
        !mobile.matches &&
        e.pointerType === "mouse" &&
        open === group &&
        !root.contains(document.activeElement)
      )
        timer = setTimeout(closeAll, 180);
    });
  }
  on(nav, "click", (event) => {
    const link = event.target.closest("a");
    if (!link) return;
    const from = groups.find((g) => g.panel.contains(link));
    // A dialog opened from a menu link needs a visible focus return point.
    const dialog = document.querySelector("dialog[open]");
    if (from && dialog) {
      dialog.addEventListener(
        "close",
        () => {
          if (location.hash !== "#contact")
            (mobile.matches ? menu : from.trigger).focus({
              preventScroll: true,
            });
        },
        { once: true, signal },
      );
    }
    toggle(false);
  });
  on(document, "keydown", (event) => {
    if (event.key !== "Escape") return;
    if (open) {
      const { trigger } = open;
      closeAll();
      trigger.focus();
    } else if (nav.classList.contains("open")) {
      toggle(false);
      menu.focus();
    }
  });

  // Pressing another toggle moves focus before its click. Closing the open
  // panel on that focus would shift the stacked mobile accordions under the
  // pointer, so the click itself decides which panel stays open.
  let pressing = false;
  on(nav, "pointerdown", (e) => {
    pressing = !!e.target.closest(".nav-toggle");
  });
  function outside(event) {
    if (event.type === "focusin" && pressing) return;
    if (event.type === "click") pressing = false;
    if (open && !open.root.contains(event.target)) closeAll();
    if (!nav.contains(event.target) && !menu.contains(event.target))
      toggle(false);
  }
  on(document, "click", outside);
  on(document, "focusin", outside);
  signal.addEventListener("abort", () => clearTimeout(timer), { once: true });
  on(mobile, "change", () => toggle(false));

  const shade = () => header.classList.toggle("scrolled", scrollY > 4);
  on(window, "scroll", shade, { passive: true });
  shade();
}
