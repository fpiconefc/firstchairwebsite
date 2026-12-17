// Pure calculations for the Nue.io pricing and billing simulator.
// No DOM access: every function takes plain numbers and returns plain numbers.
//
// Money rules
// - Amounts are calculated in integer cents to avoid floating-point drift.
// - Prices and rates accept up to four decimals (for example $0.0025 per call).
//   They are converted to ten-thousandths of a dollar before multiplying.
// - Each charge line is rounded once, half away from zero, to the nearest cent.
//   Totals add already-rounded lines, so a total always equals the sum of its lines.
// - Every result is clamped at zero: the examples never produce negative amounts.

export const MODELS = ["subscription", "usage", "credits", "hybrid", "commit"];
export const FREQUENCIES = { monthly: 1, quarterly: 3, annually: 12 };

// Initial values and accepted ranges. Labels and units live in the content files.
export const fields = {
  subscription: {
    users: { value: 50, min: 1, max: 100000, integer: true },
    price: { value: 40, min: 0, max: 100000, decimals: 2 },
    months: { value: 12, min: 1, max: 60, integer: true },
    frequency: { value: "quarterly", options: Object.keys(FREQUENCIES) },
    discount: { value: 10, min: 0, max: 100, decimals: 2 },
  },
  usage: {
    included: { value: 100000, min: 0, max: 1000000000, integer: true },
    actual: { value: 145000, min: 0, max: 1000000000, integer: true },
    rate: { value: 0.01, min: 0, max: 10000, decimals: 4 },
    base: { value: 500, min: 0, max: 10000000, decimals: 2 },
  },
  credits: {
    credits: { value: 10000, min: 0, max: 100000000, integer: true },
    price: { value: 0.12, min: 0, max: 10000, decimals: 4 },
    rate: { value: 0.2, min: 0, max: 10000, decimals: 4 },
    month1: { value: 8000, min: 0, max: 100000000, integer: true },
    month2: { value: 13000, min: 0, max: 100000000, integer: true },
    month3: { value: 11000, min: 0, max: 100000000, integer: true },
    rollover: { value: false, boolean: true },
  },
  hybrid: {
    platform: { value: 2000, min: 0, max: 10000000, decimals: 2 },
    users: { value: 25, min: 0, max: 100000, integer: true },
    price: { value: 30, min: 0, max: 100000, decimals: 2 },
    included: { value: 500000, min: 0, max: 1000000000, integer: true },
    actual: { value: 620000, min: 0, max: 1000000000, integer: true },
    rate: { value: 0.002, min: 0, max: 10000, decimals: 4 },
  },
  commit: {
    commitment: { value: 1000, min: 0, max: 100000000, decimals: 2 },
    actual: { value: 7000, min: 0, max: 1000000000, integer: true },
    rate: { value: 0.1, min: 0, max: 10000, decimals: 4 },
  },
};

export function defaults(model) {
  return Object.fromEntries(
    Object.entries(fields[model]).map(([key, rule]) => [key, rule.value]),
  );
}

export function initialState() {
  return Object.fromEntries(MODELS.map((model) => [model, defaults(model)]));
}

// Validates one raw field value. Returns { value } or { error }.
// Error codes are translated by the page: required, number, min, max, integer, decimals, option.
export function parseField(model, key, raw) {
  const rule = fields[model]?.[key];
  if (!rule) return { error: "unknown" };
  if (rule.boolean) return { value: raw === true || raw === "true" };
  if (rule.options)
    return rule.options.includes(raw) ? { value: raw } : { error: "option" };
  const text = String(raw ?? "").trim();
  if (text === "") return { error: "required" };
  if (!/^\d+(\.\d+)?$/.test(text)) return { error: "number" };
  const value = Number(text);
  if (!Number.isFinite(value)) return { error: "number" };
  if (value < rule.min) return { error: "min" };
  if (value > rule.max) return { error: "max" };
  if (rule.integer && !Number.isInteger(value)) return { error: "integer" };
  const places = text.split(".")[1]?.length ?? 0;
  if (!rule.integer && places > rule.decimals) return { error: "decimals" };
  return { value };
}

// Half away from zero; inputs are never negative, so this is half up.
const round = (n) => Math.round(n + Number.EPSILON * Math.sign(n));
// Dollars with up to 4 decimals → integer ten-thousandths of a dollar.
const tenThousandths = (dollars) => round(dollars * 10000);
// Units × rate (in dollars) → cents, rounded once.
export const charge = (units, rate) =>
  round((units * tenThousandths(rate)) / 100);
const positive = (n) => Math.max(0, n);

export function subscription({ users, price, months, frequency, discount }) {
  const base = charge(users, price);
  const net = round((base * (10000 - round(discount * 100))) / 10000);
  const period = Math.min(FREQUENCIES[frequency], months);
  return {
    monthlyBase: base,
    discountMonthly: base - net,
    monthly: net,
    annualized: net * 12,
    contract: net * months,
    discount: (base - net) * months,
    firstMonths: period,
    firstInvoice: net * period,
    invoices: Math.ceil(months / FREQUENCIES[frequency]),
  };
}

export function usage({ included, actual, rate, base }) {
  const billable = positive(actual - included);
  const charges = charge(billable, rate);
  const fee = charge(1, base);
  return {
    included,
    actual,
    billable,
    withinAllowance: billable === 0,
    remaining: positive(included - actual),
    base: fee,
    charges,
    total: fee + charges,
  };
}

// Prepaid credits over three months.
// - New credits are bought on the first day of every month.
// - Without rollover, credits that are not used expire at month end.
// - With rollover, unused new credits stay available for one more month only,
//   then expire. Carried credits are consumed first because they expire sooner.
// - Consumption above the available balance becomes overage, billed in arrears.
export function credits({
  credits: bought,
  price,
  rate,
  month1,
  month2,
  month3,
  rollover,
}) {
  const prepaid = charge(bought, price);
  let carried = 0;
  const months = [month1, month2, month3].map((consumed, i) => {
    const opening = carried;
    const available = opening + bought;
    const fromCarried = Math.min(opening, consumed);
    const fromNew = Math.min(bought, consumed - fromCarried);
    const overage = consumed - fromCarried - fromNew;
    const unusedNew = bought - fromNew;
    const unusedCarried = opening - fromCarried;
    carried = rollover ? unusedNew : 0;
    const overageCharges = charge(overage, rate);
    return {
      month: i + 1,
      opening,
      purchased: bought,
      carried: opening,
      available,
      consumed,
      used: fromCarried + fromNew,
      remaining: available - fromCarried - fromNew,
      expired: unusedCarried + (rollover ? 0 : unusedNew),
      rolledOver: carried,
      overage,
      prepaid,
      overageCharges,
      total: prepaid + overageCharges,
    };
  });
  const sum = (key) => months.reduce((total, m) => total + m[key], 0);
  return {
    months,
    prepaid: sum("prepaid"),
    overageCharges: sum("overageCharges"),
    total: sum("total"),
    expired: sum("expired"),
    overage: sum("overage"),
  };
}

// Compares the same consumption with rollover off and on.
export function rolloverImpact(input) {
  const off = credits({ ...input, rollover: false });
  const on = credits({ ...input, rollover: true });
  return { off: off.total, on: on.total, difference: off.total - on.total };
}

export function hybrid({ platform, users, price, included, actual, rate }) {
  const fee = charge(1, platform);
  const seats = charge(users, price);
  const billable = positive(actual - included);
  const charges = charge(billable, rate);
  return {
    platform: fee,
    users: seats,
    billable,
    usage: charges,
    total: fee + seats + charges,
  };
}

// Monthly minimum commitment, no rollover, settled at the end of the period.
export function commit({ commitment, actual, rate }) {
  const committed = charge(1, commitment);
  const rated = charge(actual, rate);
  return {
    committed,
    rated,
    unused: positive(committed - rated),
    excess: positive(rated - committed),
    adjustment: positive(committed - rated),
    total: Math.max(committed, rated),
  };
}

export const calculators = { subscription, usage, credits, hybrid, commit };

export function calculate(model, input) {
  return calculators[model](input);
}
