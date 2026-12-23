// Swap localized static markup without saving input in storage or the URL.
const one = (selector) => document.querySelector(selector);
const all = (selector) => [...document.querySelectorAll(selector)];
export async function switchLanguage(event, signal, mount) {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  const url = new URL(event.currentTarget.href);
  url.hash = location.hash;
  try {
    const response = await fetch(url, { signal });
    if (!response.ok) throw new Error("Translation unavailable");
    const doc = new DOMParser().parseFromString(
      await response.text(),
      "text/html",
    );
    for (const el of all("main [id]:is(input,select,textarea)")) {
      const target = doc.getElementById(el.id);
      if (!target) continue;
      if (el.type === "checkbox" || el.type === "radio")
        target.checked = el.checked;
      else target.value = el.value;
      if (el.id === "cq-assessment" && !el.dataset.edited) target.value = "";
      if (el.dataset.edited) target.dataset.edited = "true";
    }
    const open = all("main details").map((d) => d.open);
    const anchor = all("main > section").find(
      (s) => s.getBoundingClientRect().bottom > 110,
    );
    const offset = anchor?.getBoundingClientRect().top;
    for (const node of all(
      'title,meta[name="description"],meta[property],link[rel="canonical"],script[type="application/ld+json"]',
    )) {
      const attr = ["property", "name", "rel", "type"].find((k) =>
        node.hasAttribute(k),
      );
      const match = doc.querySelector(
        attr
          ? `${node.localName}[${attr}="${node.getAttribute(attr)}"]`
          : "title",
      );
      if (match) node.replaceWith(match);
    }
    document.documentElement.lang = doc.documentElement.lang;
    one("#root").replaceWith(doc.querySelector("#root"));
    history.replaceState(null, "", url);
    mount();
    // Results re-render in the new language; accordions keep their state after that.
    all("main details").forEach((d, i) => (d.open = open[i] ?? d.open));
    if (anchor) {
      const same = document.getElementById(anchor.id);
      if (same)
        scrollTo({
          top: scrollY + same.getBoundingClientRect().top - offset,
          behavior: "instant",
        });
    }
    one(".langs").focus({ preventScroll: true });
  } catch (error) {
    if (error.name !== "AbortError") location.assign(url);
  }
}
