
"use client";

import { useState } from "react";
import Link from "next/link";

import {
  CheckCircle2,
  Compass,
  BookOpen,
  Download,
  RotateCcw,
  ArrowLeft,
} from "lucide-react";

import type {
  DailySession,
  Outcome,
} from "@/lib/types";

type Props = {
  session: DailySession;
  onReset: () => void;
  onEdit: () => void;
};

const outcomeContent: Record<
  Outcome,
  {
    title: string;
    description: string;
    label: string;
  }
> = {
  completed: {
    title: "You made today count.",
    description:
      "You turned a deliberate intention into a completed action.",
    label: "Commitment completed",
  },

  partial: {
    title: "Progress is still progress.",
    description:
      "You moved forward. Take what you learned into your next action.",
    label: "Partial progress",
  },

  "not-completed": {
    title: "Learn. Adjust. Try again.",
    description:
      "Understanding what prevented progress helps you make a better decision next time.",
    label: "Commitment not completed",
  },
};

export function CompletionStep({
  session,
  onReset,
  onEdit,
}: Props) {

  const [confirmReset, setConfirmReset] =
    useState(false);

  const reflection = session.reflection;

  // A completed session must have
  // a valid, explicitly selected outcome.
  if (
    !reflection ||
    reflection.outcome === null
  ) {
    return (
      <section className="panel space-y-4">

        <h1 tabIndex={-1} className="text-xl font-semibold">
          Your reflection is incomplete.
        </h1>

        <p className="text-sm leading-relaxed text-muted">
          Return to your reflection and select
          the outcome of your commitment.
        </p>

        <button
          type="button"
          className="secondary-button"
          onClick={onEdit}
        >
          Return to reflection
        </button>

      </section>
    );
  }

  const content =
    outcomeContent[reflection.outcome];

  const ResultIcon =
    reflection.outcome === "completed"
      ? CheckCircle2
      : reflection.outcome === "partial"
        ? Compass
        : BookOpen;

  function downloadReflection() {

    const currentReflection =
      session.reflection;

    if (
      !currentReflection ||
      currentReflection.outcome === null
    ) {
      return;
    }

    // Use an unambiguous date format.
    const formattedDate =
      new Intl.DateTimeFormat("en-GB", {
        day: "numeric",
        month: "long",
        year: "numeric",
      }).format(
        new Date(session.date)
      );

    const text = [
      "ONE — Make today count",
      "",
      `Session started: ${formattedDate}`,
      "",
      "MY OBJECTIVE",
      session.objective,
      "",
      "MY COMMITMENT",
      session.commitment,
      "",
      "DEFINITION OF DONE",
      session.definitionOfDone,
      "",
      "OUTCOME",
      content.label,
      "",
      "EVIDENCE OF PROGRESS",
      currentReflection.evidence,
      "",
      "LESSON LEARNED",
      currentReflection.lesson,
      "",
      "One objective. One action. One meaningful result.",
    ].join("\n");

    const blob = new Blob([text], {
      type: "text/plain;charset=utf-8",
    });

    const url = URL.createObjectURL(blob);

    const anchor =
      document.createElement("a");

    anchor.href = url;

    // Use the local calendar date
    // for the downloaded filename.
    const sessionDate =
      new Date(session.date);

    const localDate = [
      sessionDate.getFullYear(),
      String(
        sessionDate.getMonth() + 1
      ).padStart(2, "0"),
      String(
        sessionDate.getDate()
      ).padStart(2, "0"),
    ].join("-");

    anchor.download =
      `one-reflection-${localDate}.txt`;

    document.body.appendChild(anchor);

    anchor.click();
    anchor.remove();

    window.setTimeout(() => {
      URL.revokeObjectURL(url);
    }, 1000);

  }

  return (
    <section className="space-y-8">

      {/* Completion heading */}
      <div className="py-8 text-center">

        <div className="relative mx-auto mb-8 flex h-28 w-28 items-center justify-center">

          <div className="absolute inset-0 rounded-full border border-accent/15" />

          <div className="absolute inset-3 rounded-full border border-accent/25" />

          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-accent/10">

            <ResultIcon
              size={32}
              strokeWidth={1.5}
              aria-hidden="true"
              className="text-accent"
            />

          </div>

        </div>

        <p className="mb-4 text-xs uppercase tracking-[0.2em] text-muted">
          Reflection complete
        </p>

        <h1 tabIndex={-1} className="text-4xl font-semibold tracking-tighter sm:text-5xl">
          {content.title}
        </h1>

        <p className="mx-auto mt-4 max-w-md leading-relaxed text-muted">
          {content.description}
        </p>

      </div>

      {/* Results card */}
      <article
        aria-label="Session results"
        className="panel space-y-6"
      >

        <div className="flex flex-wrap items-center justify-between gap-3">

          <span className="text-2xl font-bold tracking-tighter">
            one.
          </span>

          <span className="rounded-full bg-accent/10 px-3 py-1 text-xs font-medium text-accent">
            {content.label}
          </span>

        </div>

        {/* Objective */}
        <div className="border-t border-border pt-5">

          <p className="mb-2 text-xs uppercase tracking-widest text-muted">
            My objective
          </p>

          <p className="whitespace-pre-wrap break-words font-medium">
            {session.objective}
          </p>

        </div>

        {/* Commitment */}
        <div className="border-t border-border pt-5">

          <p className="mb-2 text-xs uppercase tracking-widest text-muted">
            My commitment
          </p>

          <p className="whitespace-pre-wrap break-words text-lg font-semibold text-accent">
            {session.commitment}
          </p>

        </div>

        {/* Definition of done */}
        <div className="border-t border-border pt-5">

          <p className="mb-2 text-xs uppercase tracking-widest text-muted">
            Definition of done
          </p>

          <p className="whitespace-pre-wrap break-words leading-relaxed">
            {session.definitionOfDone}
          </p>

        </div>

        {/* Evidence */}
        <div className="border-t border-border pt-5">

          <p className="mb-2 text-xs uppercase tracking-widest text-muted">
            Evidence of progress
          </p>

          <p className="whitespace-pre-wrap break-words leading-relaxed">
            {reflection.evidence}
          </p>

        </div>

        {/* Lesson */}
        <div className="border-t border-border pt-5">

          <p className="mb-2 text-xs uppercase tracking-widest text-muted">
            Lesson learned
          </p>

          <p className="whitespace-pre-wrap break-words leading-relaxed">
            {reflection.lesson}
          </p>

        </div>

        {/* Product philosophy */}
        <div className="rounded-xl bg-accent/5 p-4 text-center text-sm font-medium text-accent">
          One objective. One action.
          One meaningful result.
        </div>

      </article>

      {/* Session actions */}
      <div className="space-y-3">

        <button
          type="button"
          onClick={downloadReflection}
          className="primary-button w-full"
        >
          <Download
            size={18}
            aria-hidden="true"
          />
          Save my reflection
        </button>

        <button
          type="button"
          onClick={onEdit}
          className="secondary-button w-full"
        >
          <ArrowLeft
            size={16}
            aria-hidden="true"
          />
          Edit my reflection
        </button>

        <button
          type="button"
          aria-expanded={confirmReset}
          aria-controls="reset-confirmation"
          onClick={() =>
            setConfirmReset(true)
          }
          className="secondary-button w-full"
        >
          <RotateCcw
            size={16}
            aria-hidden="true"
          />
          Start a new session
        </button>

      </div>

      {/* Reset confirmation */}
      {confirmReset && (

        <div
          id="reset-confirmation"
          role="group"
          aria-labelledby="reset-heading"
          className="panel space-y-4"
        >

          <h2
            id="reset-heading"
            className="font-semibold"
          >
            Start a new session?
          </h2>

          <p className="text-sm leading-relaxed text-muted">
            Your current session will be replaced.
            Save your reflection first if you want
            to keep a copy.
          </p>

          <div className="flex flex-wrap gap-3">

            <button
              type="button"
              className="secondary-button"
              onClick={() =>
                setConfirmReset(false)
              }
            >
              Cancel
            </button>

            <button
              type="button"
              className="primary-button"
              onClick={() => {
                setConfirmReset(false);
                onReset();
              }}
            >
              Start new
            </button>

          </div>

        </div>

      )}

      {/* Closing message */}
      <p className="text-center text-xs leading-relaxed text-muted">
        Your progress matters more than the time
        you spend inside this application.
      </p>

      {/* Home navigation */}
      <div className="text-center">

        <Link
          href="/"
          className="text-sm text-muted underline underline-offset-4 hover:text-accent"
        >
          Return home
        </Link>

      </div>

    </section>
  );
}
