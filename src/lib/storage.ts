
import type {
  DailySession,
  Activity,
  FocusTimer,
  Reflection,
} from "@/lib/types";

export const STORAGE_KEY = "one-session-v1";

const VALID_STEPS = [
  "direction",
  "decision",
  "execution",
  "reflection",
  "completed",
];

const VALID_OUTCOMES = [
  "completed",
  "partial",
  "not-completed",
];

const VALID_DURATIONS = [15, 25, 45, 60];

function isObject(
  value: unknown
): value is Record<string, unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value)
  );
}

function isString(
  value: unknown
): value is string {
  return typeof value === "string";
}

function isRating(
  value: unknown
): value is number {
  return (
    typeof value === "number" &&
    Number.isInteger(value) &&
    value >= 1 &&
    value <= 5
  );
}

// Validate individual activities.
function isValidActivity(
  value: unknown
): value is Activity {
  if (!isObject(value)) {
    return false;
  }

  if (
    (!isString(value.id) || !value.id.trim()) ||
    !isString(value.title) ||
    !isObject(value.criteria)
  ) {
    return false;
  }

  return (
    isRating(value.criteria.alignment) &&
    isRating(value.criteria.impact) &&
    isRating(value.criteria.control) &&
    isRating(value.criteria.evidence)
  );
}

// Validate the persistent timer.
function isValidTimer(
  value: unknown
): value is FocusTimer {
  if (!isObject(value)) {
    return false;
  }

  if (
    typeof value.duration !== "number" ||
    !VALID_DURATIONS.includes(value.duration)
  ) {
    return false;
  }

  if (
    typeof value.remaining !== "number" ||
    !Number.isInteger(value.remaining) ||
    value.remaining < 0 ||
    value.remaining > value.duration * 60
  ) {
    return false;
  }

  return (
    value.deadline === null ||
    (
      typeof value.deadline === "number" &&
      Number.isFinite(value.deadline) &&
      value.deadline > 0
    )
  );
}

// Validate a reflection draft or final reflection.
function isValidReflection(
  value: unknown
): value is Reflection {
  if (!isObject(value)) {
    return false;
  }

  const validOutcome =
    value.outcome === null ||
    (
      isString(value.outcome) &&
      VALID_OUTCOMES.includes(value.outcome)
    );

  return (
    validOutcome &&
    isString(value.evidence) &&
    isString(value.lesson)
  );
}

// Validate the complete session.
export function isValidSession(
  value: unknown
): value is DailySession {
  if (!isObject(value)) {
    return false;
  }

  if (
    (!isString(value.id) || !value.id.trim()) ||
    !isString(value.date) ||
    !Number.isFinite(Date.parse(value.date)) ||
    !isString(value.step) ||
    !VALID_STEPS.includes(value.step) ||
    !isString(value.objective) ||
    !isString(value.commitment) ||
    !isString(value.definitionOfDone)
  ) {
    return false;
  }

  const activities = value.activities;

  if (
    !Array.isArray(activities) ||
    activities.length < 2 ||
    activities.length > 5 ||
    !activities.every(isValidActivity)
  ) {
    return false;
  }

  // Prevent duplicate activity identifiers.
  if (
    new Set(
      activities.map(
        (activity) => activity.id
      )
    ).size !== activities.length
  ) {
    return false;
  }

  // Ensure the selected activity exists.
  if (
    value.selectedActivityId !== null &&
    (
      !isString(value.selectedActivityId) ||
      !activities.some(
        (activity) =>
          activity.id === value.selectedActivityId
      )
    )
  ) {
    return false;
  }

  // Validate the reflection when present.
  if (
    value.reflection !== null &&
    !isValidReflection(value.reflection)
  ) {
    return false;
  }

  // Validate timer state.
  if (!isValidTimer(value.timer)) {
    return false;
  }

  // All stages after Direction require
  // a valid objective and non-empty activities.
  if (value.step !== "direction") {
    if (
      !value.objective.trim() ||
      activities.some(
        (activity) => !activity.title.trim()
      )
    ) {
      return false;
    }
  }

  // Execution and later stages require
  // a selected activity.
  if (
    value.step === "execution" ||
    value.step === "reflection" ||
    value.step === "completed"
  ) {
    if (value.selectedActivityId === null) {
      return false;
    }
  }

  // Reflection requires a defined commitment.
  if (
    value.step === "reflection" ||
    value.step === "completed"
  ) {
    if (
      !value.commitment.trim() ||
      !value.definitionOfDone.trim()
    ) {
      return false;
    }
  }

  // Completed sessions require an explicit
  // outcome, evidence and a lesson.
  if (value.step === "completed") {
    if (
      !isValidReflection(value.reflection) ||
      value.reflection.outcome === null ||
      !value.reflection.evidence.trim() ||
      !value.reflection.lesson.trim()
    ) {
      return false;
    }
  }

  return true;
}

// Load the saved browser session.
export function loadSession():
  DailySession | null {

  const raw = localStorage.getItem(
    STORAGE_KEY
  );

  if (raw === null) {
    return null;
  }

  return parseSession(raw);
}

export function parseSession(raw: string): DailySession {
  const parsed: unknown = JSON.parse(raw);

  if (!isValidSession(parsed)) {
    throw new Error(
      "The saved session is invalid."
    );
  }

  return parsed;
}

// Save the complete session.
export function saveSession(
  session: DailySession
): void {

  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(session)
  );
}
