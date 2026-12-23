// Preselect the contact form from a trigger's data-product / data-service attributes.
export function choose(source) {
  const product = document.querySelector("#product");
  const service = document.querySelector("#service");
  service.selectedIndex = Number(source.dataset.service ?? 0);
  if (source.dataset.product !== undefined)
    product.selectedIndex = Number(source.dataset.product);
}

// Show the shared detail dialog. With `source`, its action opens the contact form preselected.
export function showDialog(heading, body, source) {
  const dialog = document.querySelector("dialog");
  dialog.querySelector("h2").textContent = heading;
  const intro = dialog.querySelector("article > p");
  intro.textContent = body;
  intro.hidden = !body;
  dialog.classList.toggle(
    "sol-dialog",
    !!source?.hasAttribute("data-scenario"),
  );
  for (const panel of dialog.querySelectorAll("[data-scenario]"))
    panel.hidden = panel !== source;
  const action = dialog.querySelector("a");
  action.hidden = !source;
  action.onclick = () => {
    choose(source);
    dialog.close();
  };
  dialog.showModal();
  dialog.scrollTop = 0;
}

export function mountContact() {
  const dialog = document.querySelector("dialog");
  dialog.querySelector("button").onclick = () => dialog.close();
  document
    .querySelectorAll("a[data-product]")
    .forEach((link) => (link.onclick = () => choose(link)));
  document.querySelectorAll("button.svc,.minor button,.guide").forEach((button) => {
    button.onclick = () =>
      showDialog(
        (button.querySelector("h3") ?? button).textContent.trim(),
        button.querySelector("template").content.textContent,
        button,
      );
  });
  // Demo only. Keep all contact data in the current document and render it as text.
  const review = document.querySelector("[data-preview]");
  review.onclick = () => {
    const fields = document.querySelectorAll(
      ".form input,.form select,.form textarea",
    );
    showDialog(
      review.dataset.preview,
      Array.from(fields, (field) => field.value)
        .filter(Boolean)
        .join("\n") +
        "\n\n" +
        document.querySelector(".form p").textContent,
    );
  };
}
