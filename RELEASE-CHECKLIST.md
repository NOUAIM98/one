# ONE release checklist

Target submission: **14 December 2026**. No submission or deployment has been performed.

## Before public deployment approval

- [x] Preserve existing architecture and product identity; no auth, database, external tracking or AI service.
- [x] TypeScript, ESLint, unit tests, production build and Chrome production browser suite pass locally.
- [x] Verify scoring, draft reflection, deliberate outcomes, export, reset confirmation, timer expiration/recovery, corrupt/blocked storage, retries and cross-tab conflicts.
- [x] Check six viewport widths and automated accessibility through every workflow screen.
- [x] Fresh lockfile installation check (isolated folder; scripts disabled).
- [x] Review dependencies: runtime clear; remaining development advisories documented.
- [x] Document privacy, commands, recovery and deployment requirements.
- [ ] Owner reviews visual design, copy and the workflow with real personal data.
- [ ] Human screen-reader, zoom, physical phone/touch and Safari/Firefox checks.
- [ ] Recheck audit findings and decide whether development-only risk is acceptable.
- [ ] Decide intended Git repository boundary (project is untracked within the user's parent repository).
- [ ] Explicit owner approval before any commit, push or deployment.

## Once deployment is approved

- [ ] Deploy from reviewed source and lockfile over HTTPS; no host-level login gate.
- [ ] Smoke test the public URL in a clean browser without registration or installation.
- [ ] Check persistence at the public origin, metadata/icon, text download and mobile layout.
- [ ] Confirm no exposed secrets, analytics, console/hydration errors or dev indicators.
- [ ] Record the final public link and release revision. Share only after owner approval.

## Suggested unscripted demonstration, under three minutes

Use a small, truthful objective and two contrasting actions; keep personal data out of the recording.

| Approximate time | Demonstrate |
| --- | --- |
| 0:00-0:20 | Explain the personal problem: a busy day without a tangible result. Open the public landing page. |
| 0:20-0:50 | Enter one objective and two possible actions. |
| 0:50-1:20 | Show the four criteria, change a rating, and explain that scores are your judgment. Deliberately choose one action. |
| 1:20-1:45 | Define the measurable result; briefly start and pause the optional timer. |
| 1:45-2:20 | Choose an honest outcome and record evidence plus one lesson. |
| 2:20-2:45 | Show the summary, download it, and refresh to demonstrate local persistence. |
| 2:45-2:55 | Connect the result to human agency: one objective, one action, one meaningful result. |

Speak naturally; this is an order of demonstrations, not a word-for-word script. Do not wait for a real focus session during the video or imply that a demonstration proves work was completed.
