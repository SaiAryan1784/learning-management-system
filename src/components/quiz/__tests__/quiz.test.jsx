import { createRoot } from "react-dom/client";
import { act } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../../../api/api", () => ({ default: { get: vi.fn(), post: vi.fn() } }));
vi.mock("toastr", () => ({ default: { success: vi.fn(), error: vi.fn() } }));

import api from "../../../api/api";
import { quizSubmitState } from "../quizSubmitState";
import StaffQuizAttempts from "../StaffQuizAttempts";

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

// Production, Nov 2026: learners re-submitted every few seconds, one sent an
// all-blank final attempt, and none were told how many attempts they had left.
describe("quizSubmitState", () => {
  const status = (remaining, max = 5) => ({ attemptsRemaining: remaining, maxAttempts: max, attemptsUsed: max - remaining });

  it("blocks submitting until every question is answered", () => {
    const s = quizSubmitState({ questionCount: 5, unansweredCount: 5, status: status(5) });
    expect(s.canSubmit).toBe(false);
    expect(s.message).toMatch(/answer all 5 questions/i);
  });

  it("says how many are still unanswered", () => {
    const s = quizSubmitState({ questionCount: 5, unansweredCount: 2, status: status(5) });
    expect(s.canSubmit).toBe(false);
    expect(s.message).toMatch(/2 more questions/i);
  });

  it("allows submitting a complete quiz and says how many attempts are left", () => {
    const s = quizSubmitState({ questionCount: 5, unansweredCount: 0, status: status(3) });
    expect(s.canSubmit).toBe(true);
    expect(s.message).toMatch(/3 of 5 attempts left/i);
  });

  it("warns before the last attempt", () => {
    const s = quizSubmitState({ questionCount: 5, unansweredCount: 0, status: status(1) });
    expect(s.canSubmit).toBe(true);
    expect(s.tone).toBe("warning");
    expect(s.message).toMatch(/last attempt/i);
  });

  it("refuses with no attempts left and says who can help", () => {
    const s = quizSubmitState({ questionCount: 5, unansweredCount: 0, status: status(0) });
    expect(s.canSubmit).toBe(false);
    expect(s.message).toMatch(/no attempts left/i);
    expect(s.message).toMatch(/manager/i);
  });

  it("still works before the attempt count has loaded", () => {
    const s = quizSubmitState({ questionCount: 5, unansweredCount: 0, status: null });
    expect(s.canSubmit).toBe(true);
  });
});

describe("StaffQuizAttempts", () => {
  let root, el;
  const locked = {
    lessonId: "L1", title: "Job Descriptions Quiz", maxAttempts: 5, passPercent: 100,
    attemptsUsed: 5, attemptsRemaining: 0, bestScorePercent: 80, passed: false, locked: true, resetAttempts: 0,
  };
  const passed = { ...locked, lessonId: "L2", title: "Safety Quiz", attemptsUsed: 1, attemptsRemaining: 4, passed: true, locked: false };

  async function mount(props) {
    el = document.createElement("div");
    document.body.appendChild(el);
    root = createRoot(el);
    await act(async () => root.render(<StaffQuizAttempts staffId="S1" {...props} />));
  }
  const buttons = () => [...el.querySelectorAll("button")].filter((b) => /reset/i.test(b.textContent));

  beforeEach(() => {
    api.get.mockReset();
    api.post.mockReset();
    vi.spyOn(window, "confirm").mockReturnValue(true);
  });
  afterEach(() => {
    act(() => root.unmount());
    el.remove();
    vi.restoreAllMocks();
  });

  it("shows a locked-out quiz with its attempts", async () => {
    api.get.mockResolvedValue({ data: { quizzes: [locked] } });
    await mount({ canReset: true });
    expect(api.get).toHaveBeenCalledWith("/staff/S1/quiz-attempts");
    expect(el.textContent).toContain("Job Descriptions Quiz");
    expect(el.textContent).toMatch(/locked out/i);
    expect(el.textContent).toContain("5 / 5");
  });

  it("resets a locked quiz and reloads", async () => {
    api.get
      .mockResolvedValueOnce({ data: { quizzes: [locked] } })
      .mockResolvedValueOnce({ data: { quizzes: [{ ...locked, attemptsUsed: 0, attemptsRemaining: 5, locked: false, resetAttempts: 5 }] } });
    api.post.mockResolvedValue({ data: { reset: 5, message: "Reset 5 attempts on Job Descriptions Quiz." } });
    await mount({ canReset: true });
    expect(buttons()).toHaveLength(1);
    await act(async () => buttons()[0].click());
    expect(window.confirm).toHaveBeenCalled();
    expect(api.post).toHaveBeenCalledWith("/staff/S1/quiz-attempts/L1/reset", {});
    expect(api.get).toHaveBeenCalledTimes(2);
    expect(el.textContent).toContain("0 / 5");
  });

  it("does nothing when the reset is not confirmed", async () => {
    window.confirm.mockReturnValue(false);
    api.get.mockResolvedValue({ data: { quizzes: [locked] } });
    await mount({ canReset: true });
    await act(async () => buttons()[0].click());
    expect(api.post).not.toHaveBeenCalled();
  });

  it("offers no reset without permission, or on a passed quiz", async () => {
    api.get.mockResolvedValue({ data: { quizzes: [locked, passed] } });
    await mount({ canReset: false });
    expect(buttons()).toHaveLength(0);
    act(() => root.unmount());
    el.remove();
    await mount({ canReset: true });
    expect(buttons()).toHaveLength(1);
  });

  it("renders nothing for someone who has taken no quizzes", async () => {
    api.get.mockResolvedValue({ data: { quizzes: [] } });
    await mount({ canReset: true });
    expect(el.textContent).toBe("");
  });
});
