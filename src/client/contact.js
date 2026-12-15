export function mountContact() {
  const dialog = document.querySelector("dialog");
  const title = dialog.querySelector("h2");
  const description = dialog.querySelector("p");
  const action = dialog.querySelector("a");
  const product = document.querySelector("#product");
  const service = document.querySelector("#service");
  function choose(button) {
    service.selectedIndex = Number(button.dataset.service ?? 0);
    if (button.dataset.product !== undefined)
      product.selectedIndex = Number(button.dataset.product);
  }
  dialog.querySelector("button").onclick = () => dialog.close();
  document
    .querySelectorAll("a[data-product]")
    .forEach((link) => (link.onclick = () => choose(link)));
  document.querySelectorAll(".svc,.minor button,.guide").forEach((button) => {
    button.onclick = () => {
      title.textContent = (
        button.querySelector("h3") ?? button
      ).textContent.trim();
      description.textContent =
        button.querySelector("template").content.textContent;
      action.hidden = false;
      action.onclick = () => {
        choose(button);
        dialog.close();
      };
      dialog.showModal();
    };
  });
  // Demo only. Keep all contact data in the current document and render it as text.
  const review = document.querySelector("[data-preview]");
  review.onclick = () => {
    const fields = document.querySelectorAll(
      ".form input,.form select,.form textarea",
    );
    title.textContent = review.dataset.preview;
    description.textContent =
      Array.from(fields, (field) => field.value)
        .filter(Boolean)
        .join("\n") +
      "\n\n" +
      document.querySelector(".form p").textContent;
    action.hidden = true;
    dialog.showModal();
  };
}
