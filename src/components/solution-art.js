// Decorative diagrams for the four solution links. Brand marks use the same
// local originals as the partners row, with no filters applied to the logos.
const mark = (name, x, y, w, h) =>
  `<image href="/images/partners/${name}.svg" x="${x}" y="${y}" width="${w}" height="${h}"/>`;
const line = (x, y, w, color = "#bbd8ec", h = 5) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2.5" fill="${color}"/>`;
const surface = (x, y, w, h) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="white" stroke="#8dbad7" stroke-width="1.2"/>`;
const badge = (x, y, d) =>
  `<g class="sol-accent" transform="translate(${x} ${y})"><circle r="21" fill="#ffc607" stroke="#fff" stroke-width="3"/><path d="${d}" stroke="#103f62" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none"/></g>`;
const illustrations = {
  revenueCloud: () => `<g transform="rotate(-9 129 76)">
 ${surface(78, 24, 103, 101)}${mark("salesforce", 90, 36, 40, 28)}
 ${line(90, 77, 74)}${line(90, 90, 42)}${line(90, 103, 62)}</g>
 <g transform="rotate(6 172 85)">${surface(135, 40, 87, 93)}
 ${line(148, 56, 36, "#195781", 7)}${line(148, 75, 58)}${line(148, 86, 46)}
 <path d="M148 102h58" stroke="#a8c9e3" stroke-dasharray="3 2"/>${line(148, 113, 34, "#287da9")}
 </g>${badge(217, 112, "M-9 0l6 6L9-7")}`,
  nue: () => `${surface(65, 25, 170, 105)}
 ${mark("nue", 79, 38, 55, 18)}${line(182, 44, 38, "#c4dbef", 6)}
 ${[13, 21, 19, 29, 35, 34, 43, 49, 57].map((h, i) => `<rect x="${80 + i * 16}" y="${114 - h}" width="10" height="${h}" rx="2" fill="${i > 6 ? "#ffc607" : i > 3 ? "#2076a4" : "#80b8e3"}"/>`).join("")}
 <path d="M73 74H229" stroke="#144b73" stroke-width="1.5" stroke-dasharray="4 3"/>
 <circle cx="197" cy="74" r="5" fill="#113e62" stroke="white" stroke-width="2"/>`,
  salesforceCpq: () => `${surface(80, 20, 140, 112)}
 ${mark("salesforce", 92, 30, 39, 28)}${line(144, 39, 59, "#195781", 6)}${line(144, 50, 35)}
 ${[67, 88, 109]
   .map(
     (
       y,
       i,
     ) => `<rect x="94" y="${y}" width="13" height="13" rx="3" stroke="${i === 2 ? "#8bb5d1" : "#195781"}" fill="${i === 2 ? "white" : "#195781"}"/>
 ${i === 2 ? "" : `<path d="M97 ${y + 6}l3 3 4-5" fill="none" stroke="white" stroke-width="1.8"/>`}
 ${line(115, y + 4, 58 - i * 8)}`,
   )
   .join("")}
 ${badge(213, 103, "M-6 8L6-8M-6-4a2 2 0 1 0-.1 0M6 8a2 2 0 1 0-.1 0")}`,
  cpqMigration: () => `<g fill="white" stroke="#649bc4" stroke-width="1.6">
 ${[79, 59, 39].map((y) => `<path d="M53 ${y + 9}v20a35 10 0 0 0 70 0v-20" /><ellipse cx="88" cy="${y + 9}" rx="35" ry="10" fill="#e0f2ff"/><circle cx="67" cy="${y + 23}" r="2" fill="#1b5884"/>`).join("")}
 <path d="M188 105a24 24 0 0 1-1-48 30 30 0 0 1 58 11 19 19 0 0 1 1 37Z" stroke="#2179ac" stroke-width="2.2"/></g>
 <path d="M99 85h105" stroke="#174d72" stroke-width="2.2" stroke-dasharray="5 4"/>
 ${badge(152, 85, "M-9 0H9M2-7l7 7-7 7")}`,
};
export function solutionArt(key) {
  const threads = Array.from(
    { length: 20 },
    (_, i) =>
      `<path d="M-60 ${38 + i * 2} C65 ${10 + i * 9},170 ${211 - i * 3},370 ${44 + i}" stroke="${i === 10 ? "#ffc607" : "#69a8d3"}" opacity="${i === 10 ? 1 : 0.55}" stroke-width="${i === 10 ? 2 : 0.65}"/>`,
  ).join("");
  return `<div class="sol-art"><svg aria-hidden="true" viewBox="0 0 300 156" fill="none" focusable="false">
 <g>${threads}</g><g class="sol-object">${illustrations[key]()}</g></svg></div>`;
}
