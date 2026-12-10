# ONE - local release review report

Verified **10 December 2026**, Windows, Node **22.18.0**, npm. Target submission **14 December 2026**. No commit, push, publication, deployment or challenge submission was performed.

## A. Initial audit

Already implemented: minimalist landing page; all six workflow screens; two-to-five activities; four equal-weight ratings and stable nonmutating ranking; deliberate single selection; commitment and measurable completion criteria; absolute-deadline optional timer with 15/25/45/60-minute choices; localStorage v1 validation and basic persistence; explicit reflection outcomes, trimmed evidence/lesson validation, counters; completed summary, editable reflection and local text export.

Baseline `npm run typecheck` and `npm run build` passed. `typecheck` already existed. `test` was a placeholder; lint, unit/browser test tooling, README and release instructions were missing. Landing metadata and product icon were absent. Existing dependencies were Next 16.5.1, React/React DOM 19.3.1, Lucide 1.89.0, TypeScript 7.0.2, Tailwind 4.3.5 and PostCSS 8.5.34; runtime versions were preserved.

Discovered defects: expired timers could retain deadlines; restoration did not normalize expired state; no unfinished-session restart; no failed-write retry; unreadable data could be overwritten without a dedicated recovery choice; returning from unchanged Direction cleared selection/commitment/reflection; selected-action title edits could retain a stale commitment; no cross-tab conflict handling; score computation accepted nonfinite numbers; empty identifiers passed storage validation. A later regression exposed JSON `null` as an incompatible-data case and asynchronous queued-save hazards, both corrected.

Read AGENTS.md and installed Next installation, server/client-component, metadata and ESLint guides before coding. Applied Karpathy and React best-practices skills. No application reconstruction or architecture replacement.

Git initially failed inside the filesystem sandbox. Read-only inspection with optional Git writes disabled later confirmed the repository root is **C:/Users/mnela** and the entire `homo` folder is **untracked**. No tracked project baseline exists to diff against. Existing files were inspected and preserved; the table below records this task's edits. Nothing is staged. Generated build, dependency, test, local audit and compiler-cache files are ignored.

## B. Implementation summary

- Added pure timer transitions and normalization; UI uses absolute time and local display ticks. Only transitions/expiration are persisted. Running timers survive refresh/close; paused timers preserve remaining seconds. Zero never becomes negative, and expiration clears the deadline.
- Centralized dependent-data invalidation. Unchanged navigation, unrelated action edits and rating changes retain work. Changed objective, selection, selected action, commitment or completion criteria clear unrelated timer/reflection data.
- Kept the latest in-memory session in a ref; restore happens after hydration. Saving distinguishes pending/saved/failed/conflicting states. Failed writes can retry without clearing memory.
- Preserve invalid/incompatible saved bytes until confirmed replacement. Provide raw/current-session JSON backup and retry reading. Browser-blocked storage permits the workflow in memory with a warning.
- Web Locks serialize read/compare/write on supported secure origins. Compare with the last observed saved value, warn on storage events, and never overwrite an external version silently. Discard queued writes for superseded/restored sessions. An older-browser fallback performs synchronous compare-before-write; simultaneous-write atomicity is limited there.
- Added confirmed restart to all unfinished stages, preserving existing completed download/edit/new-session controls. Fresh sessions get new IDs and default timer/reflection data.
- Preserved reflection guidance, explicit outcome judgment, limits/counters, local dated export and existing v1 sessions. No outcome inference or data transmission.
- Made Decision criteria two columns on wider screens, kept explanations visible, added a selection fieldset and distinct radio labels. Added workflow-heading focus, longer-content wrapping, touch-height range inputs, metadata and a small local brand icon. Existing colors, layout direction, reduced-motion and focus styles remain.
- Added compatible static/unit/browser/accessibility tooling. Next's documented native TypeScript 7 plus compiler-API v6 alias arrangement preserves the native compiler while allowing ESLint.

## C. Changed files

Paths are relative to this project. No source files were removed. Generated `.next`/compiler caches and ignored QA output are not source deliverables.

| File | Change and purpose |
| --- | --- |
| `.gitignore` | Created; exclude dependencies, builds, environment files, local verification output and caches. |
| `package.json` | Added real lint/test/e2e commands, description and compatible development tools/compiler aliases. |
| `package-lock.json` | Updated reproducible npm dependency graph. |
| `eslint.config.mjs` | Created; Next 16.5.1 vitals/TypeScript rules, with generated-output ignores. No rules disabled. |
| `vitest.config.ts` | Created; source alias and focused Node unit-test discovery. |
| `playwright.config.ts` | Created; isolated Chrome tests against an automatically managed production server on port 3100. |
| `postcss.config.mjs` | Named the existing exported configuration to satisfy lint; same plugins. |
| `tsconfig.json` | Exclude the ignored temporary clean-install verification folder; existing compiler checks preserved. |
| `src/app/globals.css` | Long-content wrapping and touch-friendly rating/radio controls. |
| `src/app/layout.tsx` | Product title and description. |
| `src/app/icon.svg` | Created; local product favicon. |
| `src/app/page.tsx` | Escaped existing apostrophe for JSX lint; visible copy/design preserved. |
| `src/components/one/daily-flow.tsx` | Storage/recovery controls and save status; confirmed unfinished restart; heading focus on stage changes. |
| `src/components/one/direction-step.tsx` | Preserve valid downstream work on unchanged continuation; focusable heading. |
| `src/components/one/decision-step.tsx` | Compact wider-screen criteria, grouped selection semantics and unique radio labels; focusable heading. |
| `src/components/one/execution-step.tsx` | Shared timer math/transition functions, live expiration normalization and running-navigation explanation; focusable heading. |
| `src/components/one/reflection-step.tsx` | Focusable workflow heading; existing reflection behavior retained and verified. |
| `src/components/one/completion-step.tsx` | Focusable headings; existing export/edit/new-session behavior retained and verified. |
| `src/hooks/use-daily-session.ts` | Reliable hydration/restore/save/retry, recoverable invalid data, backup, cross-tab coordination and obsolete-save protection. |
| `src/lib/scoring.ts` | Score exactly the four criteria; reject nonfinite input and preserve finite bounds clamping. |
| `src/lib/storage.ts` | Reject empty IDs; extracted testable parse/validation entry point. Existing v1 schema retained. |
| `src/lib/session.ts` | Created; pure dependent-state invalidation. |
| `src/lib/timer.ts` | Created; pure start/pause/resume/reset/remaining/expiration helpers with controlled timestamps. |
| `tests/core.test.ts` | Created; 49 scoring, initialization, validation, timer and session regression tests. |
| `tests/e2e/workflow.spec.ts` | Created; 24 production browser integration/viewport/accessibility/recovery tests. |
| `README.md` | Created; product, architecture, commands, local privacy/storage, limitations, deployment and manual QA. |
| `RELEASE-CHECKLIST.md` | Created; owner/public-release gates and under-three-minute unscripted demonstration sequence. |
| `RELEASE-REPORT.md` | Created; this audit, changed-file inventory, verification evidence and review instructions. |

`src/lib/types.ts`, `src/app/today/page.tsx`, AGENTS.md, `.vscode/settings.json` and existing Next environment declarations were preserved. No secret/environment configuration was added. A targeted source/config secret-pattern scan found no matches; this is not a claim of a full forensic secret audit.

## D. Verification results

Final checks ran after application changes. Earlier failures were repaired; none are reported as passes below until rerun successfully.

| Command/check | Exit | Actual result and evidence |
| --- | --- | --- |
| `npm run typecheck` | 0 | Native TypeScript compilation succeeds, including tests/configs. |
| `npm run lint` | 0 | Next vitals and TypeScript ESLint rules pass without warnings. |
| `npm run test` | 0 | Vitest 5.1.2: **49 passed, 0 failed**, one test file. Latest run duration 389 ms. |
| `npm run build` | 0 | Next 16.5.1 production build succeeds; static `/`, `/today`, `/_not-found`, `/icon.svg`. Last application build: compiled 745 ms; static pages 5/5. |
| `npm run test:e2e` | 0 | **24 passed, 0 failed**, Chrome, production build, **43.4 s**. `test-results/.last-run.json` reports passed and no failed tests. |
| `npm run start -- --hostname 127.0.0.1 --port 3000` | Running successfully | Ready in 358 ms during smoke check; HTTP `/`, `/today`, `/icon.svg` all **200**. Final review server uses the same command. |
| Node HTTP production smoke | 0 | Verified all three responses and correct landing title; no dev portal marker in returned HTML. Full browser workflow also records zero console/page errors, including hydration errors. |
| `npm ci --ignore-scripts --prefix .local/install-check ...` | 0 | Fresh isolated lockfile install: **396 packages added**, 403 audited; working dependencies untouched. Install scripts intentionally disabled in this extra check. Temporary copy removed afterwards. |
| `npm audit --omit=dev ...` | 0 | **0 production vulnerabilities** at verification. |
| `npm audit ...` | 1 | **7 moderate development-only entries**, no high/critical. See dependency notes below and ignored `.local/audit-final.json`. |
| Project-scoped Git inspection | 0 | Parent repository root confirmed; project untracked, no staged files. Build/dependency/test/cache ignores explicitly checked. |

Tool/environment notes: the first attempt to install matching lint tools used stale registry metadata and then encountered TLS certificate failures. Fresh metadata plus the existing Windows antivirus root supplied to that process fixed downloads with TLS verification intact. No machine trust store or npm global configuration was changed. The first selected Vitest 3 runner had critical development advisories and was replaced by patched Vitest 5 after checking Node requirements. Vitest needed filesystem access outside the sandbox for its config loader; browser tests needed normal child-process permissions to shut down the local server cleanly. The first sandboxed browser run was interrupted during cleanup; successful final browser runs exited normally outside that restriction.

Initial ESLint findings (unescaped copy and timer timestamp placement) were corrected. Browser-test failures from Next's extra route-announcer alert and premature reads of asynchronous saves were corrected with scoped selectors and a real save-lock wait, not arbitrary delays. An additional queued-write regression now verifies obsolete saves cannot replace explicitly restored data. The final suite has no retries configured and passed in one run.

Harmless browser-run warnings: the harness supplies both NO_COLOR and FORCE_COLOR, so Node reports NO_COLOR is ignored. No application runtime errors were recorded in the full workflow. Unit tests use controlled timestamps; no real 15-minute wait was claimed.

Dependency notes: remaining advisory entries are `minimatch`, `typescript-eslint` and five `@typescript-eslint/*` packages in that development tool chain. They concern glob-pattern handling; these packages do not process visitor data or ship as application runtime dependencies. Avoid running analysis over untrusted source/globs without evaluating those advisories. No forced fix, framework upgrade or broad dependency override was applied. Re-evaluate compatible tooling patches before public release.

Screenshots are generated locally, excluded from Git and refreshed by the suite:

- [Landing](test-results/workflow-complete-producti-1a9e1-timer-export-edit-and-reset/landing.png)
- [Direction](test-results/workflow-complete-producti-1a9e1-timer-export-edit-and-reset/direction.png)
- [Decision](test-results/workflow-complete-producti-1a9e1-timer-export-edit-and-reset/decision.png)
- [Execution](test-results/workflow-complete-producti-1a9e1-timer-export-edit-and-reset/execution.png)
- [Reflection](test-results/workflow-complete-producti-1a9e1-timer-export-edit-and-reset/reflection.png)
- [Completion](test-results/workflow-complete-producti-1a9e1-timer-export-edit-and-reset/completion.png)
- [Five actions at 390 px](test-results/workflow-layout-and-five-activities-at-390px/decision-390.png); corresponding captures exist at all other requested widths.

The landing, execution and narrow five-action screenshots were visually inspected. Screenshot capture alone is not treated as proof of every visual/accessibility requirement.

## E. Functional QA

| Area | Status | Evidence and limits |
| --- | --- | --- |
| Landing | Verified in Chrome | Title, navigation into session, screenshot, overflow checks and axe scan. Existing message/design preserved. |
| Direction | Verified in Chrome | Objective, two and five actions, field persistence, unchanged back-navigation, changed selected-action invalidation. |
| Decision | Verified in Chrome + unit | Known scores, bounds, invalid numeric inputs, stable tie ranking, immutability, keyboard slider/radio, one selection, intentional lower-score choice preserved after rating changes. |
| Execution | Verified in Chrome | Selected action transfer, completion criteria, optional timer, edit/navigation protection while running, workflow without using timer. |
| Reflection | Verified in Chrome | Draft persisted with null outcome; deliberate outcomes; blank/whitespace lesson rejection; completion, counters/guidance retained; edit answers preserved. Unit validation also rejects completed whitespace evidence. |
| Completion | Verified in Chrome | Completed, partial and not-completed messages; summary, editing and confirmed/cancelled new session. |
| Persistence | Verified in Chrome + unit | All stage refreshes, existing v1 data, blocked reads/writes, failed-write retry, invalid JSON and JSON null retained until replacement; backup; two-tab conflict, concurrent writes and queued stale-write protection. |
| Timer recovery | Verified in Chrome + unit | Start/pause/resume/reset/restart/expire math; running/paused refresh; close/reopen; restored and live expiration normalized; no per-tick writes. Physical browser suspension/clock changes not simulated. |
| Session restart | Verified in Chrome | Cancel/confirm from each of four unfinished stages; new ID/defaults; fresh data persists after reload. Completed new-session controls also tested. |
| Export | Verified in Chrome | Actual download read back; filename date pattern; objective/action/done/outcome/evidence/lesson present; unambiguous displayed date. Other timezones not separately simulated. |
| Mobile responsiveness | Partially verified | All six screens checked for overflow at **320, 375, 390, 768, 1024, 1440 px**. Five-action Decision and long completed reflections included. Simulated Chrome widths, not physical phones/touch. |
| Accessibility | Partially verified | Axe WCAG A/AA/2.1 scans through all six screens pass; native radio/slider keyboard actions tested; labels, visible-focus/reduced-motion styles, workflow focus and statuses reviewed. Screen-reader/zoom/physical touch audit remains human work. |

No Safari/Firefox, actual mobile device, screen-reader, high zoom or real long-duration/background-power-policy test is claimed. Public hosting, host-level access controls and public-origin persistence are untested because deployment was not authorized.

## F. Remaining issues

**Release blockers:** no failing local functional check or known local code blocker remains. A public release still needs the owner's review and explicit deployment authorization; the intended Git repository boundary must be chosen before publishing source.

**Important non-blocking improvements:** compatible fixes for the seven development-tool advisory entries; physical mobile, Safari/Firefox, screen-reader, zoom and touch review; owner check of final wording and natural demo. The five-action mobile filter deliberately keeps every explanation visible, so it still requires substantial vertical scrolling. Wider screens are more compact.

**Acceptable MVP limitations:** one local session, no history/sync/import; browser-profile data is not encrypted; cleared/blocked storage requires downloads for durable records; JSON backup has no UI importer; older browsers without Web Locks have a narrow simultaneous-write race; timer depends on system clock and cannot notify while the page is closed. None require a database, authentication, external AI or analytics.

## G. Release readiness decision

**READY FOR LOCAL REVIEW**

The evidence supports a functioning, locally tested MVP: 49 unit tests, 24 production browser tests, static checks, production build, a fresh dependency installation and local HTTP smoke all pass. The established design and local-first privacy model remain. Public deployment approval should follow owner review and the explicitly unverified human/device checks; this report does not certify an untested public deployment.

## H. Human review

The local production review URL is **http://127.0.0.1:3000**. If the review server has stopped:

```powershell
cd C:\Users\mnela\homo
npm run build
npm run start -- --hostname 127.0.0.1 --port 3000
```

Stop an existing review server before rebuilding. To run browser tests independently, build first and run `npm run test:e2e`; it owns port 3100. Keep the same hostname/port when checking your own saved session.

1. Open the landing page and begin. Enter your own objective and two actions; try five on mobile.
2. Change ratings with keyboard/mouse and choose deliberately, including a lower-scoring action.
3. Define a tangible result. Start, pause, resume and reset focus. Refresh running and paused, then close/reopen at the same origin.
4. Return to Direction unchanged and verify preserved work; edit the chosen action to check dependent-state reset.
5. Write a draft before selecting an outcome, refresh, then deliberately complete a reflection. Check summary and downloaded text; edit the answers.
6. Cancel and confirm restarts/new-session creation; refresh the new session.
7. Check phone/touch, 200% zoom, keyboard focus, screen-reader announcements and reduced-motion preference. Use a separate test profile for blocked/corrupted storage and multi-tab recovery.

See [README.md](README.md) for full commands/privacy/architecture and [RELEASE-CHECKLIST.md](RELEASE-CHECKLIST.md) for deployment gates and the under-three-minute demonstration outline.
