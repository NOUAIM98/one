import { createTimer, type DailySession } from "./types";
import { normalizeTimer } from "./timer";

export function applySessionUpdate(previous: DailySession, updates: Partial<DailySession>, now: number): DailySession {
  const next = { ...previous, ...updates };
  const oldSelected = previous.activities.find(a => a.id === previous.selectedActivityId);
  const newSelected = next.activities.find(a => a.id === next.selectedActivityId);
  const selectedChanged = previous.selectedActivityId !== next.selectedActivityId;
  const selectedEdited = oldSelected && newSelected && oldSelected.title !== newSelected.title;
  const objectiveChanged = next.objective !== previous.objective;

  if ((next.selectedActivityId && !newSelected) || selectedEdited || objectiveChanged) {
    next.selectedActivityId = null;
    next.commitment = "";
    next.definitionOfDone = "";
  }

  if (selectedChanged || selectedEdited || objectiveChanged ||
      next.selectedActivityId !== previous.selectedActivityId ||
      next.commitment !== previous.commitment || next.definitionOfDone !== previous.definitionOfDone) {
    next.timer = createTimer(previous.timer.duration);
    next.reflection = null;
  }
  next.timer = normalizeTimer(next.timer, now);
  return next;
}
