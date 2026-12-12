# FACTORY.md

How the latest changes in this repository were built and checked by an autonomous software factory.

## How the factory works

The factory is a pipeline of agents on open-weight models. No person writes code or commits after the reveal; every
commit in this trail is made under the factory's own git name.

1. Understand: detect the stack, install it, start the database, and run the existing tests as the baseline.
2. Plan: split the problem into features with acceptance criteria. When the problem is unclear the factory asks the
   operator; without an answer it writes down the assumption it made. It also checks the problem against the code
   and stops to ask when they disagree.
3. Test first: for each feature a Test Writer adds visible tests and hold-out tests the coder never sees.
4. Build: a coding agent changes the code until the new tests pass and every baseline test still passes. A loop that
   repeats the same failure is stopped early.
5. Check: hold-out tests, type check and build, lint, a secrets, security and destructive-operation scan, and a
   separate Reviewer agent before each commit. At the end the app is started and clicked through in a real browser.
6. Deliver: commit, push, and report progress to the Factory Floor every minute.

## Run 20261212-151136-in-the-header-the-settings-but

- Problem: In the header, the Settings button shows no tooltip on hover, while the Reading Stats, Morning Briefing and Rules buttons next to it do. Give the Settings button a hover tooltip that reads Settings, t
- Result: full_green, 1 of 1 features done.
- Logs and prompts: `factory-logs/20261212-151136-in-the-header-the-settings-but/`

### How it tested its own work

- Baseline before any change: 467 tests passing, 34 failing. Run again just before the first feature, 0 failed: the others are flaky (they fail on a first, cold run), not broken.
- Test command (pnpm-vitest): `python -m factory.vitest_workspace <junit report>`
- f1 Add Settings hover tooltip to header: done; new tests 8 of 8 passing; hold-out 6 of 6; Reviewer approved.
- Build and type check: passed (`pnpm run typecheck && pnpm run build`).
- Browser check: passed, 1 page(s) opened.
  - /: HTTP 200, no errors, screenshot `screenshots/page-1.png`

### Decisions and why

- Assumed: Based on the problem statement and `packages/frontend/src/components/layout/Header.tsx`, the adjacent header buttons use the native HTML `title` attribute for hover tooltips; the Settings button will follow the same pattern.

### Where it got stuck

- What the operator did: nothing; the run went hands-off.
