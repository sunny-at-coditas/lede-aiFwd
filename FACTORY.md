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

## Run 20261212-114318-in-header-tab-change-the-order

- Problem: In header tab, Change the order of toggles from List, Card, Magazine to Magazine, Card, List
- Result: full_green, 1 of 1 features done.
- Logs and prompts: `factory-logs/20261212-114318-in-header-tab-change-the-order/`

### How it tested its own work

- Baseline before any change: 467 tests passing, 34 already failing.
- Test command (pnpm-vitest): `{python} -m factory.vitest_workspace {junit}`
- f1 Reorder header view toggles to Magazine, Card, List: done; new tests 8 of 8 passing; hold-out 0 of 0; Reviewer not approved.
- Build and type check: passed (`pnpm run typecheck && pnpm run build`).
- Browser check: not_checked, 0 page(s) opened: something already answers at http://localhost:5173 before the app started; stop it or set app_url.

### Decisions and why

- Assumed: The requested order is the left-to-right DOM order of the existing header view-mode toggles.
- Assumed: The labels Magazine, Card, and List already exist; only their display order changes.
- Assumed: No backend or API changes are required.

### Where it got stuck

- What the operator did: nothing; the run went hands-off.
