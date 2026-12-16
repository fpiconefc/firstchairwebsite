import { order } from "./pricing.js";

// The anniversary is fixed. The amendment starts at month 7, even on an annual plan.
export function subscription(seats, discount, cycle, amend, paid) {
  const sale = order([seats, discount, cycle]);
  const months = 12 / sale.installments;
  const next = order([seats + (amend ? 10 : 0), discount, cycle]);
  const added = (next.net - sale.net) / 2;
  const schedule = Array.from({ length: sale.installments }, (_, i) => ({
    month: i * months + 1,
    amount:
      i === 0
        ? sale.first
        : (i * months >= 6 ? next.net : sale.net) / sale.installments,
  }));
  if (amend && months === 12) schedule.push({ month: 7, amount: added });
  const payment = paid ? sale.first : 0;
  return {
    ...sale,
    schedule,
    added,
    total: sale.total + added,
    renewal: next.net,
    payment,
    balance: sale.first - payment,
    period: sale.first - sale.setup,
  };
}

export function usage(calls) {
  const extra = Math.max(0, calls - 100000);
  return { extra, overage: extra / 100, total: 500 + extra / 100 };
}
