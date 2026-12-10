# ONE - Make today count.

ONE helps you distinguish meaningful progress from busyness: choose one objective, assess two to five possible actions, commit to one measurable result, then reflect on actual evidence. Free to use, with no account, installation for visitors, AI service, or analytics.

## Workflow

1. **Direction:** enter your objective and two to five actions.
2. **Decision:** rate alignment, impact, control and evidence from 1 to 5. Each criterion has equal weight: sum / 20 x 100. Scores express your assessment, not a prediction. You choose the action; ranking never selects it for you.
3. **Execution:** refine your commitment and definition of done. Optionally focus for 15, 25, 45 or 60 minutes. Pause before changing your action or navigating within the workflow.
4. **Reflection:** explicitly choose completed, partial or not completed. Record tangible evidence and an actionable lesson.
5. **Completion:** download a dated text reflection, edit your answers, or confirm a new session. An unfinished session can also be restarted with confirmation.

## Run locally

Use **Node.js 22.x, at least 22.13** (tested with 22.18.0), and npm. The deployment candidate pins `engines.node` to `22.x` to keep Vercel on the tested major version.

```powershell
cd C:\Users\mnela\homo
npm ci
npm run dev
```

Open **http://localhost:3000**. Keep the same hostname and port when checking saved progress: localStorage belongs to an origin.

```powershell
npm run typecheck
npm run lint
npm run test
npm run build
npm run test:e2e
npm run start
```

`test:e2e` launches its own production server at `http://127.0.0.1:3100` and closes it afterwards; build first and leave port 3100 free. The configuration uses installed **Google Chrome** (`channel: "chrome"`). Tests use isolated browser contexts and synthetic data, not your normal Chrome profile. Screenshots are in `test-results/`; traces are retained on failures.

For a production review run `npm run build`, then `npm run start`, and open http://localhost:3000. Do not run dev and production servers on the same port. Stop a server with Ctrl+C.

## Architecture and stack

Next.js 16.5.1 App Router, React 19.3.1, TypeScript 7, Tailwind CSS v4, Lucide React, browser localStorage. No database or backend user-data API.

- `src/app`: landing page, daily workflow route, metadata, styles and favicon.
- `src/components/one`: existing components for each workflow stage.
- `src/hooks/use-daily-session.ts`: client-only restoration, latest session ref, saving, recovery, cross-tab coordination and fresh-session creation.
- `src/lib/types.ts`: persisted v1 schema and defaults.
- `src/lib/session.ts`: pure invalidation rules; unchanged navigation preserves work, changed objective/selected action invalidates dependent work.
- `src/lib/timer.ts`: pure absolute-deadline timer transitions and expiration normalization.
- `src/lib/storage.ts`: validation and serialization helpers for the existing storage format.
- `src/lib/scoring.ts`: equal-weight score and stable ranking without mutating input.
- `tests/core.test.ts`: scoring, initialization, validation, timer and session regression tests.
- `tests/e2e/workflow.spec.ts`: production browser workflow, recovery, layout and accessibility checks.

ESLint uses the exact Next 16.5.1 config. Per the installed Next guide, TypeScript's native v7 compiler is installed as `@typescript/native`, while the `typescript` alias supplies the v6 compiler API needed by typescript-eslint. `tsc` runs v7. Vitest 5 requires Vite as a development peer dependency. These tools are excluded from the production runtime.

## Saving, recovery and privacy

One session is stored under **`one-session-v1`** in this browser and origin. Restore happens after hydration, before edits are enabled. Drafts, ratings, selection, commitment, reflection and timer transitions are saved. Timer display ticks do not write to storage; running timers use a wall-clock deadline, paused timers preserve remaining seconds. A closed page cannot send a timer notification.

The interface distinguishes saving, saved, failed saves and conflicting saves. Failed writes keep the current session in memory and provide **Retry saving**. Invalid JSON/incompatible sessions stay untouched until you explicitly replace them; use **Download backup** first. A JSON backup is for manual recovery; there is no import interface. A normal completed reflection is exported as a readable `.txt` file dated using the local session-start date.

Web Locks serialize writes across tabs where supported (HTTPS or localhost). A saved-value comparison prevents stale overwrites and a storage event warns other tabs. Download that tab's backup before loading the saved version. On older browsers without Web Locks, compare-before-write still helps, but truly simultaneous writes cannot be made atomic; use one tab in that case.

Changing an objective, changing/removing the selected action, or changing commitment/completion criteria clears unrelated timer/reflection data. Editing other actions or ratings and navigating back without changes preserves valid work. Restart creates a new identifier and defaults after confirmation.

Personal session contents are never sent by this app to a server. They are not encrypted at rest: people/extensions with access to the browser profile can read them. Shared devices, private-browsing cleanup, cleared site data, storage quota and browser policies can affect retention. Use downloads for durable copies. Hosting providers still receive ordinary page/asset requests and may keep standard access logs. There is no cross-device sync, account, session history or cloud backup.

## Public deployment (requires owner approval)

See [DEPLOYMENT.md](DEPLOYMENT.md) for the verified private GitHub/Vercel setup, repository-boundary guards and approval steps.

No deployment was performed. For an approved deployment, use a Node-compatible Next.js host, install with `npm ci`, build with `npm run build`, and start with `npm run start` using the host's assigned port. On a managed Next.js platform, use its normal Next.js preset. No environment secrets, database, authentication, paid API, or analytics configuration is required. Ensure the resulting HTTPS URL is public and does not have host-level login/deployment protection. Visitors only need a browser.

Run the smoke/manual checklist on that exact public origin before sharing it. Its localStorage is separate from localhost and other domains. Keep lockfile and source together; exclude `.next`, `node_modules`, `.env*`, test output, `.local` and compiler caches. This folder is currently untracked inside a parent Git repository; decide the intended repository boundary before any future publication.

## Verification and limitations

See [RELEASE-REPORT.md](RELEASE-REPORT.md) for command results, changed files and QA scope, and [RELEASE-CHECKLIST.md](RELEASE-CHECKLIST.md) for the public release checklist and an unscripted demo sequence.

Automated browser QA uses Chrome on Windows and simulated viewport widths, not physical mobile devices. Axe scans and keyboard checks help but do not replace human screen-reader, zoom, touch and visual review. System clock changes affect deadline timers. Browser task suspension may delay the visible update, which corrects from the deadline when execution resumes.

At verification, the production dependency audit was clear. Seven moderate advisory entries remained in the development-only typescript-eslint/minimatch chain; no high/critical findings remained. No forced upgrades were applied. Recheck advisories before releasing.

## Manual review checklist

- Read the landing page on desktop and a phone; check that its purpose is clear without narration.
- Enter an objective and two actions, then try five. Adjust ratings with mouse and keyboard; deliberately choose a lower-scoring action.
- Define done, start/pause/resume/reset the timer, refresh while running and paused, then close/reopen the page using the same origin.
- Return to Direction without changing anything; confirm commitment and reflection are preserved. Edit the selected action and confirm dependent work is reset.
- Save a reflection draft without an outcome, refresh, select each outcome, and try whitespace-only evidence/lesson before completing.
- Check the summary and downloaded date, filename and all answers. Edit the reflection and cancel/confirm new-session creation.
- Cancel/confirm restart from each unfinished stage; refresh and verify the new session.
- Check 320, 375, 390, 768, 1024 and 1440 px, long content, visible focus, keyboard radios/sliders, screen-reader labels, 200% zoom and reduced motion.
- In a separate test browser profile, block storage, try a failed save/retry, introduce invalid saved JSON and try two tabs. Never clear your real session to test recovery.
