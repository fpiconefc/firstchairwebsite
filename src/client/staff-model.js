// Indexes 0–5 match the existing Services builder. The three product
// specialists are distinct rows, so they can be requested together.
export const profiles = [
  "architect",
  "analyst",
  "developer",
  "consultant",
  "qa",
  "manager",
  "admin",
  "revenueCloud",
  "salesforceCpq",
  "nue",
];
export const order = [2, 6, 0, 1, 7, 8, 9, 3, 4, 5];
export const technologies = [
  "revenueCloud",
  "salesforceCpq",
  "nue",
  "sales",
  "experience",
  "platform",
  "multi",
  "tbd",
];
export const defaultFocus = [
  "tbd",
  "tbd",
  "platform",
  "tbd",
  "tbd",
  "tbd",
  "platform",
  "revenueCloud",
  "salesforceCpq",
  "nue",
];
export const sample = [1, 1, 2, 0, 1, 0, 0, 1, 0, 0];
const tasks = [
  { 0: 6, 1: 3 },
  { 2: 6, 0: 2 },
  { 3: 5, 7: 2, 8: 2, 9: 2 },
  { 1: 6, 3: 3 },
  { 4: 6, 1: 2 },
  { 5: 6, 1: 2 },
  { 6: 6, 3: 3 },
  {},
];
const phases = [
  { 1: 2, 0: 1 },
  { 0: 2, 1: 1 },
  { 2: 1, 3: 1 },
  { 4: 2, 5: 1 },
  { 6: 2, 3: 1 },
  {},
];
export function recommendRole([task, tech, phase, autonomy, existing]) {
  if (
    ![task, tech, phase, autonomy].every(
      (v, i) =>
        Number.isInteger(v) &&
        v >= 0 &&
        v < [tasks.length, technologies.length, phases.length, 4][i],
    ) ||
    !Array.isArray(existing)
  )
    return null;
  const focus = technologies[tech],
    specialist = profiles.indexOf(focus);
  const scores = profiles
    .map((_, i) => {
      const technologyFit =
        i === specialist
          ? task === 2
            ? 6
            : 2
          : (tech === 3 || tech === 4 || tech === 5) && i === 3
            ? 1
            : 0;
      const relevant =
        (tasks[task][i] || 0) + (phases[phase][i] || 0) + technologyFit;
      return { i, score: relevant - (existing.includes(i) ? 2 : 0) };
    })
    .sort((a, b) => b.score - a.score);
  const [a, b] = scores;
  const level = [1, 2, 3, 0][autonomy];
  if (a.score < 3) return { roles: [], focus, level };
  const two = b.score > 0 && a.score - b.score <= 1;
  const companion = scores.slice(1).find(
    (x) =>
      x.score > 0 &&
      !existing.includes(x.i) &&
      // A product specialist already covers implementation consulting.
      !(a.i >= 7 && (x.i === 3 || x.i >= 7)),
  );
  return {
    roles: two ? [a.i, b.i] : [a.i],
    focus,
    level,
    companion: two ? null : companion?.i,
  };
}
