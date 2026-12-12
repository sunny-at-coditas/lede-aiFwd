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

## Run 20261212-151800-default-feed-view-to-card

- Problem: Default feed view to Card
- Result: full_green, 1 of 1 features done.
- Logs and prompts: `factory-logs/20261212-151800-default-feed-view-to-card/`

### How it tested its own work

- Baseline before any change: 481 tests passing, 34 failing. Run again just before the first feature, 0 failed: the others are flaky (they fail on a first, cold run), not broken.
- Test command (pnpm-vitest): `python -m factory.vitest_workspace <junit report>`
- f1 Default feed view to Card: done; new tests 8 of 8 passing; hold-out 5 of 5; Reviewer approved.
- Build and type check: passed (`pnpm run typecheck && pnpm run build`).
- Browser check: not_checked, 0 page(s) opened: something already answers at http://localhost:5173 before the app started; stop it or set app_url.

### Decisions and why

- Assumed: The existing view preference is read and written through packages/frontend/src/stores/ui.store.ts and consumed by packages/frontend/src/pages/FeedPage.tsx; only the fallback default changes.
- Assumed: The existing selector labels and options remain Card, List, and Magazine.
- Assumed: No backend route, database schema, API contract, or migration changes are needed.

### Where it got stuck

- What the operator did: nothing; the run went hands-off.

## Earlier runs

- `factory-logs/20261212-151136-in-the-header-the-settings-but/`
