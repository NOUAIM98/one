
export type Step =
  | "direction"
  | "decision"
  | "execution"
  | "reflection"
  | "completed";

export type ImpactCriteria = {
  alignment: number;
  impact: number;
  control: number;
  evidence: number;
};

export type Activity = {
  id: string;
  title: string;
  criteria: ImpactCriteria;
};

export type Outcome =
  | "completed"
  | "partial"
  | "not-completed";

export type Reflection = {
  outcome: Outcome | null;
  evidence: string;
  lesson: string;
};

export type FocusTimer = {
  duration: number;
  remaining: number;
  deadline: number | null;
};

export type DailySession = {
  id: string;
  date: string;
  step: Step;

  objective: string;
  activities: Activity[];

  selectedActivityId: string | null;
  commitment: string;
  definitionOfDone: string;

  reflection: Reflection | null;
  timer: FocusTimer;
};

export function createActivity(): Activity {
  return {
    id: crypto.randomUUID(),
    title: "",
    criteria: {
      alignment: 3,
      impact: 3,
      control: 3,
      evidence: 3,
    },
  };
}

export function createTimer(
  duration = 25
): FocusTimer {
  return {
    duration,
    remaining: duration * 60,
    deadline: null,
  };
}

export function createSession(): DailySession {
  return {
    id: crypto.randomUUID(),
    date: new Date().toISOString(),
    step: "direction",

    objective: "",

    activities: [
      createActivity(),
      createActivity(),
    ],

    selectedActivityId: null,
    commitment: "",
    definitionOfDone: "",

    reflection: null,
    timer: createTimer(),
  };
}
