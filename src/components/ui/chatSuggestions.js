import { PERM } from "../../auth/access";

const LEARNER = ["My courses", "My certificates", "What's overdue?"];

/** Lucy's starter questions: only things this person can see or do. */
export function chatSuggestions(hasPermission) {
  const team = [
    hasPermission(PERM.reportsRead) && "Who is behind on training?",
    hasPermission(PERM.coursesAssign) && "How do I assign a path?",
  ].filter(Boolean);
  return [...team, ...LEARNER].slice(0, 3);
}
