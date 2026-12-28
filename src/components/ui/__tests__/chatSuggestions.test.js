import { describe, expect, it } from "vitest";
import presets from "../../../../scripts/role-presets.json";
import { chatSuggestions } from "../chatSuggestions";

const forRole = (name) => {
  const { permissions } = presets.find((p) => p.name === name);
  return chatSuggestions((p) => permissions.includes("*") || permissions.includes(p));
};

describe("Lucy's starter questions", () => {
  it("offers a franchise owner their team and path assignment", () => {
    expect(forRole("Franchise Owner")).toEqual(["Who is behind on training?", "How do I assign a path?", "My courses"]);
  });

  it("offers a learner only questions about their own training", () => {
    expect(forRole("Staff")).toEqual(["My courses", "My certificates", "What's overdue?"]);
  });
});
