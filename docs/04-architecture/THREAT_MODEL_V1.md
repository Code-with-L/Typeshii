# Threat Model V1

**Status:** Initial STRIDE-style review; update after provider and deployment choices

## 1. Assets

- account credentials and auth sessions;
- learner profiles and progress;
- session metrics and any local recovery state;
- content publishing rights and licensed materials;
- admin privileges;
- export/deletion workflows;
- secrets, database and backups.

## 2. Trust boundaries

- learner browser ↔ API;
- unauthenticated ↔ authenticated user;
- user ↔ another user;
- public content ↔ admin publishing;
- application ↔ database;
- application ↔ auth provider;
- application ↔ object storage/backup provider;
- production ↔ development/test environments.

## 3. Principal threats and controls

| Threat | Example | Required controls |
|---|---|---|
| Spoofing | Stolen session or account takeover | Mature auth, secure cookies, MFA for admins, recovery rate limits |
| Tampering | Altered score or task version | Server validation, immutable versions, request fingerprints, integrity checks |
| Repudiation | Admin changes content without trace | Audit events for privileged actions and publication |
| Information disclosure | User A reads User B's history | Ownership-scoped queries, authorisation tests, optional RLS proof |
| Denial of service | Automated session or auth abuse | Rate limits, payload limits, resource quotas, monitoring |
| Elevation of privilege | Content editor gains platform admin | Role separation, least privilege, audited role changes |
| XSS | Malicious content or rendered text | Escaping, safe markdown policy, CSP, sanitisation where required |
| CSRF | Cross-site state-changing request | SameSite cookies, CSRF strategy, origin checks |
| Data leakage | Typed content appears in logs | Redaction, no raw-text logging, telemetry review |
| Supply-chain compromise | Malicious dependency or CI secret theft | Lockfiles, dependency review, CI secret scoping, updates |
| Replay | Duplicate result submission | Idempotency and immutable result state |
| Local exposure | Shared device retains active text | Minimal local storage, expiry, clear-on-completion options |

## 4. Abuse cases

- automated account creation and credential stuffing;
- forged high scores or manipulated timing;
- scraping copyrighted passages;
- privilege abuse by support/admin users;
- repeated export/deletion requests;
- maliciously crafted text exploiting rendering or logging;
- cross-user ID guessing.

## 5. Security test requirements

- cross-user read/write denial for every learner-owned resource;
- role and privilege matrix;
- session fixation/expiry/revocation tests;
- CSRF/XSS/injection tests;
- idempotency replay and conflict tests;
- oversized/malformed payload tests;
- secret scanning and dependency audit;
- log redaction checks;
- backup restoration and deletion lifecycle tests.

## 6. Residual risks and decisions

Provider selection, deployment architecture, age policy, legal jurisdiction coverage, exact retention periods and incident response ownership remain open. This threat model is not a penetration test or certification.
