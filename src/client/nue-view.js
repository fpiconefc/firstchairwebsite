// Result markup for the Nue simulator. Used by the static build for the initial
// HTML and by the browser after every change, so both always match.
// Pure string functions: no DOM access. Calculations live in nue-math.js.
import { calculate, rolloverImpact, FREQUENCIES } from "./nue-math.js";

const locale = (lang) => (lang === "es" ? "es-AR" : "en-US");

export function money(cents, lang) {
  return new Intl.NumberFormat(locale(lang), {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
  }).format(cents / 100);
}

export function number(value, lang) {
  return new Intl.NumberFormat(locale(lang), {
    maximumFractionDigits: 4,
  }).format(value);
}

export const fill = (text, values) =>
  text.replace(/\{(\w+)\}/g, (_, key) => values[key] ?? "");

const each = (items, render) => items.map(render).join("");
const pct = (part, whole) =>
  whole > 0 ? Math.min(100, Math.round((part / whole) * 10000) / 100) : 0;

const metric = (label, value, strong = false, attr = "") =>
  `<div class="nu-metric${strong ? " nu-metric-strong" : ""}"><span>${label}</span><strong${attr ? " " + attr : ""}>${value}</strong></div>`;

function invoice(title, lines, totalLabel, total) {
  return `<div class="nu-invoice"><h4>${title}</h4>
    ${each(
      lines,
      ([label, detail, amount, deduction]) =>
        `<div class="nu-line"${deduction ? " data-deduction" : ""}><span>${label}${detail ? `<small>${detail}</small>` : ""}</span><strong>${amount}</strong></div>`,
    )}
    <div class="nu-line nu-line-total"><span>${totalLabel}</span><strong data-total>${total}</strong></div>
  </div>`;
}

const note = (text) => `<p class="nu-note">${text}</p>`;

function subscription(input, c, s, lang) {
  const r = calculate("subscription", input);
  const $ = (v) => money(v, lang);
  const period = FREQUENCIES[input.frequency];
  const shown = Math.min(r.invoices, 6);
  const schedule = each(Array.from({ length: shown }), (_, i) => {
    const months = Math.min(period, input.months - i * period);
    return `<li><span>${fill(c.invoice, { n: i + 1 })}</span><b>${$(r.monthly * months)}</b></li>`;
  });
  const lines = [
    [
      s.tabs[0],
      `${number(input.users, lang)} × ${rate(input.price, lang)} × ${r.firstMonths}`,
      $(r.monthlyBase * r.firstMonths),
    ],
  ];
  if (r.discountMonthly)
    lines.push([
      `${c.discount.replace(/\s*\(%\)/, "")} · ${number(input.discount, lang)}%`,
      "",
      "−" + $(r.discountMonthly * r.firstMonths),
      true,
    ]);
  return {
    html: `<div class="nu-metrics">
      ${metric(c.monthly, $(r.monthly))}${metric(c.annualized, $(r.annualized))}
      ${metric(c.contract, $(r.contract), true)}${metric(c.discountAmount, $(r.discount))}
    </div>
    ${invoice(s.preview + " · " + c.first, lines, c.first, $(r.firstInvoice))}
    <div class="nu-visual"><h4>${c.schedule}</h4><ol class="nu-schedule">${schedule}${
      r.invoices > shown
        ? `<li class="nu-more">${fill(c.more, { n: r.invoices - shown })}</li>`
        : ""
    }</ol></div>
    ${note(fill(c.note, { months: r.firstMonths, invoices: r.invoices }))}`,
    summary: `${c.first}: ${$(r.firstInvoice)}. ${c.contract}: ${$(r.contract)}.`,
    total: r.firstInvoice,
  };
}

function usage(input, c, s, lang) {
  const r = calculate("usage", input);
  const $ = (v) => money(v, lang);
  const n = (v) => number(v, lang);
  const scale = Math.max(input.actual, input.included, 1);
  return {
    html: `<div class="nu-metrics">
      ${metric(c.includedOut, n(r.included))}${metric(c.consumed, n(r.actual))}${metric(c.billable, n(r.billable), true)}
    </div>
    <div class="nu-visual"><div class="nu-meter" aria-hidden="true">
      <i class="nu-in" style="width:${pct(Math.min(input.actual, input.included), scale)}%"></i>
      <i class="nu-out" style="width:${pct(r.billable, scale)}%"></i>
      <b style="left:${pct(input.included, scale)}%"></b>
    </div>
    <ul class="nu-legend"><li class="nu-key-in">${c.meterIncluded} · ${n(Math.min(input.actual, input.included))}</li><li class="nu-key-out">${c.meterOver} · ${n(r.billable)}</li></ul></div>
    ${invoice(
      s.preview,
      [
        [c.base.replace(/\s*\(.*\)/, ""), "", $(r.base)],
        [
          c.charges,
          `${n(r.billable)} × ${rate(input.rate, lang)}`,
          $(r.charges),
        ],
      ],
      c.total,
      $(r.total),
    )}
    ${note(r.withinAllowance ? fill(c.within, { remaining: n(r.remaining) }) : fill(c.over, { billable: n(r.billable) }))}`,
    summary: `${c.total}: ${$(r.total)}.`,
    total: r.total,
  };
}

const rate = (value, lang) =>
  new Intl.NumberFormat(locale(lang), {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 4,
  }).format(value);

function credits(input, c, s, lang) {
  const r = calculate("credits", input);
  const impact = rolloverImpact(input);
  const $ = (v) => money(v, lang);
  const n = (v) => number(v, lang);
  const scale = Math.max(
    1,
    ...r.months.map((m) => Math.max(m.available, m.consumed)),
  );
  const rows = c.rows;
  const chart = each(r.months, (m) => {
    const label = fill(c.chartSummary, {
      n: m.month,
      available: n(m.available),
      consumed: n(m.consumed),
      overage: n(m.overage),
      expired: n(m.expired),
    });
    return `<li><div class="nu-col" role="img" aria-label="${label}">
        <span class="nu-avail" style="height:${pct(m.available, scale)}%"></span>
        ${m.carried ? `<span class="nu-carry" style="height:${pct(m.carried, scale)}%"></span>` : ""}
        <span class="nu-used" style="height:${pct(m.used, scale)}%"></span>
        ${m.overage ? `<span class="nu-over" style="bottom:${pct(m.used, scale)}%;height:${pct(m.overage, scale)}%"></span>` : ""}
      </div>
      <strong>${fill(c.monthLabel, { n: m.month })}</strong>
      <small>${n(m.consumed)} · ${m.overage ? "+" + n(m.overage) : m.expired ? "−" + n(m.expired) : m.rolledOver ? "→ " + n(m.rolledOver) : "✓"}</small></li>`;
  });
  const order = [
    "opening",
    "purchased",
    "available",
    "consumed",
    "remaining",
    "expired",
    "rolledOver",
    "overage",
  ];
  const cards = each(
    r.months,
    (m) => `<article class="nu-month${m.overage ? " has-over" : ""}">
      <h4>${fill(c.monthLabel, { n: m.month })}</h4>
      <dl>${each(order, (key) => `<div><dt>${rows[key]}</dt><dd>${n(m[key])}</dd></div>`)}
        <div class="nu-money"><dt>${rows.prepaid}</dt><dd>${$(m.prepaid)}</dd></div>
        <div class="nu-money"><dt>${rows.overageCharges}</dt><dd>${$(m.overageCharges)}</dd></div>
        <div class="nu-money nu-month-total"><dt>${rows.total}</dt><dd>${$(m.total)}</dd></div>
      </dl></article>`,
  );
  const state = input.rollover ? "on" : "off";
  return {
    html: `<div class="nu-metrics">
      ${metric(rows.prepaid, $(r.prepaid))}${metric(rows.overageCharges, $(r.overageCharges))}${metric(c.three, $(r.total), true, "data-grand")}
    </div>
    <div class="nu-compare" data-state="${state}"><h4>${c.compare}</h4>
      <div class="${state === "off" ? "is-current" : ""}"><span>${c.compareOff}</span><strong data-off>${$(impact.off)}</strong></div>
      <div class="${state === "on" ? "is-current" : ""}"><span>${c.compareOn}</span><strong data-on>${$(impact.on)}</strong></div>
      <div><span>${c.difference}</span><strong data-difference>${$(impact.difference)}</strong></div>
      <p>${c.differenceNote}</p>
    </div>
    <div class="nu-visual"><h4>${c.chart}</h4><ol class="nu-chart">${chart}</ol>
      <ul class="nu-legend"><li class="nu-key-used">${c.legendUsed}</li><li class="nu-key-over">${c.legendOverage}</li><li class="nu-key-carry">${c.legendCarried}</li><li class="nu-key-avail">${c.legendExpired}</li></ul></div>
    <div class="nu-months">${cards}</div>
    ${note(c.timing)}`,
    summary: `${c.three}: ${$(r.total)}. ${c.compareOff}: ${$(impact.off)}. ${c.compareOn}: ${$(impact.on)}.`,
    total: r.total,
  };
}

function hybrid(input, c, s, lang) {
  const r = calculate("hybrid", input);
  const $ = (v) => money(v, lang);
  const n = (v) => number(v, lang);
  const parts = [
    ["nu-seg-a", c.platformOut, r.platform],
    ["nu-seg-b", c.usersOut, r.users],
    ["nu-seg-c", c.usage, r.usage],
  ];
  return {
    html: `<div class="nu-visual"><div class="nu-stack" aria-hidden="true">${each(
      parts,
      ([cls, , value]) =>
        value
          ? `<i class="${cls}" style="width:${pct(value, r.total)}%"></i>`
          : "",
    )}</div>
      <ul class="nu-legend">${each(parts, ([cls, label, value]) => `<li class="${cls}">${label} · ${pct(value, r.total)}%</li>`)}</ul></div>
    ${invoice(
      s.preview,
      [
        [c.platformOut, "", $(r.platform)],
        [
          c.usersOut,
          `${n(input.users)} × ${rate(input.price, lang)}`,
          $(r.users),
        ],
        [c.usage, `${n(r.billable)} × ${rate(input.rate, lang)}`, $(r.usage)],
      ],
      c.total,
      $(r.total),
    )}
    ${note(r.billable ? fill(c.note, { billable: n(r.billable) }) : c.within)}`,
    summary: `${c.total}: ${$(r.total)}.`,
    total: r.total,
  };
}

function commit(input, c, s, lang) {
  const r = calculate("commit", input);
  const $ = (v) => money(v, lang);
  const scale = Math.max(r.committed, r.rated, 1);
  const status =
    r.rated < r.committed ? "below" : r.rated === r.committed ? "equal" : "above";
  return {
    html: `<div class="nu-metrics">
      ${metric(c.committed, $(r.committed))}${metric(c.rated, $(r.rated))}
      ${metric(c.unused, $(r.unused))}${metric(c.excess, $(r.excess))}
    </div>
    <div class="nu-visual"><div class="nu-meter nu-commit" aria-hidden="true">
      <i class="nu-in" style="width:${pct(Math.min(r.rated, r.committed), scale)}%"></i>
      <i class="nu-gap" style="width:${pct(r.unused, scale)}%"></i>
      <i class="nu-out" style="width:${pct(r.excess, scale)}%"></i>
      <b style="left:${pct(r.committed, scale)}%"><em>${c.marker}</em></b>
    </div>
    <ul class="nu-legend"><li class="nu-key-in">${c.rated}</li><li class="nu-key-gap">${c.adjustment}</li><li class="nu-key-out">${c.excess}</li></ul></div>
    ${invoice(
      s.preview,
      [
        [c.rated, `${number(input.actual, lang)} × ${rate(input.rate, lang)}`, $(r.rated)],
        [c.adjustment, "", $(r.adjustment)],
      ],
      c.total,
      $(r.total),
    )}
    ${note(fill(c[status], { adjustment: $(r.adjustment) }))}`,
    summary: `${c.total}: ${$(r.total)}.`,
    total: r.total,
    status,
  };
}

const views = { subscription, usage, credits, hybrid, commit };

// copy: the `simulator` block of nue-{lang}.json
export function results(model, input, copy, lang) {
  return views[model](input, copy[model], copy, lang);
}
