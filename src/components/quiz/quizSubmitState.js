/**
 * Can the learner submit this quiz, and what should the line under the button say?
 *
 * Attempts are scarce and, once spent, only a manager can give them back. In
 * production learners re-submitted every few seconds without knowing how many
 * tries they had, and one final attempt went in with every answer blank. So:
 * never submit with an unanswered question, always say what is left, and warn
 * before the last one.
 *
 * `status` is the server's { attemptsUsed, maxAttempts, attemptsRemaining }, or
 * null while it loads (or from an API that predates it): then only the
 * answered-every-question rule applies, and the server still enforces the cap.
 */
export function quizSubmitState({ questionCount, unansweredCount, status }) {
  const remaining = status?.attemptsRemaining;
  const left = status ? `${remaining} of ${status.maxAttempts} attempts left.` : "";

  if (status && remaining <= 0) {
    return {
      canSubmit: false,
      tone: "danger",
      message: "No attempts left on this quiz. Ask your manager to reset it for you.",
    };
  }

  if (unansweredCount > 0) {
    const ask =
      unansweredCount === questionCount
        ? `Answer all ${questionCount} question${questionCount === 1 ? "" : "s"} to submit.`
        : `${unansweredCount} more question${unansweredCount === 1 ? "" : "s"} to answer before you can submit.`;
    return { canSubmit: false, tone: "warning", message: [ask, left].filter(Boolean).join(" ") };
  }

  if (status && remaining === 1) {
    return {
      canSubmit: true,
      tone: "warning",
      message: "This is your last attempt — check every answer before you submit.",
    };
  }

  return { canSubmit: true, tone: "info", message: left };
}
