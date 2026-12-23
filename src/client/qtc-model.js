// [monthly volume, minutes each] for quotes and invoices, hourly USD, automation %.
// Keep each input bounded and allow comma or dot decimals without grouping.
export const limits = [
  [500, 1000000, 0],
  [30, 1440, 2],
  [400, 1000000, 0],
  [15, 1440, 2],
  [50, 100000, 2],
  [60, 100, 0],
];
export function readValue(raw, i) {
  const [, max, precision] = limits[i],
    text = String(raw).trim();
  if (!(precision ? /^\d+(?:[.,]\d{1,2})?$/ : /^\d+$/).test(text)) return null;
  const n = Number(text.replace(",", "."));
  return n <= max ? n : null;
}
export function estimate(inputs) {
  if (inputs.length !== limits.length) return null;
  const values = inputs.map(readValue);
  if (values.includes(null)) return null;
  const [quotes, quoteTime, invoices, invoiceTime, rate, percent] = values;
  // Calculate from the original workload, never a rounded intermediate display.
  const monthly = (quotes * quoteTime + invoices * invoiceTime) / 60;
  const annual = monthly * 12,
    freed = (annual * percent) / 100;
  return {
    metrics: [monthly, annual, annual * rate, freed],
    value: freed * rate,
    left: annual - freed,
    percent,
  };
}
export const defaults = limits.map(([value]) => value);
export function prioritize(answers) {
  if (
    answers.length !== 8 ||
    Array.from(answers).some((n) => ![0, 1, 2].includes(n))
  )
    return null;
  return answers
    .map((level, i) => ({ level, i }))
    .filter((a) => a.level < 2)
    .sort((a, b) => a.level - b.level || a.i - b.i)
    .slice(0, 3)
    .map((a) => a.i);
}
export const deal = { list: 100 * 240, net: 100 * 240 * 0.9 };
export function format(n, lang, currency = false) {
  return new Intl.NumberFormat(lang === "es" ? "es-AR" : "en-US", {
    ...(currency
      ? { style: "currency", currency: "USD", currencyDisplay: "narrowSymbol" }
      : {}),
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(n);
}
export function estimateView(output, lang) {
  if (!output) return null;
  return {
    ...output,
    metrics: output.metrics.map((v, i) => format(v, lang, i === 2)),
    value: format(output.value, lang, true),
    left: format(output.left, lang),
  };
}
