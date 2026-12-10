import { createTimer, type FocusTimer } from "./types";

export function remainingSeconds(timer: FocusTimer, now: number): number {
  return timer.deadline === null
    ? timer.remaining
    : Math.min(timer.remaining, Math.max(0, Math.ceil((timer.deadline - now) / 1000)));
}

export function normalizeTimer(timer: FocusTimer, now: number): FocusTimer {
  if (timer.deadline !== null && remainingSeconds(timer, now) === 0) {
    return { ...timer, remaining: 0, deadline: null };
  }
  return timer;
}

export function startTimer(timer: FocusTimer, now: number): FocusTimer {
  const remaining = remainingSeconds(timer, now) || timer.duration * 60;
  return { ...timer, remaining, deadline: now + remaining * 1000 };
}

export function pauseTimer(timer: FocusTimer, now: number): FocusTimer {
  return { ...timer, remaining: remainingSeconds(timer, now), deadline: null };
}

export function resetTimer(timer: FocusTimer): FocusTimer {
  return createTimer(timer.duration);
}
