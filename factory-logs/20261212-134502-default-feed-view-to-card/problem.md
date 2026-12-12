### Default feed view to Card

Change the default article layout in the web app from **List** view to **Card** view.

Acceptance criteria:

- For a new user, or when no view preference has been saved, feed articles open in **Card** view.
- The existing view selector shows **Card** as the active option.
- Users can still switch to **List** or **Magazine** view.
- If the app already saves a user’s selected view, continue to honor that saved preference after refresh; only change the fallback default.
- Do not change the API, database schema, or backend behavior.
- Update or add a frontend test that verifies Card is used when no saved preference exists.