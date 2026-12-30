import { describe, expect, it } from "vitest";
import { canAddStaff, isFullFor, locationSeatText, seatSubtitle } from "../seats";

const loc = (name, used, limit) => ({ _id: name, name, used, limit, atLimit: limit != null && used >= limit });
const org = (locations, extra = {}) => ({ used: 96, limit: 10000, atLimit: false, locations, ...extra });

describe("seatSubtitle", () => {
  it("shows head office the organization's seats", () => {
    expect(seatSubtitle(org([loc("A", 3, 5)]), false)).toBe("96 of 10000 seats used");
  });
  it("shows a franchise owner their own locations, not the organization's total", () => {
    expect(seatSubtitle(org([loc("Westminster", 3, 5)]), true)).toBe("Westminster: 3 of 5 seats used");
    expect(seatSubtitle(org([loc("A", 3, 5), loc("B", 2, null)]), true)).toBe("A: 3 of 5 seats used · B: 2 people, no seat limit");
  });
  it("falls back when seats are missing or the API is a release behind", () => {
    expect(seatSubtitle(null, true)).toBe("Manage your team members");
    expect(seatSubtitle({ used: 1, limit: 5 }, true)).toBe("Manage your team members");
  });
});

describe("canAddStaff", () => {
  it("stops a franchise owner once every location of theirs is full", () => {
    expect(canAddStaff(org([loc("A", 5, 5)]), true)).toBe(false);
    expect(canAddStaff(org([loc("A", 5, 5), loc("B", 1, 5)]), true)).toBe(true);
  });
  it("stops anyone when the organization is full", () => {
    expect(canAddStaff(org([loc("A", 1, 5)], { atLimit: true }), true)).toBe(false);
    expect(canAddStaff(org([], { atLimit: true }), false)).toBe(false);
  });
  it("does not stop head office because one location is full, or anyone when seats are unknown", () => {
    expect(canAddStaff(org([loc("A", 5, 5)]), false)).toBe(true);
    expect(canAddStaff(null, true)).toBe(true);
  });
});

describe("isFullFor", () => {
  it("lets someone already at a full location stay there", () => {
    const seats = org([loc("A", 5, 5)]);
    expect(isFullFor(seats, "A", [])).toBe(true);
    expect(isFullFor(seats, "A", ["A"])).toBe(false);
    expect(isFullFor(null, "A", [])).toBe(false);
  });
});

it("describes one location's seats", () => {
  expect(locationSeatText({ used: 7, limit: 5 })).toBe("7 of 5");
  expect(locationSeatText({ used: 1, limit: null })).toBe("1 (no limit)");
  expect(locationSeatText(undefined)).toBe("—");
});
