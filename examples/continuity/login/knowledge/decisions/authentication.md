# Use Django sessions for web login

**Accepted on 2026-12-26** · Applies to the web application.

The frontend and API share a domain. The application already uses Django accounts and serves a browser client.

We considered issuing JWTs. For this application, Django sessions let us reuse the existing account and session management code. We don't need a separate token refresh and revocation flow for the web client.

Revisit the decision if we add a mobile client or open the API to other applications. A new client is a reason to reassess the requirements. It doesn't automatically change the decision for the web application.

[Implementation and tests](../../worklogs/2026-12/2026-12-26-login-api.md)
