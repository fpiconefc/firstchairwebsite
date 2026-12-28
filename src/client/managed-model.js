// Ordered to match the two translation files. The assessment asks about
// incidents only, so it never infers a plan's total monthly request volume.
export const dimensions = [
  "capacity",
  "incidents",
  "backlog",
  "systems",
  "ownership",
];
export const requirements = [
  "users",
  "requests",
  "coverage",
  "development",
  "impact",
  "duration",
];
export const products = [
  "revenueCloud",
  "salesforceCpq",
  "nue",
  "sales",
  "experience",
  "platform",
  "billing",
  "other",
];
export const tasks = [
  "incidents",
  "admin",
  "improvements",
  "integration",
  "handover",
];
export const entryPoints = {
  revenueCloud: ["revenueCloud"],
  salesforceCpq: ["salesforceCpq"],
  nue: ["nue"],
  cpqMigration: ["salesforceCpq"],
  quoteToCash: ["billing"],
};

export function assess(answers) {
  if (
    dimensions.some(
      (key, i) =>
        !Number.isInteger(answers[key]) ||
        answers[key] < 0 ||
        answers[key] > (i === 4 ? 4 : 3),
    )
  )
    return null;
  const { capacity, incidents, backlog, systems, ownership } = answers;
  const work = [];
  if (incidents === 1 || incidents === 2) work.push("incidents");
  if (capacity === 1 || capacity === 2) work.push("admin");
  if (backlog === 1) work.push("improvements");
  if (systems === 1 || systems === 2) work.push("integration");
  if (ownership === 3) work.push("handover");
  const signals = work.length;
  let outcome = ["managed", "staff", "project", "transition"][ownership];
  if (!outcome) {
    if (capacity === 2 || signals >= 2) outcome = "managed";
    else if (backlog === 2) outcome = "project";
    else if ([capacity, incidents, backlog, systems].every((v) => v === 0))
      outcome = "internal";
    else outcome = "uncertain";
  }
  return {
    outcome,
    work: ["managed", "transition"].includes(outcome) ? work : [],
  };
}

// The corrected test invoice never changes the live draft before deployment.
export function records(step) {
  return {
    test: step === 4,
    values: [9000, step < 2 ? null : 9000, step >= 4 ? 9000 : 10000],
  };
}

export function planLines(plan, copy) {
  const list = (values, keys, labels) =>
    keys
      .flatMap((key, i) => (values.includes(key) ? [labels[i]] : []))
      .join(", ");
  const choices = [
    list(plan.products, products, copy.platforms),
    list(plan.work, tasks, copy.tasks),
    ...requirements.map((key, i) => copy.fields[i][1][plan[key]]),
  ];
  if (!choices.some(Boolean)) return [];
  const labels = [
    copy.products,
    copy.work,
    ...copy.fields.map(([label]) => label),
  ];
  return choices.map((value, i) => [labels[i], value || copy.unknown]);
}
