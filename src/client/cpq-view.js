// Results markup for the Salesforce CPQ simulator. Shared by the static build
// and the browser, so the first paint and later updates are identical.
import {
  STAGES,
  approvalRules,
  catalog,
  calculate,
} from "./cpq-math.js";

const locale = (lang) => (lang === "es" ? "es-AR" : "en-US");
export const money = (cents, lang) =>
  new Intl.NumberFormat(locale(lang), {
    style: "currency",
    currency: "USD",
  }).format(cents / 100);
export const number = (value, lang) =>
  new Intl.NumberFormat(locale(lang)).format(value);
// millionths → "26.9 %"; null → "—"
export const percent = (millionths, lang, digits = 2) =>
  millionths === null
    ? "—"
    : new Intl.NumberFormat(locale(lang), {
        style: "percent",
        maximumFractionDigits: digits,
      }).format(millionths / 1000000);
export const fill = (template, values) =>
  template.replace(/\{(\w+)\}/g, (_, key) => values[key] ?? "");

const each = (items, render) => items.map(render).join("");
const metric = (label, value, strong = false, attr = "") =>
  `<div class="nu-metric${strong ? " nu-metric-strong" : ""}"><span>${label}</span><strong${attr ? " " + attr : ""}>${value}</strong></div>`;
const line = (label, detail, amount, attr = "") =>
  `<div class="nu-line"${attr}><span>${label}${detail ? `<small>${detail}</small>` : ""}</span><strong>${amount}</strong></div>`;
const total = (label, amount, key = "total") =>
  `<div class="nu-line nu-line-total"><span>${label}</span><strong data-total="${key}">${amount}</strong></div>`;
const note = (text, attr = "") => `<p class="nu-note"${attr}>${text}</p>`;
// Status icons: never colour alone.
const marks = {
  ok: "M20 6L9 17l-5-5",
  warn: "M12 8v5M12 16.5v.01M10.3 3.9L2.4 18a2 2 0 0 0 1.7 3h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z",
  info: "M12 11v6M12 7.5v.01M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z",
};
export const mark = (name) =>
  `<svg width="18" height="18" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${marks[name]}"/></svg>`;

function configuration(input, c, s, lang) {
  const r = calculate("configuration", input);
  const $ = (v) => money(v, lang);
  const price = (key) => money(catalog[key] * 100, lang);
  const details = {
    licenses: fill(c.detailLicenses, {
      n: number(input.licenses, lang),
      edition: c.editions[input.edition],
      price: price(input.edition),
    }),
    support: fill(c.detailSupport, { rate: catalog.supportRate }),
    analytics: fill(c.detailAnalytics, {
      n: number(input.licenses, lang),
      price: price("analytics"),
    }),
    storage: fill(c.detailStorage, {
      n: number(input.storage, lang),
      price: price("storage"),
    }),
    implementation: c.detailImplementation,
  };
  const state = r.status;
  const status = `<div class="cq-status cq-status-${state}" data-status="${state}">
    ${mark(state === "valid" ? "ok" : state === "blocked" ? "warn" : "info")}
    <div><strong>${c.status[state]}</strong><p>${fill(c.statusText[state], { n: number(catalog.premiumFrom, lang) })}</p>
    ${state === "blocked" ? `<button type="button" class="cq-fix" data-switch-edition>${c.switch}</button>` : ""}</div></div>`;
  const recurring = r.lines.filter((l) => l.recurring);
  const once = r.lines.filter((l) => !l.recurring);
  return {
    html: `${status}
    <div class="nu-metrics cq-metrics-3">
      ${metric(c.recurring, $(r.recurring), false, 'data-value="recurring"')}
      ${metric(c.oneTime, $(r.oneTime), false, 'data-value="oneTime"')}
      ${metric(c.firstYear, $(r.firstYear), true, 'data-value="firstYear"')}
    </div>
    <div class="nu-invoice"><h4>${c.selected}</h4>
      ${each(recurring, (l) => line(c.products[l.key], details[l.key], $(l.amount), ` data-line="${l.key}"${l.key === "analytics" && r.conflict ? " data-conflict" : ""}`))}
      ${total(c.recurring, $(r.recurring), "recurring")}
      ${each(once, (l) => line(c.products[l.key], details[l.key], $(l.amount), ` data-line="${l.key}"`))}
      ${total(c.firstYear, $(r.firstYear), "firstYear")}
    </div>`,
    summary: `${c.status[state]}. ${c.firstYear}: ${$(r.firstYear)}.`,
  };
}

function waterfall(input, c, s, lang) {
  const r = calculate("waterfall", input);
  const $ = (v) => money(v, lang);
  const top = Math.max(...STAGES.map((k) => r.precise[k]), 1);
  const height = (v) => Math.max(0, (v / top) * 100).toFixed(2);
  const bars = each(STAGES, (key, i) => {
    const value = r.precise[key];
    const previous = i ? r.precise[STAGES[i - 1]] : value;
    const drop = Math.max(0, previous - value);
    const rise = Math.max(0, value - previous);
    return `<li class="cq-bar${key === "net" ? " is-net" : ""}">
      <div class="cq-col"><i class="cq-drop" style="height:${height(drop)}%;bottom:${height(value)}%"></i>${rise ? `<i class="cq-rise" style="height:${height(rise)}%;bottom:${height(previous)}%"></i>` : ""}<i class="cq-fill" style="height:${height(value)}%"></i></div>
      <b>${$(r.prices[key])}</b><span>${c.stages[key][0]}</span></li>`;
  });
  const rows = each(STAGES, (key, i) => {
    const change = i ? r.precise[key] - r.precise[STAGES[i - 1]] : 0;
    const sign = change < 0 ? "−" : "+";
    return `<li data-stage="${key}"><details><summary><span class="cq-step">${i + 1}</span><span>${c.stages[key][0]}</span>
      <strong>${$(r.prices[key])}</strong><small>${i && Math.abs(change) >= 0.005 ? sign + $(Math.round(Math.abs(change))) : ""}</small></summary>
      <p>${c.stages[key][1]}</p></details></li>`;
  });
  return {
    html: `<div class="nu-metrics cq-metrics-3">
      ${metric(c.netPrice, $(r.prices.net), false, 'data-value="net"')}
      ${metric(c.netTotal, $(r.netTotal), true, 'data-value="netTotal"')}
      ${metric(c.effective, percent(r.effective, lang), false, 'data-value="effective"')}
    </div>
    <figure class="cq-waterfall"><figcaption>${fill(c.chart, { n: number(input.quantity, lang) })}</figcaption>
      <ol class="cq-bars" aria-hidden="true">${bars}</ol>
      <div class="nu-legend" aria-hidden="true"><span><i class="cq-key-price"></i>${c.keyPrice}</span><span><i class="cq-key-drop"></i>${c.keyDrop}</span>${r.contracted && r.precise.special > r.precise.list ? `<span><i class="cq-key-rise"></i>${c.keyRise}</span>` : ""}</div>
    </figure>
    <ol class="cq-stages" aria-label="${c.stagesLabel}">${rows}</ol>
    ${note(r.effective === null ? c.zero : fill(c.result, { total: $(r.netTotal), list: $(r.listTotal), effective: percent(r.effective, lang, 4) }))}`,
    summary: `${c.netTotal}: ${$(r.netTotal)}. ${c.effective}: ${percent(r.effective, lang)}.`,
  };
}

function approval(input, c, s, lang) {
  const r = calculate("approval", input);
  const $ = (v) => money(v, lang);
  const pct = (v) => percent(v * 10000, lang);
  // Two-decimal inputs can produce a four-decimal combined discount.
  const effective = percent(r.effective, lang, 4);
  const steps = each(approvalRules.levels, ([level, limit], i) => {
    const state = i === r.step ? "is-current" : i < r.step ? "is-passed" : "";
    return `<li class="${state}" data-level="${level}"${i === r.step ? ' aria-current="step"' : ""}>
      <span class="cq-node">${i === r.step ? mark("ok") : ""}</span>
      <strong>${c.levels[level]}</strong><small>${c.ranges[i]}</small></li>`;
  });
  return {
    html: `<div class="nu-metrics cq-metrics-3">
      ${metric(c.effective, effective, false, 'data-value="effective"')}
      ${metric(c.total, $(r.total), false, 'data-value="total"')}
      ${metric(c.required, c.levels[r.level], true, `data-value="level" data-level="${r.level}"`)}
    </div>
    <ol class="cq-path" aria-label="${c.pathLabel}">${steps}</ol>
    <div class="nu-invoice"><h4>${c.preview}</h4>
      ${line(c.gross, fill(c.detailGross, { n: number(input.licenses, lang), price: money(approvalRules.price * 100, lang) }), $(r.gross))}
      ${line(fill(c.volume, { pct: pct(r.volume) }), c.tierText, r.volumeAmount ? "−" + $(r.volumeAmount) : $(0), " data-deduction")}
      ${line(fill(c.additionalLine, { pct: pct(input.additional) }), c.afterVolume, r.additionalAmount ? "−" + $(r.additionalAmount) : $(0), " data-deduction")}
      ${line(c.net, "", $(r.net))}
      ${input.support === "premium" ? line(c.supportFee, c.detailSupport, $(r.support)) : ""}
      ${total(c.total, $(r.total))}
    </div>
    ${note(fill(c.why, { effective, level: c.levels[r.level] }))}`,
    summary: `${c.effective}: ${effective}. ${c.required}: ${c.levels[r.level]}.`,
  };
}

function amendment(input, c, s, lang) {
  const r = calculate("amendment", input);
  const $ = (v) => money(v, lang);
  const at = (month) => ((month / r.months) * 100).toFixed(2);
  const month = (n) => fill(c.month, { n });
  const atRenewal = r.remaining === 0;
  const marks = [
    ["start", 0, month(1)],
    ...(atRenewal ? [] : [["change", r.amendmentMonth, month(r.amendmentMonth + 1)]]),
    ["end", r.months, month(r.months)],
  ];
  return {
    html: `<div class="nu-metrics">
      ${metric(c.original, $(r.original), false, 'data-value="original"')}
      ${metric(c.amendmentLine, $(r.amendment), false, 'data-value="amendment"')}
      ${metric(c.updated, $(r.updated), true, 'data-value="updated"')}
      ${metric(c.renewal, $(r.renewal), false, 'data-value="renewal"')}
    </div>
    <figure class="cq-timeline"><figcaption>${atRenewal ? c.atRenewal : fill(c.timeline, { months: number(r.months, lang), remaining: number(r.remaining, lang) })}</figcaption>
      <div class="cq-track" aria-hidden="true">
        <i class="cq-span-original" style="width:100%"></i>
        ${atRenewal ? "" : `<i class="cq-span-added" style="left:${at(r.amendmentMonth)}%;width:${(100 - at(r.amendmentMonth)).toFixed(2)}%"></i>`}
        ${each(marks, ([key, m]) => `<b class="cq-mark cq-mark-${key}" style="left:${at(m)}%"></b>`)}
        <b class="cq-mark cq-mark-renewal"></b>
      </div>
      <ol class="cq-events${atRenewal ? " cq-at-renewal" : ""}">
        ${each(marks, ([key, , label]) => `<li data-event="${key}"><small>${label}</small><strong>${c.events[key]}</strong></li>`)}
        <li data-event="renewal"><small>${c.next}</small><strong>${c.events.renewal}</strong></li>
      </ol>
      <div class="nu-legend" aria-hidden="true"><span><i class="cq-key-original"></i>${fill(c.keyOriginal, { n: number(input.quantity, lang) })}</span>${atRenewal ? "" : `<span><i class="cq-key-added"></i>${fill(c.keyAdded, { n: number(input.added, lang) })}</span>`}</div>
    </figure>
    <div class="nu-invoice"><h4>${c.preview}</h4>
      ${line(c.original, fill(c.detailOriginal, { n: number(input.quantity, lang), price: $(Math.round(input.price * 100)), months: number(r.months, lang) }), $(r.original))}
      ${line(c.amendmentLine, fill(c.detailAmendment, { n: number(input.added, lang), price: $(Math.round(input.price * 100)), months: number(r.remaining, lang) }), $(r.amendment))}
      ${total(c.updated, $(r.updated))}
      ${line(c.renewal, fill(c.detailRenewal, { n: number(r.total, lang), price: $(Math.round(input.price * 100)) }), $(r.renewal))}
    </div>`,
    summary: `${c.updated}: ${$(r.updated)}. ${c.renewal}: ${$(r.renewal)}.`,
  };
}

const views = { configuration, waterfall, approval, amendment };
export function results(scenario, input, copy, lang) {
  return views[scenario](input, copy[scenario], copy, lang);
}
