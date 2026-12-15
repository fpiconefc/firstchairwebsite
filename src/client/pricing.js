// Illustrative prices in USD, before tax. The walkthrough and calculator share the same order.
export const scenarios = [
  {
    defaults: [25, 10, 1],
    ranges: [
      [10, 100, 5],
      [0, 25, 1, "%"],
    ],
  },
  {
    defaults: [13500, 10000, 1],
    ranges: [
      [2000, 24000, 500],
      [5000, 15000, 1000],
    ],
  },
  {
    defaults: [55, 12, 1],
    ranges: [
      [10, 200, 5],
      [0, 25, 1, "%"],
    ],
  },
  {
    defaults: [40, 15, 0],
    ranges: [
      [10, 100, 5],
      [0, 25, 1, "%"],
    ],
  },
];
export function money(amount) {
  return (
    (amount < -0.005 ? "−" : "") +
    "$" +
    Math.abs(amount).toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
  );
}
export function order([seats, discount, cycle]) {
  const base = seats * 480;
  const net = base * (1 - discount / 100);
  const setup = 900;
  const installments = [1, 4, 12][cycle];
  return {
    seats,
    discount,
    base,
    net,
    setup,
    installments,
    total: net + setup,
    first: net / installments + setup,
  };
}
function revenueCloud(input, notes) {
  const { net, setup, total, first, installments: n } = order(input);
  return {
    lines: [net, setup, total, first],
    note: n === 1 ? notes[0] : `${notes[1]} · ${n - 1} × ${money(net / n)}`,
  };
}
function nue([usage, prepaid, rate], notes) {
  const used = Math.max(0, usage - prepaid);
  const base = prepaid * 0.12;
  const extra = used * [0.2, 0.35, 0.5][rate];
  return {
    lines: [base, used.toLocaleString("en-US"), extra, base + extra],
    note: used
      ? notes[0]
      : `${notes[1]} · ${(prepaid - usage).toLocaleString("en-US")}`,
  };
}
function cpq([licenses, discount, premium], notes) {
  const volume = licenses >= 100 ? 15 : licenses >= 50 ? 10 : 0;
  const gross = licenses * 600;
  const net = gross * (1 - volume / 100) * (1 - discount / 100);
  const support = premium ? net * 0.15 : 0;
  const effective = (1 - net / gross) * 100;
  const approval = effective > 20.00001 ? notes[1] : notes[2];
  return {
    lines: [volume + "%", net, support, net + support],
    note: `${notes[0]} ${Number(effective.toFixed(2))}% · ${approval}${notes[3]}`,
  };
}
function migration([seats, discount, rule], notes) {
  const old = seats * 480 * (1 - discount / 100);
  const next = [seats * 480, old, old * 1.05][rule];
  const delta = next - old;
  return {
    lines: [old, next, delta / seats, delta],
    note: notes[Math.abs(delta) < 0.005 ? 0 : 1],
  };
}
export function calculate(index, input, notes) {
  return [revenueCloud, nue, cpq, migration][index](input, notes);
}
