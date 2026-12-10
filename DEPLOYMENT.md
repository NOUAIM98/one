# ONE deployment approval package

Prepared **10 December 2026**. Verdict: **READY FOR DEPLOYMENT APPROVAL**.

The owner reports completing a real-world session successfully. The existing application has been preserved; this phase changes release metadata, ignores and documentation only. No repository was initialized/created, no files were staged or committed, and nothing was pushed, published or deployed.

## Git repository status and safest boundary

Read-only Git commands were run with `GIT_OPTIONAL_LOCKS=0` and scope restricted to this project:

- Current root: **C:/Users/mnela**.
- Project directory: **C:/Users/mnela/homo**.
- Project-local `.git`: absent.
- Parent repository tracks **zero** project files (`git ls-files -- .` returned no entries).
- Project files are untracked in the parent; no project files are staged.

The safest approach in the existing workspace is a **new independent repository at `homo/.git`**. There is no tracked project history to extract. Keep the parent `.git`, history, index and configuration untouched. Do not move/rename/delete the parent `.git`, initialize the parent again, use destructive history commands, register a submodule or add the project to the parent. Moving/copying the project outside the parent would also isolate it, but would change its path and is unnecessary for this release.

A nested repository has its own index, branches, history and remotes. Always verify the root before staging. The parent may subsequently display the folder as an embedded/untracked repository; that does not require editing the parent's ignores or index. Parent-repository tools should not stage this folder.

Initialization has deliberately been left for the approved publishing sequence below, so this preparation did not change either repository's metadata.

## Deployment compatibility

| Setting | Use |
| --- | --- |
| Git provider | A dedicated **private** GitHub repository, suggested name `one` |
| Framework preset | **Next.js** |
| Repository root directory | **`./`**; package.json must be at the new repository root, not inside another `homo/` folder |
| Node.js | **22.x**, enforced by package.json; local verification used 22.18.0 |
| Package manager / install | **npm**, `npm ci` |
| Build command | **`npm run build`** |
| Output directory | Leave the Next.js preset default; do not override it to `public`, `out` or an arbitrary folder |
| Production branch | **main** |
| Environment variables | **None required by the application** |
| Database/authentication/paid API | **None** |
| vercel.json/custom server | **Not required** |
| Integrations/analytics/storage add-ons | **None required** |

Next 16.5.1 App Router and React 19.3.1 remain unchanged. The build statically generates `/`, `/today`, `/_not-found` and `/icon.svg`. Storage is browser localStorage; there is no server-side session persistence, database access, external fetch/API client, server action, authentication middleware or application `process.env` reference. Vercel serves the normal Next build; it does not need a manually configured `next start` service or a PORT environment variable.

Build-time TypeScript and Tailwind dependencies must remain installed. Use normal `npm ci`, **not** `--omit=dev`, `--omit=optional` or `--ignore-scripts` in Vercel's install setting. The lockfile includes Linux x64 optional packages for TypeScript native, Next SWC, Tailwind Oxide and Sharp. File paths/imports and npm scripts are compatible by inspection; the first Vercel Linux build is still an unperformed cloud verification step. No Linux/cloud success is claimed from Windows results.

[Next.js on Vercel](https://vercel.com/docs/frameworks/full-stack/nextjs), [Vercel build settings](https://vercel.com/docs/builds/configure-a-build), and [supported Node versions](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions) were checked during preparation. Vercel supports Node 22.x and selects its available minor/patch, so the cloud build will not necessarily use exactly 22.18.0.

## Security review

A path-only secret scan checked **35 project text files** including the final preparation documents, including application source, config, tests, release documents, package manifests and lockfile. It checked private keys, common GitHub/AWS/API/Slack token formats, credential-bearing URLs and assigned secret values. No matches or sensitive filenames were found. Source/config inspection confirmed there are no application environment-variable reads, external API calls or auth credentials. The lockfile resolves only to the public npm registry and contains no authenticated/private registry URLs. `.vscode/settings.json` contains only a harmless local workspace name. This is a targeted scan, not a guarantee that every possible secret encoding can be detected.

Ignored directories containing dependencies, generated build output, local audit metadata and synthetic browser artifacts were excluded from source scanning and will not be staged by the allowlist below. The app never reads a real reflection from disk: personal sessions stay in the user's browser profile and were not included in the repository. No user reflection was uploaded as part of this preparation.

`.gitignore` excludes `node_modules`, `.next`, `out`, coverage, Playwright reports/results, `.local`, compiler caches, logs and `.env*` (except an optional sample `.env.example`). It now also excludes `.vercel`, local editor settings, `.aws`, `.ssh`, package/Git credential filenames, common credential JSON names and private signing/certificate containers. Representative paths were checked using `git check-ignore` and all matched. If an `.env.example` is added later it must contain placeholders only. Ignores prevent accidental staging; they are not access controls and do not remove an already tracked secret.

**Dependency findings:** fresh full `npm audit` returns **7 moderate, 0 high, 0 critical** advisory entries. All affected lockfile entries are marked development-only. They are `minimatch`, `typescript-eslint` and five `@typescript-eslint/*` packages from the lint chain, not seven independent application vulnerabilities. The two underlying minimatch advisories concern attacker-controlled glob amplification and escaping/matching behavior:

- [GHSA-g3hv-75wg-m249](https://github.com/advisories/GHSA-g3hv-75wg-m249): fixed in minimatch 11.0.1.
- [GHSA-c859-jr93-m5j4](https://github.com/advisories/GHSA-c859-jr93-m5j4): fixed in minimatch 11.0.8.

The installed typescript-estree 8.69.0 declares minimatch `^10.2.2`; forcing an 11.x override crosses that dependency's major-version range. No forced fix, blanket upgrade, override or framework upgrade was applied. npm reports a fix path, but it should be evaluated as a separate compatible lint-tool update and verified before adoption. These findings remain a **non-blocking development/build-tool risk** for this reviewed, trusted source tree. They are not visitor-triggerable in the current app; do not treat that as immunity for tools processing untrusted repositories/globs. Recheck advisories before later releases.

`npm audit --omit=dev` returns **0 vulnerabilities**. Development dependencies still execute during builds, so they are not risk-free; Vercel should build the reviewed private source and lockfile, with no unnecessary tokens or other secrets configured.

## Actual verification in this preparation

| Command/check | Exit/result |
| --- | --- |
| `npm run typecheck` | **0**, passed |
| `npm run lint` | **0**, passed without findings |
| `npm run test` | **0**, **49 passed, 0 failed** (Vitest 5.1.2; 286 ms) |
| `npm run build` | **0**, Next 16.5.1 production build passed; compiled 685 ms, static pages 5/5 |
| `npm run test:e2e` | **0**, **24 passed, 0 failed**, production Chrome suite, **42.9 s** |
| Local production HTTP smoke | **0**, `/`, `/today` and `/icon.svg` all returned **200**; review server restored on port 3000 |
| `npm audit --omit=dev` | **0**, zero runtime findings |
| `npm audit --json` | **1**, seven moderate development-only entries, no high/critical |
| `npm ls --depth=0` | **0**, required direct dependencies installed; three local extraneous optional/runtime-support packages noted below |
| Package/lockfile validation | Root engines, runtime dependencies and devDependencies match |
| Ignore validation | Build/dependencies/environment/Vercel/credential/cache/test paths ignored |
| Git inspection | Root confirmed; zero tracked/staged project files; parent metadata not modified |

The existing suite reconfirms full flow, exports, timer recovery, failed/corrupt/blocked storage, restart confirmations, cross-tab races, six widths and automated accessibility. User-reported real-world completion is additional human evidence, not an independently rerun manual test. Browser harness warnings only concern NO_COLOR/FORCE_COLOR; the complete-workflow test requires zero console/page errors. No tests or application functionality were rewritten in this phase.

The local node_modules contains extraneous `@emnapi/runtime`, `@img/sharp-wasm32` and `tslib` entries left by prior installs. They are ignored, not source changes, and not part of an allowlisted Git commit. They were not deleted. Vercel's clean `npm ci` reconstructs dependencies from the lockfile. The previous isolated clean install passed; this phase revalidated lockfile metadata after adding only the Node engine constraint.

Windows/npm registry TLS access used the already trusted antivirus root certificate supplied to the audit process through an ignored local file. Global npm settings, machine trust and application environment requirements were not changed. No credential was printed. Unit/browser tests needed normal child-process/filesystem permissions outside the tool sandbox; they exited successfully.

## Files changed in this phase

- `.gitignore`: add deployment metadata and credential/signing-material exclusions.
- `package.json`: add `engines.node: "22.x"` to match the tested deployment major.
- `package-lock.json`: mirror only that root engine metadata; resolved package versions were not upgraded.
- `README.md`: align Node instructions and link this deployment package.
- `DEPLOYMENT.md`: this new reviewed plan, security findings and exact instructions.

No application code, tests, parent Git files or existing history changed. No `vercel.json`, CI workflow, database or auth setup is needed for the first deployment. Future source/config changes must be reviewed and verified again.

## Exact steps after explicit authorization

These are instructions for a future approved action. **Do not execute the commit/push/deploy sequence merely because it appears in this file.** GitHub repository creation uploads metadata, pushing uploads source, and Vercel import/deploy sends source to Vercel; approval must cover those actions.

### 1. Establish the local repository and verify its root

Run this PowerShell block from the project directory only, after approval to establish version control:

```powershell
Set-Location -LiteralPath 'C:\Users\mnela\homo'
if (Test-Path -LiteralPath '.git') {
  throw 'A project Git repository already exists. Inspect it instead of reinitializing.'
}
git init -b main .
if ($LASTEXITCODE -ne 0) { throw 'Git initialization failed.' }
$oneRepoRoot = (git rev-parse --show-toplevel).Trim()
if ($oneRepoRoot -ne 'C:/Users/mnela/homo') {
  throw 'Wrong repository boundary. Do not stage or commit anything.'
}
git status --short
```

The expected root is exactly `C:/Users/mnela/homo`. Nothing should be staged yet. All later Git commands must run in that directory. Do not run `git add` from `C:\Users\mnela`.

### 2. Stage a reviewed allowlist and review before committing

Use the new root verified above. This includes source, tests, reproducible config and release documents, but no local browser data or generated output. The current `public` folder is empty and needs no staging; local `.vscode` preferences are intentionally omitted.

```powershell
git add -- .gitignore AGENTS.md README.md RELEASE-REPORT.md RELEASE-CHECKLIST.md DEPLOYMENT.md package.json package-lock.json next-env.d.ts tsconfig.json postcss.config.mjs eslint.config.mjs vitest.config.ts playwright.config.ts src tests
git status --short
git diff --cached --stat
git diff --cached --name-only
git diff --cached --check
```

Review the complete staged contents locally (`git diff --cached`). Confirm there is no `.env`, `.local`, `.vercel`, private key, token, browser trace, dependency or build output. Re-run the targeted secret review if any file changed. If Git identity is missing, configure `user.name` and `user.email` **locally in this verified new repository**, using your intended GitHub identity/noreply email; do not change parent/global configuration.

After the exact staged content is approved:

```powershell
git commit -m "Prepare ONE for deployment"
```

### 3. Create an empty PRIVATE GitHub repository

1. Sign in directly at GitHub, open **New repository**, and choose the intended account. Suggested name: **one**. For a personal challenge, a personal-account repository avoids unnecessary organization setup.
2. Select **Private**. Do not initialize a README, `.gitignore` or license: those would create a conflicting initial history.
3. Create the empty repository only once authorized. Confirm its page explicitly says **Private**.
4. Copy its HTTPS repository URL. Never embed a token in that URL or in project files. Use Git Credential Manager/browser authentication if Git prompts.
5. In the verified project root, replace `YOUR-USERNAME` with the chosen owner and use the actual repository name if different:

```powershell
git remote add origin https://github.com/YOUR-USERNAME/one.git
git remote get-url origin
git push -u origin main
```

Check the remote URL before pushing. If `origin` already exists, inspect it instead of blindly replacing it. Verify GitHub shows the reviewed commit, a root-level package.json/lockfile, and private visibility. No force push or parent-history upload is involved. These steps follow [GitHub's local-code import guidance](https://docs.github.com/en/migrations/importing-source-code/using-the-command-line-to-import-source-code/adding-locally-hosted-code-to-github).

### 4. Configure the Vercel Git import

1. Sign into Vercel directly and select the intended personal account/team. Use an appropriate existing plan; do not enable paid add-ons. Repository access and any organization plan restrictions must be resolved without making the repository public.
2. Open **Add New > Project**, connect GitHub, and grant the Vercel GitHub App access to **only this repository** where possible. Import the private `YOUR-USERNAME/one` repository, not the parent user-directory repository.
3. Confirm settings before clicking Deploy:
   - Project name: `one` or another available name chosen by the owner.
   - Framework: **Next.js**.
   - Root directory: **`./`** (repository root).
   - Node: **22.x**; package.json enforces it. If the creation form does not show Node selection, the engine constraint still selects 22.x; confirm under Settings > Build and Deployment afterwards.
   - Install override: **`npm ci`** with development and optional dependencies included.
   - Build: **`npm run build`**.
   - Output: **framework default**, no override.
   - Environment-variable fields: **empty**. GitHub/Vercel account authorization is managed by the platform, not pasted into the app.
   - Production branch: **main**.
4. **Stop here until deployment is explicitly approved.** Import's **Deploy** action creates a live deployment. Vercel's Git integration normally deploys later pushes too; treat future pushes to main as release actions after linking the project. See [Vercel GitHub integration](https://vercel.com/docs/git/vercel-for-github).

### 5. Deploy the approved candidate and check public access

After approval, click **Deploy** and review the install/build logs. Confirm the exact reviewed Git commit and successful Next build; do not change package versions opportunistically to bypass a cloud error. If the Linux build fails, fix and verify locally before retrying.

In **Settings > Deployment Protection**, configure access so the **production domain** is public. **Standard Protection** can keep preview/generated deployment URLs protected while leaving production domains public. Do not choose a setting that requires visitors to log in at the production domain. Share the stable project production alias (for example `https://YOUR-PROJECT.vercel.app`), not a protected generated commit URL. Private GitHub visibility and public website access are independent. See [Deployment Protection](https://vercel.com/docs/deployment-protection).

### 6. Public-origin smoke before sharing

- Open the stable HTTPS production domain in a signed-out/incognito browser. It must work without a GitHub/Vercel/application login or installation.
- Check landing page, title and icon, then complete a short real session and download the text reflection.
- Refresh running and paused timer states, save a reflection draft, edit a completed reflection, and cancel/confirm restart.
- Confirm no console/hydration errors and no development indicators.
- Check an actual phone and keyboard interaction; retain the prior manual accessibility/cross-browser limitations if not tested.
- Verify saves use the public origin. Existing localhost sessions will **not** appear automatically and are not uploaded; keep their text downloads if desired.
- Record the stable production URL and reviewed commit before sharing. No custom domain or paid integration is needed for the demonstration.

The existing `npm run test:e2e` targets its own local production server at port 3100; it does **not** validate a public URL. Do not claim public automation coverage by running it unchanged after deployment.

## Remaining blockers and approval boundary

**No known technical blocker to deployment approval remains.** The seven moderate development-tool findings and previously documented physical-device/screen-reader/cross-browser checks are non-blocking follow-up work, not fabricated passing tests. Public Vercel/Linux build and signed-out access cannot be verified before an approved deployment.

The next operational steps require choosing the GitHub owner/repository and Vercel account/team, then explicit authorization to initialize/commit/push/create/import/deploy as appropriate. Preparation alone grants none of that publishing authorization. The application is ready for that approval decision.
