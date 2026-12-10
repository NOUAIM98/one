
"use client";

import { useEffect } from "react";
import Link from "next/link";

import {
  ArrowRight,
  AlertCircle,
} from "lucide-react";

import type { Step } from "@/lib/types";

import {
  useDailySession,
} from "@/hooks/use-daily-session";

import { DirectionStep } from "./direction-step";
import { DecisionStep } from "./decision-step";
import { ExecutionStep } from "./execution-step";
import { ReflectionStep } from "./reflection-step";
import { CompletionStep } from "./completion-step";

const steps: {
  key: Step;
  title: string;
}[] = [
  { key: "direction", title: "Direction" },
  { key: "decision", title: "Decision" },
  { key: "execution", title: "Execution" },
  { key: "reflection", title: "Reflection" },
];

export function DailyFlow() {
  const {
    session,
    ready,
    isSaving,
    storageError,
    updateSession,
    startSession,
    retrySave, reloadSaved, downloadBackup, conflict, recovery,
  } = useDailySession();

  const currentStep = session?.step;
  const sessionId = session?.id;

  // Return to the top when changing steps.
  useEffect(() => {
    document.querySelector("h1")?.focus();
    window.scrollTo({
      top: 0,
      behavior: "auto",
    });
  }, [currentStep, sessionId]);

  const currentIndex = session
    ? session.step === "completed"
      ? steps.length
      : steps.findIndex(
          (step) => step.key === session.step
        )
    : 0;

  return (
    <main className="mx-auto min-h-screen max-w-2xl px-5 pb-16 sm:px-8">

      {/* Header */}
      <header className="flex items-center justify-between py-8">

        <Link
          href="/"
          className="text-3xl font-bold tracking-tighter"
        >
          one<span className="text-[#718a69]">.</span>
        </Link>

        <span className="text-xs text-muted">
          Make today count.
        </span>

      </header>

      {/* Storage warning */}
      {storageError && (
        <div
          role="alert"
          className="mb-6 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900"
        >
          <AlertCircle
            size={20}
            className="shrink-0"
          />

          <div className="space-y-3">
            <p>{storageError}</p>
            <div className="flex flex-wrap gap-2">
              <button type="button" className="secondary-button" onClick={recovery || conflict ? reloadSaved : retrySave}>
                {recovery ? "Retry reading" : conflict ? "Load saved version" : "Retry saving"}
              </button>
              <button type="button" className="secondary-button" onClick={downloadBackup}>Download backup</button>
            </div>
          </div>
        </div>
      )}

      {/* Loading the previous session */}
      {!ready ? (

        <section
          role="status"
          className="py-20 text-center"
        >
          <p className="text-sm text-muted">
            Preparing your space...
          </p>
        </section>

      ) : !session ? (

        <section className="space-y-6 py-16 text-center">

          <p className="text-xs uppercase tracking-widest text-muted">
            A moment for yourself
          </p>

          <h1 className="text-5xl font-semibold tracking-tighter">
            Make today meaningful.
          </h1>

          <p className="leading-relaxed text-muted">
            Take a moment to choose what deserves
            your attention today.
          </p>

          <button
            type="button"
            className="primary-button"
            onClick={startSession}
          >
            Begin my session
            <ArrowRight size={18} />
          </button>

        </section>

      ) : (

        <>

          {/* Local storage status */}
          {!storageError && (
            <p className="mb-5 text-right text-xs text-muted">
              {isSaving ? "Saving on this device..." : "Saved on this device"}
            </p>
          )}

          {/* Progress indicator */}
          <nav
            aria-label="Session progress"
            className="mb-12 mt-3 grid grid-cols-4 gap-3"
          >

            {steps.map((step, index) => (
              <div
                key={step.key}
                aria-current={
                  currentIndex === index
                    ? "step"
                    : undefined
                }
              >

                <div
                  className={`h-1 rounded-full ${
                    index <= currentIndex
                      ? "bg-accent"
                      : "bg-border"
                  }`}
                />

                <p
                  className={`mt-3 text-xs ${
                    currentIndex === index
                      ? "font-medium text-accent"
                      : "text-muted"
                  }`}
                >
                  {step.title}
                </p>

              </div>
            ))}

          </nav>

          {session.step !== "completed" && (
            <div className="mb-6 text-right">
              <button type="button" className="secondary-button" onClick={() => {
                if (window.confirm("Restart this session? Your current objective, actions, timer and reflection will be replaced.")) startSession();
              }}>Restart session</button>
            </div>
          )}

          {/* Direction */}
          {session.step === "direction" && (
            <DirectionStep
              session={session}
              update={updateSession}
            />
          )}

          {/* Decision */}
          {session.step === "decision" && (
            <DecisionStep
              session={session}
              update={updateSession}
            />
          )}

          {/* Execution */}
          {session.step === "execution" && (
            <ExecutionStep
              session={session}
              update={updateSession}
            />
          )}

          {/* Reflection */}
          {session.step === "reflection" && (
            <ReflectionStep
              session={session}
              update={updateSession}
            />
          )}

          {/* Completed session */}
          {session.step === "completed" && (
            <CompletionStep
              session={session}
              onReset={startSession}
              onEdit={() =>
                updateSession({
                  step: "reflection",
                })
              }
            />
          )}

        </>

      )}

      {/* Footer */}
      <footer className="mt-14 space-y-2 border-t border-border pt-6 text-center text-xs text-muted">
        <p>
          Your attention belongs to you.
        </p>

        <p>
          Your session is stored locally
          in your browser.
        </p>
      </footer>

    </main>
  );
}
