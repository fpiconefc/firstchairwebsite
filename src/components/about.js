import { readFileSync } from "node:fs";
import { arrow } from "./icons.js";
const map = readFileSync(new URL("./americas.svg", import.meta.url), "utf8");
export function about({ about: copy, cta }) {
  // Pin and text coordinates use the SVG's viewBox.
  const places = [
    ["Missoula", "America/Denver", 123, 81, 19, -14],
    ["Buenos Aires", "America/Argentina/Buenos_Aires", 360, 428, 19, 28],
    ["Bolivia", "America/La_Paz", 317, 351, -20, 6],
    ["Honduras", "America/Tegucigalpa", 237, 221, -24, 24],
    [copy.brazil, "America/Sao_Paulo", 409, 381, 18, 3],
    ["Chile", "America/Santiago", 308, 423, -19, 6],
  ];
  const pins = places
    .map(
      ([name, , x, y, dx, dy]) => `
  <g transform="translate(${x} ${y})">
    <circle r="14" fill="#ffffffbb" stroke="#80b8e3"/>
    <circle r="7" fill="#ffc607" stroke="#113e62" stroke-width="3"/>
    <text text-anchor="${dx < 0 ? "end" : "start"}" x="${dx}" y="${dy}" font-size="20" font-weight="600" fill="#113e62" stroke="white" stroke-width="6" paint-order="stroke">${name}</text>
  </g>`,
    )
    .join("");
  const clocks = places
    .map(
      ([name, zone]) =>
        `<div>${name}<strong data-zone="${zone}"></strong></div>`,
    )
    .join("");
  return `<section id="about" class="skyPanel"><div class="wrap pad geography">
  <div class="map">${map.replace("{{label}}", copy.map).replace("<!-- markers -->", pins)}</div>
  <div><div class="tag">${copy.eyebrow}</div><h2>${copy.title}</h2>
    <p>${copy.description}</p><div id="clocks">${clocks}</div>
    <p class="hint">${copy.hint}</p><a class="link" href="#contact">${cta}${arrow}</a>
  </div>
 </div></section>`;
}
