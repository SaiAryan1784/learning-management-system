/**
 * A richtext field is stored as a plain string while it has no formatting, and as a
 * list of runs ({ text, bold?, italic?, href? }) once it has any. Sites read both
 * through `toRuns`, which never throws and drops anything that is not a run.
 */
export function toRuns(value) {
  if (typeof value === "string") return value === "" ? [] : [{ text: value }];
  if (!Array.isArray(value)) return [];
  return value.filter((run) => run && typeof run === "object" && typeof run.text === "string");
}
