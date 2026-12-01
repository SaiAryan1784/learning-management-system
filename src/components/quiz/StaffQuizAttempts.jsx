import { useEffect, useState } from "react";
import toastr from "toastr";
import api from "../../api/api";
import Badge from "../ui/Badge";

/**
 * A provider's quizzes on their record, with a way to give attempts back.
 *
 * Someone who uses every attempt is refused by the quiz until their attempts
 * are reset; before this card, that took a developer. Renders nothing for a
 * person who has not attempted a quiz.
 */
export default function StaffQuizAttempts({ staffId, canReset }) {
  const [quizzes, setQuizzes] = useState([]);
  const [resetting, setResetting] = useState(null);

  const load = async () => {
    try {
      const res = await api.get(`/staff/${staffId}/quiz-attempts`);
      setQuizzes(res.data?.quizzes || []);
    } catch {
      // The rest of the record still works; this card is simply absent.
      setQuizzes([]);
    }
  };

  useEffect(() => {
    load();
  }, [staffId]);

  const reset = async (quiz) => {
    const ok = window.confirm(
      `Give ${quiz.title} back to them with all ${quiz.maxAttempts} attempts? Their earlier attempts stay on record.`,
    );
    if (!ok) return;
    try {
      setResetting(quiz.lessonId);
      const res = await api.post(`/staff/${staffId}/quiz-attempts/${quiz.lessonId}/reset`, {});
      toastr.success(res.data?.message || "Attempts reset");
      await load();
    } catch (err) {
      toastr.error(err.response?.data?.message || "Could not reset attempts");
    } finally {
      setResetting(null);
    }
  };

  if (quizzes.length === 0) return null;

  return (
    <div className="bg-surface border border-brand-border rounded-xl p-6">
      <h2 className="text-sm font-semibold text-brand-text uppercase tracking-wide mb-4">Quizzes</h2>
      <div className="divide-y divide-brand-border">
        {quizzes.map((q) => (
          <div key={q.lessonId} className="flex items-center justify-between gap-4 py-3">
            <div className="min-w-0">
              <p className="text-sm font-semibold text-brand-text truncate">{q.title}</p>
              <p className="text-xs text-brand-muted mt-0.5">
                {q.attemptsUsed} / {q.maxAttempts} attempts &bull; best {q.bestScorePercent}% &bull; pass mark {q.passPercent}%
                {q.resetAttempts > 0 && <> &bull; {q.resetAttempts} earlier attempt{q.resetAttempts === 1 ? "" : "s"} reset</>}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {q.passed ? (
                <Badge tone="success">Passed</Badge>
              ) : q.locked ? (
                <Badge tone="danger">Locked out</Badge>
              ) : (
                <Badge tone="neutral">{q.attemptsRemaining} left</Badge>
              )}
              {canReset && !q.passed && q.attemptsUsed > 0 && (
                <button
                  type="button"
                  disabled={resetting === q.lessonId}
                  onClick={() => reset(q)}
                  className="text-xs font-semibold text-brand-muted border border-brand-border rounded-lg px-3 py-1.5 hover:border-emerald hover:text-emerald transition-colors disabled:opacity-50"
                >
                  {resetting === q.lessonId ? "Resetting…" : "Reset attempts"}
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
