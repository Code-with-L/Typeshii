# TypeShii Requirements — R12: Security, Privacy and Data Management

**Status:** Detailed specification (expands the consolidated draft in
`SECURITY_AND_PRIVACY.md` and the R12 items in `PRODUCT_REQUIREMENTS.md`).
**Canonical IDs:** Requirement IDs from `PRODUCT_REQUIREMENTS.md`
(`TS-SEC-100…103`, `TS-DATA-100…102`, `TS-LEGAL-001`) remain canonical.
This document adds detail and acceptance criteria; it does not renumber.

> One authoritative security/privacy policy: this document reconciles the
> privacy rules first stated in R1 (accounts), R8 (analytics), R10
> (social/engagement) and R11 (administration/audit) so they cannot drift
> into four conflicting policies.

---

## 1. Purpose and scope

R12 governs how TypeShii protects learners, their data and the platform
itself across both build stages:

- **Stage A — local-first guest build (current):** no accounts, no server,
  keystrokes processed locally, history/checkpoints in browser storage.
- **Stage B — server sync (Phase 8):** accounts, PostgreSQL, API,
  administration. Controls marked *(server)* apply then; controls marked
  *(now)* already apply to the guest build.

## 2. Governing principles

1. **Private by default** (`TS-DATA-100`): nothing is public, shared or
   ranked unless the learner explicitly opts in to that specific thing.
2. **Collect the minimum** (`TS-DATA-100`): every stored field must serve a
   declared learning feature. If a feature does not need it, it is not stored.
3. **Local processing of keystrokes**: typing feedback never depends on a
   network round trip, and no request is made per keystroke.
4. **Learner ownership**: export and deletion are product features, not
   support-desk favours (`TS-DATA-101`).
5. **Honest measurement**: security/integrity features must never overclaim
   (no “anti-cheat certainty”, no finger-detection — see §9).
6. **No third-party trackers or advertising scripts** in the product
   (founding principle; also a performance requirement, TS-NFR-008).

## 3. Data inventory (Stage A — what exists today)

| Data | Where | Contains | Retention |
|---|---|---|---|
| Preferences (theme, text size, feedback toggles) | Browser storage (IndexedDB/localStorage fallback) | Display choices only; no identifiers | Until user changes or clears site data |
| Session results / history | Browser storage | Metrics, counts, task/content/measurement versions, flags. **No final typed-text buffer is stored in a result.** | Until user erases or exports-and-clears; browser may evict |
| Lesson progress | Browser storage | Completion state per lesson version (separate from proficiency) | As above |
| Session checkpoint (in-progress only) | Browser storage (recoverable) | The in-progress typed buffer + engine accumulators, so a reload can resume **paused** | Deleted on finish, abandon or discard; never uploaded; paused wall-time across reload is excluded |
| Diagnostic/practice passages | Shipped with the app | Original TypeShii draft text | Application releases |

Explicitly **not** collected in Stage A: names, emails, credentials,
precise location, device fingerprints, advertising IDs, keystroke streams
beyond the active session, or any typed text in completed results
(`TS-DATA-102`).

### Stage B additions *(server)* — require a retention schedule before launch

Account identity, credentials (never plaintext), sessions, learner
profiles, synchronised history, audit logs, export/deletion requests,
operational logs. Each class needs: purpose, lawful basis/consent,
retention period, deletion mechanism, processor/hosting location.
**No Stage-B collection begins until that schedule is approved** (Phase 8/9 gate).

## 4. Authentication and session security *(server)* — `TS-SEC-100`

- Use an established authentication provider/library. **Never invent
  cryptographic primitives** (also `SECURITY_AND_PRIVACY.md`).
- Passwords, if ever stored directly: Argon2id with reviewed parameters,
  per-user salt; transparent upgrade path on login.
- Secure, HttpOnly, `Secure`, `SameSite` session cookies; session rotation
  on login and privilege change; server-side invalidation on logout,
  password change and account suspension.
- Password recovery and email-change flows: single-use, expiring tokens;
  **no account-enumeration** (responses must not reveal whether an email exists).
- Rate-limit login, registration and recovery; lockout/backoff shaped to
  resist credential stuffing without punishing legitimate users.
- MFA: required for administrators; offered to learners. Sensitive admin
  operations may require step-up confirmation.
- Guest Stage A has **no credentials at all** — by design; the UI must
  never imply local history is protected by a password.

## 5. Authorisation — `TS-SEC-101`

- **Every** protected operation is authorised server-side. Hiding a button
  or route in the client is presentation, not security.
- Least privilege with the capability-based roles defined in R11
  (Super Administrator, Administrator, Content Manager, Content Reviewer,
  Support Agent, Analyst). Support roles must not see passwords, private
  session text content, or unnecessary personal data.
- Object-level checks on every request (a learner can only reach their own
  profile, history, exports and deletions — IDOR defence).
- Administrative environment is separate from the learner experience and
  separately auditable (R11, `TS-SEC-090`).

## 6. Application security — `TS-SEC-102`

Baseline: OWASP guidance, verified by the security tests in
`TESTING_STRATEGY.md`. Minimum controls:

| Threat | Control |
|---|---|
| Injection (SQL/command) | Parameterised queries via the data-access layer; no string-built queries; validated schemas on every endpoint |
| XSS | Structured content only (lessons/passages render as data, never arbitrary HTML); output encoding; strict Content-Security-Policy; treat **local browser storage as XSS-sensitive** — a script flaw would expose local history, which is why this matters even in Stage A |
| CSRF | SameSite cookies + anti-forgery tokens on state-changing server requests |
| Broken access control / IDOR | §5 object-level authorisation; negative authorisation tests per endpoint |
| Credential abuse | §4 rate limiting, breached-password screening where the provider supports it |
| Malicious/untrusted client metrics | §9 server re-validation with the shared engine package |
| Supply chain | Lockfile committed; pinned dependencies with integrity (e.g. `unicode-segmenter@0.17.3`); `npm audit` in CI; minimal dependency surface; no unnecessary third-party scripts (TS-NFR-008) |
| Misconfiguration | Security headers (CSP, HSTS where TLS applies, `X-Content-Type-Options`, frame restrictions); CORS allow-list only; verbose errors never returned to clients |
| Secrets | Environment/secret store only; never in source or client bundles; separate dev/staging/prod credentials; no real learner data in tests |

## 7. Privacy engineering — `TS-DATA-100`, `TS-DATA-101`, `TS-DATA-102`, `TS-LEGAL-001`

- **Data minimisation in the engine itself:** results store counts,
  versions and flags — not the learner’s final text. Checkpoints (which do
  hold an in-progress buffer) are transient by design (§3).
- **Custom/user text (future, R7):** processed locally where feasible;
  never public by default; explicit consent + deletion path required
  before any server retention (`TS-SEC-003` in the R7 draft register).
- **Export (`TS-DATA-101`):** learner-accessible, machine-readable
  (JSON now; CSV per R8). Export must be complete for *their* data and
  nobody else’s, after re-authentication at Stage B.
- **Deletion (`TS-DATA-101`):** Stage A: in-product erase of local history
  and checkpoints. Stage B: verified account deletion covering profile,
  history, stored files and backups within a stated purge window;
  confirmation issued; legal-retention exceptions documented, not silent.
- **Analytics privacy (R8):** personal analytics private by default; no
  public profiles/leaderboards without explicit opt-in; aggregate
  operational metrics must not become covert individual tracking.
- **Processors & transfers (Stage B):** any hosting/auth/email processor
  must be disclosed with region/purpose before data flows to it.
- **Legal review (`TS-LEGAL-001`):** qualified review against the Kenya
  Data Protection Act, 2019 (and other launch jurisdictions) is a
  **pre-launch gate**, covering: lawful basis & consent, data-subject
  rights handling, breach-notification duties and timelines toward the
  ODPC, cross-border transfers, children/minors policy (TypeShii is
  adult-first but minors may access it — minimum-age and guardian
  requirements must be decided, not assumed), and retention schedules.
  This document is engineering guidance, not a legal determination.
- **Children:** no behavioural advertising, no engagement dark patterns,
  and no collection beyond what a declared learning feature needs —
  regardless of the eventual age-policy outcome.

## 8. Infrastructure, backup and recovery — `TS-SEC-103`

- TLS everywhere at Stage B; encryption at rest via the managed platform.
- Controlled, reviewed database migrations; expand/contract where possible.
- Backups: planning targets **RPO 24h / RTO 8h** (provisional decision
  TS-D-022 — validate against cost and expectations at Phase 8/9).
  A backup that has never been restored is a hope, not a control:
  restoration drills are a release gate.
- Stage A resilience equivalent: engine checkpoints survive reload
  (restored *paused* — idle/wall time across the reload is never charged),
  and network loss never interrupts local typing (TS-NFR-003).
- Incident response (documented and rehearsed before launch): detection,
  containment, evidence preservation, severity assessment, affected-user
  and regulator notification per legal advice, post-incident review.
  No incident detail may expose learner data further in the course of
  handling it.

## 9. Typing-data integrity and abuse resistance

- Browser-derived measurements are **untrusted input** at Stage B. The
  server re-validates ownership, task/content versions, metric ranges and
  internal consistency, and recomputes metrics with the same
  `@typeshii/engine` package the client used — one canonical implementation.
- Session submission is **idempotent** (idempotency key; duplicates are
  no-ops, tested in Phase 8).
- Integrity flags (paste excluded, metadata degraded, non-sequential edit)
  are preserved end-to-end and shown honestly in results.
- **No anti-cheat certainty is claimed** from timing or input events, and
  paste is never treated as proof of misconduct (it can be an assistive
  pathway) — results are labelled, learners are not accused.
- Rate-limit submission endpoints; flag statistically impossible sessions
  for *measurement* review (degraded/invalid), not for punishment.

## 10. Audit logging (from R11) — `TS-SEC-090`

Append-only, tamper-evident records for sensitive operations (account
suspension, permission changes, publishing, configuration changes,
exceptional support access, restores): actor, action, target, timestamp,
outcome. Administrators cannot silently edit or erase their own audit
trail. Operational logs must be minimised and must never contain
credentials, secrets, or typed passage content.

## 11. Secure development lifecycle

- Threat model + abuse cases completed before public launch (Phase 9 gate).
- Definition of done (`TESTING_STRATEGY.md`) includes privacy/security
  review for every feature: new data collected? new endpoint? new
  dependency? new retention?
- Security tests: authentication/recovery abuse, authorisation boundaries,
  CSRF/XSS/injection probes, rate limits, admin-role separation,
  export/deletion permission checks.
- Accessibility and security are both release gates, not post-launch patches.

## 12. Stage applicability matrix

| Control area | Stage A (now, guest/local) | Stage B (accounts/server) |
|---|---|---|
| Keystroke locality, no per-key network | ✅ implemented | stays |
| No raw typed text in completed results | ✅ implemented | stays |
| Checkpoint retention limits | ✅ implemented | stays (+sync rules) |
| In-product export/erase | ✅ JSON export + erase | ✅ + server workflows |
| Authentication/session security | N/A (no accounts) | ✅ §4 required |
| Server-side authorisation | N/A (no server) | ✅ §5 required |
| OWASP web controls, headers, CSP | ✅ client-side subset | ✅ full |
| Server metric re-validation + idempotency | N/A | ✅ §9 required |
| Backups, RPO/RTO, restore drills | N/A (device-local) | ✅ §8 required |
| Kenya DPA legal review | Before any public launch | Before any public launch |
| Threat model | Before public launch | Before public launch |

## 13. Open decisions (blocking the relevant stage, not current build)

1. Authentication provider vs self-hosted library; MFA enforcement scope.
2. Hosting platform, regions and processors (cost + data-residency review).
3. Retention schedule per data class (§3 Stage B) and backup purge window.
4. Minimum-age / guardian policy and safeguarding review.
5. Whether any operational telemetry is collected at all — default: none
   beyond what hosting provides, disclosed if used.
6. Incident-response ownership and notification runbook approval.

## 14. R12 acceptance checklist

- [x] Data inventory for the current guest build published (§3) — including
      the transient checkpoint buffer, honestly disclosed.
- [x] No typed-text retention in completed results (`TS-DATA-102`).
- [x] Local export and erase available (Stage A, `TS-DATA-101`).
- [ ] Threat model and abuse cases approved (pre-launch).
- [ ] Kenya DPA / multi-jurisdiction legal review completed (`TS-LEGAL-001`).
- [ ] Stage-B retention schedule + processor register approved (Phase 8).
- [ ] Auth/session controls (§4) implemented with provider decision recorded.
- [ ] Server-side authorisation + IDOR test suite green (`TS-SEC-101`).
- [ ] Server metric re-validation + idempotent submission tested (§9).
- [ ] Backup restoration drill executed against RPO/RTO targets (`TS-SEC-103`).
- [ ] Incident-response runbook documented and rehearsed.
