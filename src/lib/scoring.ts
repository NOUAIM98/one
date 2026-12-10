
import type {
  Activity,
  ImpactCriteria,
} from "@/lib/types";

export const CRITERIA: {
  key: keyof ImpactCriteria;
  label: string;
  description: string;
}[] = [
  {
    key: "alignment",
    label: "Alignment",
    description:
      "Does this directly support my current objective?",
  },
  {
    key: "impact",
    label: "Impact",
    description:
      "Would completing this make a meaningful difference?",
  },
  {
    key: "control",
    label: "Control",
    description:
      "Can I accomplish this through my own actions?",
  },
  {
    key: "evidence",
    label: "Evidence",
    description:
      "Can I demonstrate that I completed it?",
  },
];

export function calculateScore(
  criteria: ImpactCriteria
): number {
  const values = CRITERIA.map(({ key }) => criteria[key]);
  if (values.some(value => !Number.isFinite(value))) {
    throw new RangeError("Ratings must be finite numbers.");
  }

  const total = values.reduce(
    (sum, value) =>
      sum + Math.min(5, Math.max(1, value)),
    0
  );

  return Math.round((total / 20) * 100);
}

export function rankActivities(
  activities: Activity[]
): Activity[] {
  return [...activities].sort(
    (a, b) =>
      calculateScore(b.criteria) -
      calculateScore(a.criteria)
  );
}
