// Pure logic for the Services page. Shared by the static build, the browser
// and the unit tests, so the first paint and every update use the same rules.

// The four engagement models, in the order used across the site. `id` is the
// anchor on the Services page and on the Home dialogs.
export const MODELS = [
  "implementation",
  "projectAugmentation",
  "staffAugmentation",
  "managedServices",
];
export const ANCHORS = {
  implementation: "implementation",
  projectAugmentation: "project-augmentation",
  staffAugmentation: "staff-augmentation",
  managedServices: "managed-services",
};

// ---- Engagement Model Finder ---------------------------------------------------
// Five questions, one per step. Each answer adds points to the models it
// supports. The result the visitor wants weighs most (3), then who leads the
// daily work and what they want to delegate (2 each). The current situation
// and the expected continuity only refine the result (1 each), so duration on
// its own never decides the recommendation. "unsure" adds nothing.
export const QUESTIONS = [
  {
    key: "situation",
    options: {
      new: { implementation: 1 },
      active: { projectAugmentation: 1, staffAugmentation: 1 },
      live: { managedServices: 1 },
      unsure: {},
    },
  },
  {
    key: "outcome",
    options: {
      solution: { implementation: 3 },
      deliverable: { projectAugmentation: 3 },
      capacity: { staffAugmentation: 3 },
      support: { managedServices: 3 },
      unsure: {},
    },
  },
  {
    key: "direction",
    options: {
      firstchair: { implementation: 2, managedServices: 1 },
      shared: { projectAugmentation: 2 },
      client: { staffAugmentation: 2 },
      unsure: {},
    },
  },
  {
    key: "delegate",
    options: {
      delivery: { implementation: 2 },
      workstream: { projectAugmentation: 2 },
      execution: { staffAugmentation: 2 },
      operation: { managedServices: 2 },
      unsure: {},
    },
  },
  {
    key: "continuity",
    options: {
      project: { implementation: 1, projectAugmentation: 1 },
      period: { projectAugmentation: 1, staffAugmentation: 1 },
      ongoing: { managedServices: 1, staffAugmentation: 1 },
      unsure: {},
    },
  },
];
// When the other models score the same, the alternative is the closest
// model to the primary: the one a visitor would most likely weigh it against.
export const NEIGHBORS = {
  implementation: ["projectAugmentation", "managedServices", "staffAugmentation"],
  projectAugmentation: ["staffAugmentation", "implementation", "managedServices"],
  staffAugmentation: ["projectAugmentation", "managedServices", "implementation"],
  managedServices: ["staffAugmentation", "implementation", "projectAugmentation"],
};
// Two models within this many points are shown together as a tie.
export const TIE_MARGIN = 1;
// Below this score, or with three or more "unsure" answers, the answers do not
// point to one model and the Finder says so.
export const MIN_SCORE = 5;

export function scores(answers) {
  const total = Object.fromEntries(MODELS.map((m) => [m, 0]));
  QUESTIONS.forEach((q, i) => {
    for (const [model, points] of Object.entries(q.options[answers[i]] ?? {}))
      total[model] += points;
  });
  return total;
}

const pairKey = (a, b) =>
  [a, b].sort((x, y) => MODELS.indexOf(x) - MODELS.indexOf(y)).join("|");

// Returns the recommendation, or { complete: false } until every question has
// an answer.
//   status "clear":   one model leads by more than TIE_MARGIN.
//   status "tie":     the top two are within TIE_MARGIN (also when answers
//                     contradict each other); both are shown with a question.
//   status "unsure":  not enough signal; the closest two and a consultation.
// Equal scores are ordered by the visitor's stated outcome first; only then
// by model order (primary) or closeness (alternative), so the first model is
// never a default winner.
export function recommend(answers) {
  const complete =
    answers.length === QUESTIONS.length &&
    answers.every((a, i) => a in QUESTIONS[i].options);
  if (!complete) return { complete: false };
  const total = scores(answers);
  const wanted = Object.keys(QUESTIONS[1].options[answers[1]])[0];
  const order = (prefer) => (a, b) =>
    total[b] - total[a] || (b === wanted) - (a === wanted) || prefer(a) - prefer(b);
  const [primary] = [...MODELS].sort(order((m) => MODELS.indexOf(m)));
  const [alternative] = NEIGHBORS[primary]
    .slice()
    .sort(order((m) => NEIGHBORS[primary].indexOf(m)));
  const unsure = answers.filter((a) => a === "unsure").length;
  const status =
    total[primary] < MIN_SCORE || unsure >= 3
      ? "unsure"
      : total[primary] - total[alternative] <= TIE_MARGIN
        ? "tie"
        : "clear";
  // Reasons: the two answers that gave the primary model the most points.
  const reasons = QUESTIONS.map((q, i) => ({
    question: q.key,
    answer: answers[i],
    points: q.options[answers[i]][primary] ?? 0,
  }))
    .filter((r) => r.points > 0)
    .sort((a, b) => b.points - a.points)
    .slice(0, 2);
  return {
    complete: true,
    status,
    primary,
    alternative,
    scores: total,
    reasons,
    pair: pairKey(primary, alternative),
  };
}

// ---- Comparison ------------------------------------------------------------------
export const MIN_COMPARE = 2;
export const DEFAULT_COMPARE = [...MODELS];
// On narrow screens a useful pair: the two models visitors most often confuse.
export const MOBILE_COMPARE = ["projectAugmentation", "staffAugmentation"];

// Toggling a model never leaves fewer than two selected. Returns the new
// selection in model order and whether the change was refused.
export function toggleModel(selected, model, on) {
  const set = new Set(selected);
  if (on) set.add(model);
  else set.delete(model);
  const next = MODELS.filter((m) => set.has(m));
  if (next.length < MIN_COMPARE)
    return { selected: MODELS.filter((m) => selected.includes(m)), refused: true };
  return { selected: next, refused: false };
}

// ---- Team Builder -----------------------------------------------------------------
export const ROLES = [
  "architect",
  "analyst",
  "developer",
  "consultant",
  "qa",
  "manager",
];
export const MAX_PEOPLE = 10; // per profile, an interface limit
export const DEDICATIONS = ["25", "50", "75", "100", "tbd"];
export const EXAMPLE_TEAM = [1, 1, 2, 2, 1, 1];
export const emptyTeam = () =>
  ROLES.map(() => ({ count: 0, dedication: "100" }));

// Whole numbers from 0 to MAX_PEOPLE; anything else is rejected with a reason.
export function parseCount(raw) {
  const text = String(raw ?? "").trim();
  if (text === "") return { error: "required" };
  if (!/^\d+$/.test(text)) return { error: "integer" };
  const value = Number(text);
  if (value > MAX_PEOPLE) return { error: "max" };
  return { value };
}

// People is the head count. FTE (full-time equivalent) is the sum of
// people × dedication ÷ 100, known only when every selected profile has a
// dedication. Both are kept separate because they answer different questions.
export function teamTotals(team) {
  const people = team.reduce((sum, r) => sum + r.count, 0);
  const active = team.filter((r) => r.count > 0);
  const known = active.every((r) => r.dedication !== "tbd");
  const fte = known
    ? active.reduce((sum, r) => sum + r.count * Number(r.dedication), 0) / 100
    : null;
  return { people, fte, pending: active.filter((r) => r.dedication === "tbd").length };
}

// ---- Summaries ------------------------------------------------------------------------
// Plain text blocks the visitor can add to the contact message. Each starts
// with its own title line so it can be found and replaced, never duplicated.
const fill = (template, values) =>
  template.replace(/\{(\w+)\}/g, (_, key) => values[key] ?? "");

export function finderSummary(answers, f, names) {
  const r = recommend(answers);
  if (!r.complete) return "";
  const lines = [f.summaryTitle];
  QUESTIONS.forEach((q, i) =>
    lines.push(`- ${f.questions[i].short}: ${f.questions[i].options[answers[i]]}`),
  );
  const pair = `${names[r.primary]} / ${names[r.alternative]}`;
  lines.push(
    r.status === "clear"
      ? `${f.primary}: ${names[r.primary]} (${f.alternative}: ${names[r.alternative]})`
      : `${r.status === "tie" ? f.tieTitle : f.unsureTitle}: ${pair}`,
  );
  return lines.join("\n");
}

export function teamSummary(team, options, t, names, locale) {
  const totals = teamTotals(team);
  const lines = [t.summaryTitle];
  team.forEach((r, i) => {
    if (!r.count) return;
    const dedication =
      r.dedication === "tbd" ? t.tbd : `${r.dedication}%`;
    const extra = [r.level ? t.levels[r.level] : "", r.focus && r.focus !== "tbd" ? t.technologies[r.focus] : ""].filter(Boolean);
    lines.push(`- ${r.count} × ${t.roles[i]} (${[dedication, ...extra].join(" · ")})`);
  });
  lines.push(
    `${t.people}: ${totals.people}` +
      (totals.fte === null
        ? ` · ${t.fteShort}: ${t.tbd}`
        : ` · ${t.fteShort}: ${formatFte(totals.fte, locale)}`),
  );
  lines.push(`${t.technology}: ${t.technologies[options.technology]}`);
  lines.push(`${t.duration}: ${t.durations[options.duration]}`);
  lines.push(
    `${t.model}: ${options.model ? names[options.model] : t.decide}`,
  );
  return lines.join("\n");
}

export const formatFte = (value, locale) =>
  new Intl.NumberFormat(locale, {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(value);

// Adds or refreshes a generated block in the message without touching the
// visitor's own text. If the previous block is still there unchanged it is
// replaced; otherwise only lines that are not already present are appended.
export function mergeBlock(message, previous, next) {
  const text = message ?? "";
  if (previous && text.includes(previous)) return text.replace(previous, next);
  const present = new Set(text.split("\n").map((l) => l.trim()).filter(Boolean));
  const lines = next.split("\n").filter((l) => !present.has(l.trim()));
  if (!lines.length) return text;
  const body = lines.join("\n");
  return text.trim() ? `${text.replace(/\s+$/, "")}\n\n${body}` : body;
}

// Replaces {name} placeholders in a copy string.
export { fill };
