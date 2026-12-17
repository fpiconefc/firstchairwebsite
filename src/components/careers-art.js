// Stylized, decorative call screen. The portraits don't represent specific staff.
const portrait = (x, y, style, bg, skin, hair, shirt) => {
  const curls = Array.from(
    { length: 12 },
    (_, n) =>
      `<circle cx="${97 + 44 * Math.cos((Math.PI * n) / 11)}" cy="${56 - 38 * Math.sin((Math.PI * n) / 11)}" r="16"/>`,
  ).join("");
  return `<g transform="translate(${x} ${y})" clip-path="url(#tile)">
 <rect width="194" height="142" fill="${bg}"/>
 <circle cx="${style % 2 ? 147 : 43}" cy="28" r="93" fill="#fff" opacity=".18"/>
 <path fill="#fff" opacity=".23" d="M0 124Q80 136 194 59V142H0Z"/>
 <g fill="${hair}">
 ${[`<path d="M42 129 Q54 106 51 62C47-15 148-15 143 63Q143 110 160 123Z"/>`, `<path d="M61 74Q27 14 85 12L132 2L129 15Q152 21 133 79Z"/>`, curls, `<circle cx="108" cy="21" r="21"/><circle cx="93" cy="55" r="43"/>`][style]}
 </g>
 <path d="M22 156Q27 107 80 103H114Q168 106 172 156" fill="${shirt}"/>
 <path d="M78 85V105Q96 133 115 105V84" fill="${skin}"/>
 <path d="M78 86V96Q98 115 115 96V84" fill="#6d2d28" opacity=".3"/>
 <g transform="rotate(${[-6, 5, 4, -5][style]} 96 60)">
 <g fill="${skin}"><circle cx="61" cy="67" r="9"/><circle cx="132" cy="67" r="9"/><rect x="61" y="20" width="71" height="80" rx="35"/></g>
 <path fill="${hair}" d="${
   [
     "M57 61Q69 58 84 30Q107 51 136 48Q129 9 92 11Q58 11 57 61",
     "M59 61L70 38Q114 39 126 28L134 58Q144 11 102 12Q56 10 59 61",
     "M58 60L72 42Q82 50 95 39Q109 51 121 36L135 59Q137 11 95 11Q52 13 58 60",
     "M57 61Q65 53 70 32Q100 54 134 51Q129 8 95 14Q58 14 57 61",
   ][style]
 }"/>
 <g stroke="#102941" stroke-width="3" stroke-linecap="round" fill="none">
 <path d="M80 62v3m31-3v3M74 54q5-4 12-2m19 0q6-2 12 2"/>
 ${style == 1 || style == 3 ? '<path d="M61 60h7m23 1h9m23 0h9"/><rect x="68" y="56" width="23" height="17" rx="7"/><rect x="100" y="56" width="23" height="17" rx="7"/>' : ""}
 <path d="M96 64l-2 8h4" opacity=".35" stroke-width="1.6"/></g>
 ${style == 2 ? `<path d="M61 67Q97 95 132 67Q126 103 97 103Q69 102 61 67" fill="${hair}"/>` : ""}
 <path d="M85 79q10 15 22 0Z" fill="white"/>
 ${[0, 3].includes(style) ? '<g fill="#ffc607"><circle cx="59" cy="75" r="4"/><circle cx="133" cy="75" r="4"/></g>' : ""}</g>
 <path d="M64 106Q97 148 129 106" stroke="white" opacity=".45" stroke-width="3" fill="none"/>
 </g>`;
};
export function callArt() {
  const waves = Array.from(
    { length: 32 },
    (_, n) =>
      `<path d="M-90 ${240 + n * 5} C 115 ${450 + n} 413 ${8 + n * 2} 778 ${154 + n * 7}" stroke="${n === 24 ? "#ffc607" : "#4c96c6"}" stroke-width="${n === 24 ? 4 : 0.65}" opacity="${n === 24 ? 1 : 0.5}"/>`,
  ).join("");
  return `<svg class="jr-art" viewBox="0 0 620 450" aria-hidden="true" fill="none">
 <defs><clipPath id="tile"><rect width="194" height="142" rx="8"/></clipPath>
 <linearGradient id="case" x2="1" y2=".8"><stop stop-color="#205880"/><stop offset="1" stop-color="#061421"/></linearGradient>
 <linearGradient id="fade"><stop stop-color="white" stop-opacity="0"/><stop offset=".2" stop-color="white"/><stop offset=".84" stop-color="white"/><stop offset="1" stop-color="white" stop-opacity="0"/></linearGradient><mask id="fadeEdges"><rect x="-90" width="868" height="450" fill="url(#fade)"/></mask>
 <filter id="lift" x="-50%" y="-50%" width="200%" height="200%"><feDropShadow dx="0" dy="14" stdDeviation="13" flood-color="#113e62" flood-opacity=".23"/></filter></defs>
 <circle cx="320" cy="220" r="207" fill="#d3ebfb"/>
 <g mask="url(#fadeEdges)">${waves}</g>
 <g filter="url(#lift)" transform="rotate(-3 310 225)">
 <rect x="89" y="48" width="442" height="352" rx="19" fill="url(#case)" stroke="#4c86ac" stroke-width="2"/>
 <circle cx="310" cy="61" r="3" fill="#80b8e3"/>
 ${portrait(109, 74, 0, "#91cbed", "#e89f72", "#102c49", "#ffc607")}
 ${portrait(317, 74, 1, "#ffcf32", "#f7c3a3", "#57362f", "#246799")}
 ${portrait(109, 228, 2, "#609dcb", "#b56c46", "#142538", "#f4fbff")}
 ${portrait(317, 228, 3, "#cce9fa", "#edac87", "#523734", "#154775")}
 <rect x="314" y="225" width="200" height="148" rx="10" stroke="#ffc607" stroke-width="3"/>
 <path d="M49 390H571L559 405Q555 409 543 409H77Q63 409 59 403Z" fill="#83b6d8"/>
 <path d="M49 390H571L562 398H56Z" fill="#d9f1ff"/>
 <path d="M246 390H374L368 395H252Z" fill="#6399bf"/></g>
 <g filter="url(#lift)" transform="translate(488 32) rotate(7)">
 <path fill="white" d="M12 0h78q12 0 12 12v47q0 12-12 12H42L21 89V71H12Q0 71 0 59V12Q0 0 12 0"/>
 <path d="M34 24L20 36L34 48M69 24L83 36L69 48M57 17L45 55" stroke="#195781" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></g>
 <g filter="url(#lift)" transform="translate(83 317) rotate(-10)">
 <rect x="-41" y="-41" width="82" height="82" rx="17" fill="#ffc607"/>
 <path d="M-18 1L-5 14L21-13" stroke="#0a3454" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></g>
 <path stroke="#ffc607" stroke-width="6" stroke-linecap="round" d="M66 103l-24-8m35-6L61 66m33 17-4-24"/>
 </svg>`;
}
