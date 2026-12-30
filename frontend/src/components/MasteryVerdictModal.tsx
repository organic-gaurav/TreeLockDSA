import { CircleCheck, RotateCcw, Trophy, ArrowRight, X } from "lucide-react";
import { useEffect, useRef } from "react";
import { clock, type Run, type Verdict } from "@/lib/api";
import { useWorkspaceStore } from "@/store/useWorkspaceStore";
export default function Modal({
  run,
  verdict,
  close,
  again,
  next,
}: {
  run: Run;
  verdict: Verdict;
  close: () => void;
  again: () => void;
  next: () => void;
}) {
  const { stage, hints, errors, timer } = useWorkspaceStore();
  const dialogRef = useRef<HTMLElement>(null),
    closeRef = useRef<HTMLButtonElement>(null);
  const won = verdict.mastered,
    advance = stage < 3 && run.passed;
  const Icon = won ? Trophy : advance ? CircleCheck : RotateCcw;
  useEffect(() => {
    const previous = document.activeElement;
    closeRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        close();
        return;
      }
      if (event.key !== "Tab") return;
      const buttons = dialogRef.current?.querySelectorAll<HTMLButtonElement>(
        "button:not([disabled])",
      );
      if (!buttons?.length) return;
      const first = buttons[0];
      const last = buttons[buttons.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      if (previous instanceof HTMLElement) previous.focus();
    };
  }, [close]);
  return (
    <div className="overlay">
      <section
        ref={dialogRef}
        className="panel modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="verdict-title"
        aria-describedby="verdict-description"
      >
        <button
          ref={closeRef}
          className="plain exit"
          onClick={close}
          aria-label="Close verdict"
        >
          <X size={18} />
        </button>
        <Icon className={won ? "green" : "purple"} size={36} />
        <h2 id="verdict-title">
          {won
            ? "Problem mastered!"
            : advance
              ? `Stage ${stage} complete`
              : "Another rep needed"}
        </h2>
        <p id="verdict-description">
          {won
            ? `Your next recall is in ${verdict.interval_days} day${verdict.interval_days === 1 ? "" : "s"}.`
            : advance
              ? "Keep going. Only a clean blind solve grants mastery."
              : !run.passed
                ? "Review your test cases and logic before trying again."
                : "Blind mastery requires zero syntax errors and zero hints in one attempt."}
        </p>
        <div className="score">
          {[
            [
              `${run.results.filter((x) => x.passed).length}/${run.results.length}`,
              "Tests",
            ],
            [errors, "Errors"],
            [hints, "Hints"],
            [clock(timer), "Time"],
          ].map(([n, t]) => (
            <div key={t}>
              {n}
              <small>{t}</small>
            </div>
          ))}
        </div>
        {run.runner === "reference" && (
          <small>Verified reference match · No live runner configured</small>
        )}
        <div className="row">
          <button className="outline" onClick={close}>
            Review code
          </button>
          <button className="primary" onClick={won || advance ? next : again}>
            {won
              ? "Continue"
              : advance
                ? `Start stage ${stage + 1}`
                : "Try again"}
            <ArrowRight size={16} />
          </button>
        </div>
      </section>
    </div>
  );
}
