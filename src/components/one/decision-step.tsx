
"use client";

import {
  ArrowRight,
  ArrowLeft,
  Info,
} from "lucide-react";

import {
  calculateScore,
  rankActivities,
  CRITERIA,
} from "@/lib/scoring";

import type {
  DailySession,
  ImpactCriteria,
} from "@/lib/types";

type Props = {
  session: DailySession;
  update: (data: Partial<DailySession>) => void;
};

export function DecisionStep({
  session,
  update,
}: Props) {

  function changeScore(
    id: string,
    key: keyof ImpactCriteria,
    value: number
  ) {
    update({
      activities: session.activities.map(
        (activity) =>
          activity.id === id
            ? {
                ...activity,
                criteria: {
                  ...activity.criteria,
                  [key]: value,
                },
              }
            : activity
      ),
    });
  }

  function selectActivity(id: string) {
    const activity = session.activities.find(
      (item) => item.id === id
    );

    if (!activity) return;

    if (session.selectedActivityId === id) return;

    update({
      selectedActivityId: id,
      commitment: activity.title,
      definitionOfDone: "",
      reflection: null,
    });
  }

  const ranked = rankActivities(session.activities);

  const selected = session.activities.find(
    (activity) =>
      activity.id === session.selectedActivityId
  );

  return (
    <section className="space-y-8">

      {/* Introduction */}
      <div>
        <p className="mb-3 text-xs font-medium uppercase tracking-[0.2em] text-muted">
          02 — Decision
        </p>

        <h1 tabIndex={-1} className="text-4xl font-semibold tracking-tighter sm:text-5xl">
          Choose what moves you.
        </h1>

        <p className="mt-4 leading-relaxed text-muted">
          Not all actions create the same value.
          Evaluate your options before committing
          your attention.
        </p>
      </div>

      {/* Current objective */}
      <div className="rounded-2xl border border-accent/15 bg-accent/5 p-5">
        <p className="mb-2 text-xs uppercase tracking-widest text-muted">
          Your objective
        </p>

        <p className="break-words text-lg font-medium">
          {session.objective}
        </p>
      </div>

      {/* Explanation */}
      <div className="flex items-start gap-3 text-sm leading-relaxed text-muted">
        <Info
          size={19}
          className="mt-0.5 shrink-0 text-accent"
        />

        <p>
          Rate each action from 1 to 5.
          The scores reflect your own judgment.
          You remain responsible for the final decision.
        </p>
      </div>

      {/* Activity cards */}
      <fieldset className="space-y-5">
      <legend className="sr-only">Choose one action using your own assessment</legend>
      {session.activities.map((activity, index) => {
        const score = calculateScore(activity.criteria);

        const isSelected =
          session.selectedActivityId === activity.id;

        return (
          <article
            key={activity.id}
            className={`panel space-y-4 ${
              isSelected
                ? "border-accent ring-1 ring-accent"
                : ""
            }`}
          >

            {/* Card heading */}
            <div className="flex items-start justify-between gap-4">

              <div className="min-w-0">
                <p className="mb-2 text-xs text-muted">
                  Action {index + 1}
                </p>

                <h2 className="break-words text-lg font-semibold">
                  {activity.title}
                </h2>
              </div>

              <div className="shrink-0 text-right">
                <p className="text-2xl font-semibold tabular-nums text-accent">
                  {score}
                </p>

                <p className="text-xs text-muted">
                  / 100
                </p>
              </div>

            </div>

            {/* Score progress bar */}
            <div className="h-2 overflow-hidden rounded-full bg-background">
              <div
                className="h-full rounded-full bg-accent transition-all"
                style={{
                  width: `${score}%`,
                }}
              />
            </div>

            {/* Evaluation criteria */}
            <div className="grid gap-4 sm:grid-cols-2">
            {CRITERIA.map((criterion) => (
              <div key={criterion.key}>

                <div className="mb-1 flex items-center justify-between">

                  <label
                    htmlFor={`${activity.id}-${criterion.key}`}
                    className="text-sm font-medium"
                  >
                    {criterion.label}
                  </label>

                  <span className="text-sm tabular-nums text-accent">
                    {activity.criteria[criterion.key]}/5
                  </span>

                </div>

                <p
                  id={`${activity.id}-${criterion.key}-description`}
                  className="mb-3 text-xs leading-relaxed text-muted"
                >
                  {criterion.description}
                </p>

                <input
                  id={`${activity.id}-${criterion.key}`}
                  aria-describedby={`${activity.id}-${criterion.key}-description`}
                  type="range"
                  min={1}
                  max={5}
                  step={1}
                  value={activity.criteria[criterion.key]}
                  className="w-full accent-accent"
                  onChange={(event) =>
                    changeScore(
                      activity.id,
                      criterion.key,
                      Number(event.target.value)
                    )
                  }
                />

                <div className="mt-1 flex justify-between text-[10px] text-muted">
                  <span>Low</span>
                  <span>High</span>
                </div>

              </div>
            ))}

            </div>

            {/* Select activity */}
            <label
              className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 transition-colors ${
                isSelected
                  ? "border-accent bg-accent/5"
                  : "border-border"
              }`}
            >
              <input
                type="radio"
                name="selected-activity"
                className="accent-accent"
                aria-label={`Choose action ${index + 1}: ${activity.title}`}
                checked={isSelected}
                onChange={() =>
                  selectActivity(activity.id)
                }
              />

              <span className="text-sm font-medium">
                Choose this action
              </span>
            </label>

          </article>
        );
      })}

      </fieldset>

      {/* Comparison summary */}
      <div className="panel space-y-5">

        <div>
          <p className="mb-2 text-xs uppercase tracking-widest text-muted">
            Your comparison
          </p>

          <h2 className="text-xl font-semibold">
            See the bigger picture.
          </h2>
        </div>

        {ranked.map((activity) => {
          const score = calculateScore(activity.criteria);

          return (
            <div
              key={activity.id}
              className="space-y-2"
            >
              <div className="flex justify-between gap-4">
                <span className="min-w-0 break-words text-sm font-medium">
                  {activity.title}
                </span>

                <span className="shrink-0 text-sm tabular-nums text-muted">
                  {score}/100
                </span>
              </div>

              <div className="h-2 overflow-hidden rounded-full bg-background">
                <div
                  className="h-full rounded-full bg-accent/80 transition-all"
                  style={{
                    width: `${score}%`,
                  }}
                />
              </div>
            </div>
          );
        })}

        <p className="text-xs leading-relaxed text-muted">
          The highest score is not automatically
          the right decision. Consider your
          circumstances and choose deliberately.
        </p>

      </div>

      {/* Selected action */}
      {selected && (
        <div className="rounded-2xl bg-accent/10 p-5">
          <p className="mb-2 text-xs uppercase tracking-widest text-accent">
            Your chosen action
          </p>

          <p className="break-words text-lg font-medium">
            {selected.title}
          </p>
        </div>
      )}

      {/* Navigation */}
      <button
        type="button"
        disabled={!selected}
        className="primary-button w-full"
        onClick={() =>
          update({ step: "execution" })
        }
      >
        Make my commitment
        <ArrowRight size={18} />
      </button>

      {!selected && (
        <p className="text-center text-xs text-muted">
          Choose one action before continuing.
        </p>
      )}

      <button
        type="button"
        className="secondary-button"
        onClick={() =>
          update({ step: "direction" })
        }
      >
        <ArrowLeft size={16} />
        Back to direction
      </button>

    </section>
  );
}
