import { readFileSync } from "node:fs";
import { arrow } from "./icons.js";
import { href, linkAttrs } from "../config/routes.js";
const map = readFileSync(new URL("./americas.svg", import.meta.url), "utf8");
// Recruiting section. The map keeps the locations where the team collaborates.
export function careers({ careers: copy }, lang) {
  // Pin and text coordinates use the SVG's viewBox.
  const places = [
    ["Missoula", 123, 81, 19, -14],
    ["Buenos Aires", 360, 428, 19, 28],
    ["Bolivia", 317, 351, -20, 6],
    ["Honduras", 237, 221, -24, 24],
    [copy.brazil, 409, 381, 18, 3],
    ["Chile", 308, 423, -19, 6],
  ];
  const pins = places
    .map(
      ([name, x, y, dx, dy]) => `
  <g transform="translate(${x} ${y})">
    <circle r="14" fill="#ffffffbb" stroke="#80b8e3"/>
    <circle r="7" fill="#ffc607" stroke="#113e62" stroke-width="3"/>
    <text text-anchor="${dx < 0 ? "end" : "start"}" x="${dx}" y="${dy}" font-size="20" font-weight="600" fill="#113e62" stroke="white" stroke-width="6" paint-order="stroke">${name}</text>
  </g>`,
    )
    .join("");
  return `<section id="careers" class="skyPanel"><div class="wrap pad geography">
  <div class="map">${map.replace("{{label}}", copy.map).replace("<!-- markers -->", pins)}</div>
  <div class="join"><div class="tag">${copy.eyebrow}</div><h2>${copy.title}</h2>
    <p>${copy.description}</p>
    <a class="primary" ${linkAttrs(href("careers", lang))}>${copy.action}${arrow}</a>
  </div>
 </div></section>`;
}
