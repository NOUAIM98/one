
"use client";

import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Circle,
  CircleDashed,
} from "lucide-react";

import type {
  DailySession,
  Outcome,
  Reflection,
} from "@/lib/types";

type Props = {
  session: DailySession;
  update: (data: Partial<DailySession>) => void;
};

const outcomes = [
  {
    value: "completed" as const,
    label: "I completed my commitment.",
    description:
      "I achieved what I intended to do.",
    icon: CheckCircle2,
  },
  {
    value: "partial" as const,
    label: "I made partial progress.",
    description:
      "I moved forward, but more work remains.",
    icon: CircleDashed,
  },
  {
    value: "not-completed" as const,
    label: "I did not complete it.",
    description:
      "Something prevented me from finishing.",
    icon: Circle,
  },
];

export function ReflectionStep({
  session,
  update,
}: Props) {

  // No outcome is selected by default.
  const reflection: Reflection =
    session.reflection ?? {
      outcome: null,
      evidence: "",
      lesson: "",
    };

  function updateReflection(
    changes: Partial<Reflection>
  ) {
    update({
      reflection: {
        ...reflection,
        ...changes,
      },
    });
  }

  function selectOutcome(
    outcome: Outcome
  ) {
    updateReflection({
      outcome,
    });
  }

  const canComplete =
    reflection.outcome !== null &&
    reflection.evidence.trim().length > 0 &&
    reflection.lesson.trim().length > 0;

  function handleComplete() {
    if (
      !canComplete ||
      reflection.outcome === null
    ) {
      return;
    }

    update({
      reflection: {
        outcome: reflection.outcome,
        evidence: reflection.evidence.trim(),
        lesson: reflection.lesson.trim(),
      },
      step: "completed",
    });
  }

  return (
    <section className="space-y-8">

      {/* Introduction */}
      <div>

        <p className="mb-3 text-xs font-medium uppercase tracking-[0.2em] text-muted">
          04 — Reflection
        </p>

        <h1 tabIndex={-1} className="text-4xl font-semibold tracking-tighter sm:text-5xl">
          What actually changed?
        </h1>

        <p className="mt-4 leading-relaxed text-muted">
          Measure your progress through results,
          not just activity. Be honest about
          what happened and what you learned.
        </p>

      </div>

      {/* Commitment summary */}
      <div className="panel space-y-5">

        <div>

          <p className="mb-2 text-xs uppercase tracking-widest text-muted">
            Your objective
          </p>

          <p className="break-words font-medium">
            {session.objective}
          </p>

        </div>

        <div className="border-t border-border pt-5">

          <p className="mb-2 text-xs uppercase tracking-widest text-muted">
            Your commitment
          </p>

          <p className="break-words text-xl font-semibold text-accent">
            {session.commitment}
          </p>

        </div>

        <div className="border-t border-border pt-5">

          <p className="mb-2 text-xs uppercase tracking-widest text-muted">
            Definition of done
          </p>

          <p className="break-words leading-relaxed text-muted">
            {session.definitionOfDone}
          </p>

        </div>

      </div>

      {/* Outcome selection */}
      <fieldset className="space-y-3">

        <legend className="mb-2 text-lg font-semibold">
          How did it go?
        </legend>

        <p className="mb-4 text-sm text-muted">
          Choose the outcome that honestly
          reflects what you accomplished.
        </p>

        {outcomes.map((item) => {

          const Icon = item.icon;

          const selected =
            reflection.outcome === item.value;

          return (
            <label
              key={item.value}
              className={`flex cursor-pointer items-start gap-4 rounded-xl border p-4 transition-colors ${
                selected
                  ? "border-accent bg-accent/5"
                  : "border-border bg-white hover:border-accent/40"
              }`}
            >

              <input
                type="radio"
                name="reflection-outcome"
                value={item.value}
                checked={selected}
                required
                onChange={() =>
                  selectOutcome(item.value)
                }
                className="mt-1 accent-accent"
              />

              <Icon
                size={21}
                aria-hidden="true"
                className="mt-0.5 shrink-0 text-accent"
              />

              <div className="min-w-0">

                <p className="text-sm font-medium">
                  {item.label}
                </p>

                <p className="mt-1 text-xs leading-relaxed text-muted">
                  {item.description}
                </p>

              </div>

            </label>
          );

        })}

      </fieldset>

      {/* Evidence of progress */}
      <div>

        <label
          htmlFor="evidence"
          className="field-label"
        >
          What evidence of progress do I have?
        </label>

        <textarea
          id="evidence"
          rows={4}
          maxLength={1500}
          className="field resize-y"
          placeholder="Example: I contacted five potential clients and received one response. What tangible result did you achieve?"
          value={reflection.evidence}
          aria-required="true"
          aria-describedby="evidence-help"
          onChange={(event) =>
            updateReflection({
              evidence: event.target.value,
            })
          }
        />

        <div
          id="evidence-help"
          className="mt-2 flex items-start justify-between gap-4"
        >

          <p className="text-xs leading-relaxed text-muted">
            What changed because of your action?
            Describe a result you can demonstrate.
            If you made no progress, explain
            what prevented it.
          </p>

          <span className="shrink-0 text-xs tabular-nums text-muted">
            {reflection.evidence.length}/1500
          </span>

        </div>

      </div>

      {/* Lesson learned */}
      <div>

        <label
          htmlFor="lesson"
          className="field-label"
        >
          What did I learn today?
        </label>

        <textarea
          id="lesson"
          rows={4}
          maxLength={1500}
          className="field resize-y"
          placeholder="Example: Preparing less and taking direct action helped me make progress. What would you do differently tomorrow?"
          value={reflection.lesson}
          aria-required="true"
          aria-describedby="lesson-help"
          onChange={(event) =>
            updateReflection({
              lesson: event.target.value,
            })
          }
        />

        <div
          id="lesson-help"
          className="mt-2 flex items-start justify-between gap-4"
        >

          <p className="text-xs leading-relaxed text-muted">
            Identify what worked, what did not,
            or one change you can make tomorrow.
          </p>

          <span className="shrink-0 text-xs tabular-nums text-muted">
            {reflection.lesson.length}/1500
          </span>

        </div>

      </div>

      {/* Philosophy reminder */}
      <div className="rounded-xl border border-accent/15 bg-accent/5 p-5">

        <p className="mb-2 text-sm font-medium text-accent">
          Progress is not perfection.
        </p>

        <p className="text-sm leading-relaxed text-muted">
          An incomplete commitment does not
          define your worth. Understanding why
          something did not work is also valuable.
        </p>

      </div>

      {/* Complete reflection */}
      <div className="space-y-3">

        <button
          type="button"
          disabled={!canComplete}
          onClick={handleComplete}
          className="primary-button w-full"
        >
          Complete my reflection
          <ArrowRight
            size={18}
            aria-hidden="true"
          />
        </button>

        {!canComplete && (

          <p
            role="status"
            className="text-center text-xs leading-relaxed text-muted"
          >
            Select your outcome, record your
            evidence and identify one lesson
            before completing your session.
          </p>

        )}

      </div>

      {/* Back navigation */}
      <button
        type="button"
        className="secondary-button"
        onClick={() =>
          update({
            step: "execution",
          })
        }
      >
        <ArrowLeft
          size={16}
          aria-hidden="true"
        />
        Back to execution
      </button>

    </section>
  );
}
