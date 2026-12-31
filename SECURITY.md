# Security

Atlas is a portfolio project. Its live demo holds sample data only: please do not enter real personal data or passwords.

## Reporting a vulnerability

Open an [issue](https://github.com/dropeo/Atlas/issues) that says which part is affected, without the steps to
exploit it, and ask for a private contact. The details are then shared in private.

Only the latest version on the default branch is maintained.

## In scope

- The web app in `web/`.
- The services in `services/core` and `services/notifications`.
- The Keycloak realm, Docker Compose and Kubernetes files.

## What already protects the project

- Sign-in goes through Keycloak (OAuth 2 with PKCE); its admin console and master realm are not reachable through the app.
- Every transfer passes the risk engine, and a payment sent twice with the same key runs once.
- The ledger is double-entry, and the database refuses changes to the audit log.
- Kubernetes network policies limit which pod can talk to which.
- The browser gets a strict Content Security Policy.
