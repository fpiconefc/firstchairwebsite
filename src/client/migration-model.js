// Inputs are whole dollars, percentages, months or seats. All money outputs
// are integer cents. Round each charge once before the next adjustment.
export const fields = {
  seats: [1, 100000, 250],
  price: [1, 100000, 480],
  discount: [0, 100, 15],
  uplift: [0, 100, 5],
  added: [1, 100000, 20],
  months: [1, 12, 6],
};
export const scenarios = [
  ["seats", "price", "discount", "uplift"],
  ["seats", "price", "added", "months"],
  ["seats", "price", "uplift"],
];
export function compare(scenario, values, rule) {
  if (!scenarios[scenario] || ![0, 1, 2].includes(rule)) return null;
  for (const name of scenarios[scenario]) {
    const [min, max] = fields[name],
      n = values[name];
    if (!Number.isInteger(n) || n < min || n > max) return null;
  }
  const { seats, price, discount, uplift, added, months } = values;
  const list = seats * price * 100;
  const increase = (x) => Math.round((x * (100 + uplift)) / 100);
  function calculate(r) {
    if (scenario === 0) {
      const net = r === 1 ? list : Math.round((list * (100 - discount)) / 100);
      return [list, net, r === 2 ? net : increase(net)];
    }
    if (scenario === 1) {
      const qty = r === 2 ? seats + added : added,
        duration = r === 1 ? 12 : months;
      return [qty, duration, Math.round((qty * price * 100 * duration) / 12)];
    }
    const second = r === 1 ? list : increase(list);
    return [list, second, r === 0 ? increase(second) : second];
  }
  const expected = calculate(0),
    actual = calculate(rule);
  const total = (a) => (scenario === 2 ? a.reduce((x, y) => x + y, 0) : a[2]);
  return {
    expected,
    actual,
    base: total(expected),
    target: total(actual),
    delta: total(actual) - total(expected),
  };
}

// Ordinal guide, not a platform recommendation. Do not conflate operational
// friction or growth plans with the size of the existing implementation.
export function assess(answers) {
  const limits = [2, 3, 2, 3, 2, 4, 2];
  if (
    answers.length !== 7 ||
    limits.some(
      (max, i) =>
        !Number.isInteger(answers[i]) || answers[i] < 0 || answers[i] > max,
    )
  )
    return null;
  const [catalog, pricing, code, billing, contracts, problem, goal] = answers;
  const factors = [
    catalog,
    Math.min(pricing, 2),
    code,
    [1, 1, 1, 2][billing],
    contracts,
  ];
  const sum = factors.reduce((a, b) => a + b, 0);
  return {
    need: Math.max([0, 1, 1, 2, 2][problem], goal),
    complex: sum >= 7 ? 2 : sum >= 4 ? 1 : 0,
    risks: factors.flatMap((v, i) => (v === 2 ? [i] : [])),
  };
}

export function usd(cents, lang) {
  return new Intl.NumberFormat(lang === "es" ? "es-AR" : "en-US", {
    style: "currency",
    currency: "USD",
    currencyDisplay: "narrowSymbol",
  }).format(cents / 100);
}
