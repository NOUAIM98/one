
"use client";

import {
  Plus,
  X,
  ArrowRight,
} from "lucide-react";

import {
  createActivity,
  type DailySession,
} from "@/lib/types";

type Props = {
  session: DailySession;
  update: (data: Partial<DailySession>) => void;
};

export function DirectionStep({
  session,
  update,
}: Props) {

  function updateActivity(
    id: string,
    title: string
  ) {
    update({
      activities: session.activities.map(
        (activity) =>
          activity.id === id
            ? { ...activity, title }
            : activity
      ),
    });
  }

  function addActivity() {
    if (session.activities.length >= 5) return;

    update({
      activities: [
        ...session.activities,
        createActivity(),
      ],
    });
  }

  function removeActivity(id: string) {
    if (session.activities.length <= 2) return;

    update({
      activities: session.activities.filter(
        (activity) => activity.id !== id
      ),
    });
  }

  const validActivities =
    session.activities.filter(
      (activity) => activity.title.trim()
    );

  const canContinue =
    session.objective.trim().length > 0 &&
    validActivities.length >= 2;

  function handleContinue() {
    if (!canContinue) return;

    update({
      step: "decision",
      activities: validActivities,
    });
  }

  return (
    <section className="space-y-8">

      {/* Introduction */}
      <div>
        <p className="mb-3 text-xs font-medium uppercase tracking-[0.2em] text-muted">
          01 — Direction
        </p>

        <h1 tabIndex={-1} className="text-4xl font-semibold leading-tight tracking-tighter sm:text-5xl">
          What truly matters today?
        </h1>

        <p className="mt-4 leading-relaxed text-muted">
          Before deciding what to do, decide
          what you are working toward.
        </p>
      </div>

      {/* Main objective */}
      <div>
        <label
          htmlFor="objective"
          className="field-label"
        >
          My current objective
        </label>

        <textarea
          id="objective"
          rows={3}
          maxLength={500}
          className="field resize-y"
          placeholder="Build consistent income, finish my project, improve my health..."
          value={session.objective}
          onChange={(event) =>
            update({
              objective: event.target.value,
            })
          }
        />

        <p className="mt-2 text-xs text-muted">
          Think about the result you want,
          not just the work you need to do.
        </p>
      </div>

      {/* Possible actions */}
      <div className="space-y-4">

        <div>
          <h2 className="text-lg font-semibold">
            What could you do today?
          </h2>

          <p className="mt-2 text-sm text-muted">
            List two to five possible actions.
            We will compare them in the next step.
          </p>
        </div>

        {session.activities.map(
          (activity, index) => (
            <div
              key={activity.id}
              className="flex items-center gap-3"
            >

              <span className="text-xs tabular-nums text-muted">
                0{index + 1}
              </span>

              <input
                type="text"
                aria-label={`Action ${index + 1}`}
                maxLength={200}
                className="field"
                placeholder={
                  index === 0
                    ? "Contact potential clients..."
                    : "Another possible action..."
                }
                value={activity.title}
                onChange={(event) =>
                  updateActivity(
                    activity.id,
                    event.target.value
                  )
                }
              />

              {session.activities.length > 2 && (
                <button
                  type="button"
                  aria-label={`Remove action ${index + 1}`}
                  className="rounded-lg p-2 text-muted hover:bg-accent/10"
                  onClick={() =>
                    removeActivity(activity.id)
                  }
                >
                  <X size={18} />
                </button>
              )}

            </div>
          )
        )}

        {session.activities.length < 5 && (
          <button
            type="button"
            onClick={addActivity}
            className="secondary-button"
          >
            <Plus size={16} />
            Add another action
          </button>
        )}

      </div>

      {/* Reminder */}
      <div className="rounded-xl border border-accent/15 bg-accent/5 p-5">

        <p className="mb-2 text-sm font-medium text-accent">
          A small reminder
        </p>

        <p className="text-sm leading-relaxed text-muted">
          Not everything that demands your
          attention deserves it.
        </p>

      </div>

      {/* Continue */}
      <button
        type="button"
        disabled={!canContinue}
        onClick={handleContinue}
        className="primary-button w-full"
      >
        Compare my actions
        <ArrowRight size={18} />
      </button>

      {!canContinue && (
        <p className="text-center text-xs text-muted">
          Enter an objective and at least two
          actions to continue.
        </p>
      )}

    </section>
  );
}
