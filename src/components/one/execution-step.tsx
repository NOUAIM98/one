
"use client";

import {
  useEffect,
  useState,
} from "react";

import {
  ArrowLeft,
  ArrowRight,
  Play,
  Pause,
  RotateCcw,
  Target,
  CheckCircle2,
} from "lucide-react";

import {
  createTimer,
  type DailySession,
  type FocusTimer,
} from "@/lib/types";

import { normalizeTimer, remainingSeconds, startTimer, pauseTimer } from "@/lib/timer";

type Props = {
  session: DailySession;
  update: (data: Partial<DailySession>) => void;
};

const durations = [15, 25, 45, 60];

export function ExecutionStep({
  session,
  update,
}: Props) {

  // The timer now comes from shared session state.
  const timer = session.timer;

  const [now, setNow] = useState(
    () => Date.now()
  );

  // Calculate the remaining seconds.
  const remaining = remainingSeconds(timer, now);

  const isRunning =
    timer.deadline !== null &&
    remaining > 0;

  const canContinue =
    session.commitment.trim().length > 0 &&
    session.definitionOfDone.trim().length > 0;

  // Refresh the displayed countdown.
  // This does not write to localStorage every tick.
  useEffect(() => {
    if (!isRunning) return;

    const interval = window.setInterval(() => {
      setNow(Date.now());
    }, 250);

    return () => {
      window.clearInterval(interval);
    };
  }, [isRunning, timer.deadline]);

  useEffect(() => {
    if (timer.deadline === null) return;
    const normalized = normalizeTimer(timer, Date.now());
    if (normalized !== timer) update({ timer: normalized });
  }, [timer, now, update]);

  const minutes = Math.floor(remaining / 60);
  const seconds = remaining % 60;

  const formattedTime =
    `${String(minutes).padStart(2, "0")}:` +
    `${String(seconds).padStart(2, "0")}`;

  const progress = Math.min(
    100,
    Math.max(
      0,
      ((timer.duration * 60 - remaining) /
        (timer.duration * 60)) *
        100
    )
  );

  function updateTimer(next: FocusTimer, currentTime: number) {
    setNow(currentTime);

    update({
      timer: next,
    });
  }

  // Change the selected focus duration.
  function selectDuration(value: number, currentTime: number) {
    if (isRunning) return;

    updateTimer(
      createTimer(value), currentTime
    );
  }

  // Start, pause or resume.
  function toggleTimer(currentTime: number) {

    if (timer.deadline !== null) {
      updateTimer(pauseTimer(timer, currentTime), currentTime);
      return;
    }
    if (!canContinue) return;
    updateTimer(startTimer(timer, currentTime), currentTime);
  }

  // Restore the selected duration.
  function resetTimer(currentTime: number) {
    updateTimer(
      createTimer(timer.duration), currentTime
    );
  }

  return (
    <section className="space-y-8">

      {/* Introduction */}
      <div>
        <p className="mb-3 text-xs font-medium uppercase tracking-[0.2em] text-muted">
          03 — Execution
        </p>

        <h1 tabIndex={-1} className="text-4xl font-semibold tracking-tighter sm:text-5xl">
          Turn intention into action.
        </h1>

        <p className="mt-4 leading-relaxed text-muted">
          You have chosen what deserves your
          attention. Now make it specific enough
          to know when you have accomplished it.
        </p>
      </div>

      {/* Current objective */}
      <div className="flex items-start gap-4 rounded-2xl border border-accent/15 bg-accent/5 p-5">

        <Target
          size={22}
          className="mt-1 shrink-0 text-accent"
        />

        <div className="min-w-0">
          <p className="mb-2 text-xs uppercase tracking-widest text-muted">
            Your objective
          </p>

          <p className="break-words font-medium">
            {session.objective}
          </p>
        </div>

      </div>

      {/* Commitment */}
      <div>
        <label
          htmlFor="commitment"
          className="field-label"
        >
          My one meaningful action
        </label>

        <textarea
          id="commitment"
          rows={3}
          maxLength={500}
          className="field resize-y"
          disabled={isRunning}
          value={session.commitment}
          placeholder="Describe one specific action..."
          onChange={(event) =>
            update({
              commitment: event.target.value,
              reflection: null,
            })
          }
        />

        <p className="mt-2 text-xs text-muted">
          Make your action specific, realistic
          and within your control.
        </p>
      </div>

      {/* Definition of done */}
      <div>
        <label
          htmlFor="definition-of-done"
          className="field-label"
        >
          What will count as done?
        </label>

        <textarea
          id="definition-of-done"
          rows={3}
          maxLength={500}
          className="field resize-y"
          disabled={isRunning}
          value={session.definitionOfDone}
          placeholder="What tangible evidence will show that you completed this action?"
          onChange={(event) =>
            update({
              definitionOfDone: event.target.value,
              reflection: null,
            })
          }
        />

        <p className="mt-2 text-xs text-muted">
          Define a result you can demonstrate,
          rather than simply a number of hours
          spent working.
        </p>
      </div>

      {/* Focus timer */}
      <div className="panel space-y-6 text-center">

        <div>
          <p className="mb-2 text-xs uppercase tracking-widest text-muted">
            Optional focus session
          </p>

          <h2 className="text-xl font-semibold">
            Give one action your attention.
          </h2>
        </div>

        {/* Duration selection */}
        <div className="flex flex-wrap justify-center gap-2">

          {durations.map((value) => (
            <button
              key={value}
              type="button"
              disabled={isRunning}
              aria-pressed={
                timer.duration === value
              }
              onClick={() =>
                selectDuration(value, Date.now())
              }
              className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                timer.duration === value
                  ? "bg-accent text-white"
                  : "bg-background text-muted hover:text-accent"
              }`}
            >
              {value}m
            </button>
          ))}

        </div>

        {/* Countdown */}
        <div className="py-4">

          <p
            role="timer"
            aria-label="Remaining focus time"
            className="text-6xl font-semibold tabular-nums tracking-tighter sm:text-8xl"
          >
            {formattedTime}
          </p>

          <p
            role="status"
            className="mt-4 text-sm text-muted"
          >
            {remaining === 0
              ? "Your focus session is complete."
              : isRunning
                ? "Stay present. Focus on your commitment."
                : remaining < timer.duration * 60
                  ? "Your focus session is paused."
                  : "Ready when you are."}
          </p>

        </div>

        {/* Progress bar */}
        <div
          role="progressbar"
          aria-label="Focus session progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(progress)}
          className="h-1.5 overflow-hidden rounded-full bg-background"
        >
          <div
            className="h-full rounded-full bg-accent"
            style={{
              width: `${progress}%`,
            }}
          />
        </div>

        {/* Timer controls */}
        <div className="flex flex-wrap justify-center gap-3">

          <button
            type="button"
            disabled={!canContinue && !isRunning}
            onClick={() => toggleTimer(Date.now())}
            className="primary-button"
          >
            {isRunning ? (
              <Pause size={18} />
            ) : (
              <Play size={18} />
            )}

            {isRunning
              ? "Pause"
              : remaining > 0 &&
                  remaining < timer.duration * 60
                ? "Resume focus"
                : "Start focus"}
          </button>

          <button
            type="button"
            aria-label="Reset timer"
            onClick={() => resetTimer(Date.now())}
            className="secondary-button"
          >
            <RotateCcw size={18} />
          </button>

        </div>

        {!canContinue && (
          <p className="text-xs text-muted">
            Define your commitment and its
            completion criteria before starting.
          </p>
        )}

        {remaining === 0 && (
          <div className="flex items-center justify-center gap-2 text-sm text-accent">

            <CheckCircle2 size={18} />

            Focus session completed.

          </div>
        )}

        <p className="border-t border-border pt-5 text-xs leading-relaxed text-muted">
          Close unnecessary tabs. Silence
          distractions. Return when you have
          made meaningful progress.
        </p>

      </div>

      {/* Continue */}
      <button
        type="button"
        disabled={!canContinue || isRunning}
        className="primary-button w-full"
        onClick={() =>
          update({ step: "reflection" })
        }
      >
        Reflect on my results
        <ArrowRight size={18} />
      </button>

      <p className="text-center text-xs text-muted">
        {isRunning ? "Pause the timer before editing your action or moving between steps. " : ""}
        The focus timer is optional.
        You can reflect without using it.
      </p>

      {/* Back navigation */}
      <button
        type="button"
        disabled={isRunning}
        className="secondary-button"
        onClick={() =>
          update({ step: "decision" })
        }
      >
        <ArrowLeft size={16} />
        Back to decision
      </button>

    </section>
  );
}
