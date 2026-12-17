// Illustrative Salesforce CPQ calculations, in USD before taxes.
// Pure functions shared by the static build, the browser and the tests.
//
// Rounding policy
// - Inputs: money has up to 2 decimals and percentages up to 2 decimals.
// - Unit prices keep full precision between waterfall stages. They are exact
//   fractions (BigInt numerator / power-of-ten denominator), never rounded
//   because a stage is displayed with two decimals.
// - An amount is rounded half up to the cent once, when a line or a total is
//   produced (for example Net Total = exact Net Price × Quantity).
// - Totals add the rounded lines, so every displayed column adds up.
// - Discount thresholds are compared with exact fractions, so 10%, 20% and 30%
//   fall on the documented side of each limit.

export const SCENARIOS = ["configuration", "waterfall", "approval", "amendment"];

// Field rules: default value, limits, integer or decimal places, options.
export const fields = {
  configuration: {
    edition: { value: "enterprise", options: ["standard", "enterprise"] },
    licenses: { value: 100, min: 1, max: 5000, integer: true },
    support: { value: "premium", options: ["standard", "premium"] },
    analytics: { value: true, boolean: true },
    implementation: { value: true, boolean: true },
    storage: { value: 2, min: 0, max: 100, integer: true },
  },
  waterfall: {
    quantity: { value: 100, min: 1, max: 100000, integer: true },
    list: { value: 100, min: 0, max: 1000000, decimals: 2 },
    contracted: { value: 95, min: 0, max: 1000000, decimals: 2, optional: true },
    volume: { value: 10, min: 0, max: 100, decimals: 2 },
    additional: { value: 5, min: 0, max: 100, decimals: 2 },
    partner: { value: 10, min: 0, max: 100, decimals: 2 },
    distributor: { value: 0, min: 0, max: 100, decimals: 2 },
  },
  approval: {
    licenses: { value: 100, min: 1, max: 10000, integer: true },
    additional: { value: 10, min: 0, max: 100, decimals: 2 },
    support: { value: "premium", options: ["standard", "premium"] },
  },
  amendment: {
    quantity: { value: 100, min: 1, max: 100000, integer: true },
    price: { value: 600, min: 0, max: 1000000, decimals: 2 },
    months: { value: 12, min: 1, max: 60, integer: true },
    added: { value: 25, min: 0, max: 100000, integer: true },
    remaining: { value: 6, min: 0, max: 60, integer: true },
  },
};

export function defaults(scenario) {
  return Object.fromEntries(
    Object.entries(fields[scenario]).map(([key, rule]) => [key, rule.value]),
  );
}
export const initialState = () =>
  Object.fromEntries(SCENARIOS.map((s) => [s, defaults(s)]));

// Validates one raw value. Returns { value } or { error }. An empty optional
// field returns { value: null }. Error codes: required, number, min, max,
// integer, decimals, option, remaining.
export function parseField(scenario, key, raw, lang = "en") {
  const rule = fields[scenario]?.[key];
  if (!rule) return { error: "unknown" };
  if (rule.boolean) return { value: raw === true || raw === "true" };
  if (rule.options)
    return rule.options.includes(raw) ? { value: raw } : { error: "option" };
  const input = String(raw ?? "").trim();
  // Accept decimal keyboards in Spanish. Never strip thousands separators.
  const text = lang === "es" && rule.decimals && /^\d+,\d{1,2}$/.test(input)
    ? input.replace(",", ".")
    : input;
  if (text === "") return rule.optional ? { value: null } : { error: "required" };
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

// Checks that depend on more than one field.
export function crossCheck(scenario, input) {
  if (scenario === "amendment" && input.remaining > input.months)
    return { remaining: "remaining" };
  return {};
}

// ---- Exact arithmetic -----------------------------------------------------
const B = BigInt;
const cents = (dollars) => B(Math.round(dollars * 100));
// Percent with up to 2 decimals → basis points of a basis point (0–10000).
const bp = (percent) => B(Math.round(percent * 100));
const ONE = 10000n;
// Half-up division for non-negative values.
const divRound = (n, d) => (n * 2n + d) / (2n * d);
const num = (big) => Number(big);
// Cents (BigInt) for a fraction of cents.
const toCents = ({ n, d }) => num(divRound(n, d));
const apply = (price, percent) => ({
  n: price.n * (ONE - bp(percent)),
  d: price.d * ONE,
});

// ---- Scenario 1: product configuration -------------------------------------
export const catalog = {
  standard: 400, // per user per year
  enterprise: 600,
  analytics: 120, // per user per year, Enterprise Edition only
  supportRate: 15, // % of the net annual license value
  implementation: 2500, // one time
  storage: 100, // per unit per year
  premiumFrom: 500, // selection rule: Premium Support from this many licenses
};

export function configuration({
  edition,
  licenses,
  support,
  analytics,
  implementation,
  storage,
}) {
  const required = licenses >= catalog.premiumFrom;
  const level = required ? "premium" : support;
  const conflict = analytics && edition !== "enterprise";
  const lines = [];
  const license = num(B(licenses) * cents(catalog[edition]));
  lines.push({ key: "licenses", amount: license, recurring: true });
  if (level === "premium")
    lines.push({
      key: "support",
      amount: num(divRound(B(license) * bp(catalog.supportRate), ONE)),
      recurring: true,
    });
  if (analytics)
    lines.push({
      key: "analytics",
      amount: num(B(licenses) * cents(catalog.analytics)),
      recurring: true,
    });
  if (storage)
    lines.push({
      key: "storage",
      amount: num(B(storage) * cents(catalog.storage)),
      recurring: true,
    });
  if (implementation)
    lines.push({
      key: "implementation",
      amount: num(cents(catalog.implementation)),
      recurring: false,
    });
  const sum = (recurring) =>
    lines
      .filter((l) => l.recurring === recurring)
      .reduce((total, l) => total + l.amount, 0);
  const recurring = sum(true);
  const oneTime = sum(false);
  return {
    lines,
    recurring,
    oneTime,
    firstYear: recurring + oneTime,
    support: level,
    supportRequired: required,
    conflict,
    // A configuration with a validation error cannot be saved in CPQ.
    status: conflict ? "blocked" : required && support !== "premium" ? "adjusted" : "valid",
  };
}

// ---- Scenario 2: price waterfall ------------------------------------------
export const STAGES = [
  "original",
  "list",
  "special",
  "regular",
  "customer",
  "partner",
  "net",
];

export function waterfall({
  quantity,
  list,
  contracted,
  volume,
  additional,
  partner,
  distributor,
}) {
  const start = { n: cents(list), d: 1n };
  const special =
    contracted === null || contracted === undefined
      ? start
      : { n: cents(contracted), d: 1n };
  const regular = apply(special, volume);
  const customer = apply(regular, additional);
  const partnerPrice = apply(customer, partner);
  const net = apply(partnerPrice, distributor);
  const exact = {
    original: start,
    list: start,
    special,
    regular,
    customer,
    partner: partnerPrice,
    net,
  };
  const prices = Object.fromEntries(
    STAGES.map((stage) => [stage, toCents(exact[stage])]),
  );
  const listCents = start.n;
  // Effective discount = 1 − Net Price / List Price, in millionths (0.0001%).
  const effective =
    listCents === 0n
      ? null
      : num(divRound((listCents * net.d - net.n) * 1000000n, listCents * net.d));
  return {
    prices,
    // Exact unit price in ten-thousandths of a cent, for tests and charts.
    precise: Object.fromEntries(
      STAGES.map((stage) => [
        stage,
        num(divRound(exact[stage].n * 10000n, exact[stage].d)) / 10000,
      ]),
    ),
    netTotal: num(divRound(net.n * B(quantity), net.d)),
    listTotal: num(listCents * B(quantity)),
    effective, // e.g. 268975 → 26.8975 %, or null when the list price is 0
    contracted: special !== start,
  };
}

// ---- Scenario 3: approval rules -------------------------------------------
export const approvalRules = {
  price: 600, // per license per year
  tiers: [
    [100, 15],
    [50, 10],
    [0, 0],
  ], // [from licenses, volume discount %]
  // Upper limit (inclusive, %) of each level. Above 30% → VP of Sales and Finance.
  levels: [
    ["none", 10],
    ["manager", 20],
    ["director", 30],
    ["vp", Infinity],
  ],
};
export const volumeDiscount = (licenses) =>
  approvalRules.tiers.find(([from]) => licenses >= from)[1];

export function approvalLevel(effectivePpm) {
  // effectivePpm: effective discount in parts per hundred million (exact).
  for (const [level, limit] of approvalRules.levels)
    if (limit === Infinity || effectivePpm <= limit * 1000000) return level;
}

export function approval({ licenses, additional, support }) {
  const volume = volumeDiscount(licenses);
  const gross = B(licenses) * cents(approvalRules.price);
  const afterVolume = divRound(gross * (ONE - bp(volume)), ONE);
  const factor = (ONE - bp(volume)) * (ONE - bp(additional)); // over 10^8
  const net = divRound(gross * factor, ONE * ONE);
  const fee = support === "premium" ? divRound(net * 1500n, ONE) : 0n;
  // Combined discount in parts per 10^8, exact.
  const effectivePpm = num(ONE * ONE - factor);
  const level = approvalLevel(effectivePpm);
  return {
    volume,
    gross: num(gross),
    volumeAmount: num(gross - afterVolume),
    additionalAmount: num(afterVolume - net),
    net: num(net),
    support: num(fee),
    total: num(net + fee),
    effective: effectivePpm / 100, // millionths, same unit as the waterfall
    level,
    step: approvalRules.levels.findIndex(([name]) => name === level),
  };
}

// ---- Scenario 4: amendments and proration ---------------------------------
// Simplified monthly proration: amount × months / 12, rounded once per line.
const prorate = (quantity, price, months) =>
  num(divRound(B(quantity) * cents(price) * B(months), 12n));

export function amendment({ quantity, price, months, added, remaining }) {
  const valid = remaining <= months;
  const left = Math.min(remaining, months);
  const original = prorate(quantity, price, months);
  const amended = prorate(added, price, left);
  return {
    valid,
    original,
    amendment: amended,
    updated: original + amended,
    renewal: num(B(quantity + added) * cents(price)),
    amendmentMonth: months - left, // months elapsed when the change starts
    remaining: left,
    months,
    total: quantity + added,
  };
}

// ---- Contract lifecycle: one 12-month example -------------------------------
// January sale, co-terminated amendments, December renewal at the same prices.
export const lifecycleEvents = [
  { key: "sale", month: 0, product: "licenses", quantity: 100 },
  { key: "expansion", month: 3, product: "licenses", quantity: 25 },
  { key: "products", month: 6, product: "analytics", quantity: 125 },
  { key: "amendment", month: 9, product: "licenses", quantity: 10 },
  { key: "renewal", month: 11 },
];
export function lifecycle() {
  const unit = { licenses: catalog.enterprise, analytics: catalog.analytics };
  const owned = { licenses: 0, analytics: 0 };
  let contract = 0;
  return lifecycleEvents.map((event) => {
    if (event.key === "renewal") {
      const annual =
        B(owned.licenses) * cents(unit.licenses) +
        B(owned.analytics) * cents(unit.analytics);
      return { ...event, owned: { ...owned }, contract, renewal: num(annual) };
    }
    const months = 12 - event.month;
    const amount = prorate(event.quantity, unit[event.product], months);
    owned[event.product] += event.quantity;
    contract += amount;
    return { ...event, months, amount, owned: { ...owned }, contract };
  });
}

// ---- Health check ---------------------------------------------------------
// Question order, and the tie-break order for recommendations.
export const HEALTH = [
  "pricing",
  "performance",
  "configuration",
  "approvals",
  "contracts",
  "maintainability",
];
// Order of the result panel.
export const HEALTH_PANEL = [
  "configuration",
  "pricing",
  "performance",
  "approvals",
  "contracts",
  "maintainability",
];
export const STATUS = ["healthy", "attention", "priority"];

// answers: six values of 0 (best), 1 or 2 (highest review priority), or null.
export function health(answers) {
  const complete =
    answers.length === HEALTH.length &&
    answers.every((a) => a === 0 || a === 1 || a === 2);
  if (!complete) return { complete: false, answered: answers.filter((a) => a !== null && a !== undefined).length };
  const categories = Object.fromEntries(
    HEALTH.map((key, i) => [key, STATUS[answers[i]]]),
  );
  const ranked = HEALTH.map((key, i) => ({ key, score: answers[i], i }))
    .filter((c) => c.score > 0)
    .sort((a, b) => b.score - a.score || a.i - b.i)
    .slice(0, 3)
    .map((c) => c.key);
  return {
    complete: true,
    categories,
    recommendations: ranked.length ? ranked : ["regression", "maintenance"],
    preventive: !ranked.length,
  };
}

export const calculators = { configuration, waterfall, approval, amendment };
export const calculate = (scenario, input) => calculators[scenario](input);
