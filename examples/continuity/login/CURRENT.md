# Login and logout

The API uses [Django sessions](knowledge/decisions/authentication.md). The backend is ready for integration. [All 12 API tests passed](worklogs/2026-12/2026-12-26-login-api.md).

## Next steps

1. Connect the login form to the API.
2. Sign in and reload the page. Verify that the user stays signed in.
3. Sign out and check that the same browser can no longer access the account page.

The browser checks haven't run yet. Keep the existing authentication method unless the team approves a change.
