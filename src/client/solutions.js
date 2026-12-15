import { scenarios, calculate, money, order } from "./pricing.js";

function buttonGroup(selector, initial, change) {
  const buttons = [...document.querySelectorAll(selector + " button")];
  const select = (index) => {
    buttons.forEach((button, i) => {
      button.classList.toggle("on", i === index);
      button.setAttribute("aria-pressed", String(i === index));
    });
    change(index, buttons[index]);
  };
  buttons.forEach((button, i) => {
    button.onclick = () => select(i);
    button.onkeydown = (event) => {
      if (!["ArrowLeft", "ArrowRight"].includes(event.key)) return;
      event.preventDefault();
      const next =
        (i + buttons.length + (event.key === "ArrowRight" ? 1 : -1)) %
        buttons.length;
      select(next);
      buttons[next].focus();
    };
  });
  select(initial);
  return select;
}
function renderReceipt(step, input) {
  const sale = order(input);
  const receipt = document.querySelector(".receipt strong");
  receipt.textContent = step
    .querySelector("strong")
    .textContent.replace(/\{(\w+)\}/g, (_, key) =>
      ["discount", "seats"].includes(key) ? sale[key] : money(sale[key]),
    );
}
export function createState() {
  return {
    values: scenarios.map((s) => [...s.defaults]),
    platform: 0,
    step: 2,
  };
}
export function mountSolutions(state) {
  const panels = [...document.querySelectorAll(".feature")];
  const select = buttonGroup(".tabs", state.platform, (index) => {
    state.platform = index;
    panels.forEach((panel, i) => (panel.hidden = i !== index));
  });
  document.querySelector(".actions .link").onclick = () => select(0);
  const info = document.querySelector(".info");
  const showStep = buttonGroup(".rail", state.step, (index, button) => {
    state.step = index;
    const content = button.querySelector("template").content;
    info.querySelector("small").textContent =
      `0${index + 1} / 08 \u00a0 · \u00a0 ${button.textContent.trim()}`;
    for (const tag of ["h3", "p"])
      info.querySelector(tag).textContent =
        content.querySelector(tag).textContent;
    renderReceipt(content, state.values[0]);
  });
  document.querySelectorAll(".stepControls button").forEach((button, i) => {
    button.onclick = () => showStep((state.step + (i ? 1 : 7)) % 8);
  });
  panels.forEach((panel, index) => {
    const sliders = [...panel.querySelectorAll("input")];
    const outputs = panel.querySelectorAll("output");
    const picker = panel.querySelector("select");
    const totals = panel.querySelectorAll(".calc b");
    const notes = JSON.parse(panel.querySelector("script").textContent);
    function update() {
      const input = sliders.map((slider, j) => {
        outputs[j].textContent =
          slider.valueAsNumber.toLocaleString("en-US") +
          outputs[j].dataset.unit;
        return slider.valueAsNumber;
      });
      input.push(picker.selectedIndex);
      state.values[index] = input;
      const { lines, note } = calculate(index, input, notes);
      totals.forEach(
        (node, j) =>
          (node.textContent =
            typeof lines[j] === "number" ? money(lines[j]) : lines[j]),
      );
      panel.querySelector(".calc p").textContent = note;
      if (index === 0) showStep(state.step);
    }
    function apply(values) {
      sliders.forEach((slider, i) => (slider.value = values[i]));
      picker.selectedIndex = values[2];
      update();
    }
    sliders.forEach((slider) => (slider.oninput = update));
    picker.onchange = update;
    panel.querySelector(".demohead button").onclick = () =>
      apply(scenarios[index].defaults);
    apply(state.values[index]);
  });
  return showStep;
}
