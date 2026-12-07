# TS-LOCAL-001 — Privacy, Offline Behaviour and Data Lifecycle

**Status:** Draft specification

## 1. Privacy principles

- Collect the minimum data needed for the feature.
- Explain purpose at collection.
- Do not retain raw typed content by default.
- Do not send per-keystroke network events.
- No advertising, behavioural sale or third-party session replay in the typing workspace.
- No webcam, microphone or biometric monitoring for typing assessment.
- Learners control export and deletion, subject to clearly explained legal retention exceptions.

## 2. Data classes

| Class | Examples | Default handling |
|---|---|---|
| Account | Email, auth subject, preferences | Protected account store |
| Learning state | Objectives, progress, skill evidence | Persist with access controls |
| Session metrics | WPM, accuracy, duration, quality flags | Persist; no raw text required |
| Session working state | Current buffer, cursor, event sequence | Local memory/IndexedDB; short-lived recovery |
| Content | Lessons, exercises, licensed passages | Versioned product content |
| Operational telemetry | Errors, latency, service health | Minimise and redact |
| User exports | Downloaded progress data | User-controlled |

## 3. Raw text policy

Default: do not persist learner-entered passage text or arbitrary free-typing content as a session transcript. Store only the minimum information required to calculate metrics and explain results. If a feature needs text retention (for example, learner-authored notes), it must have a distinct purpose, explicit UI, retention rule and deletion control.

## 4. Local recovery and offline behaviour

- Typing interaction must not depend on a live API request per input.
- Persist recoverable state locally at controlled intervals and lifecycle transitions.
- Network loss must not block an active task.
- A result remains pending until server acknowledgement.
- Use idempotent submission to prevent duplicate sessions.
- Display sync state and allow retry.
- Clear local sensitive working state after successful sync or expiry.
- Full offline curriculum distribution is deferred from initial scope.

## 5. Retention and deletion

Define retention by data class before launch. Provide:
- account export;
- learning-history export;
- account deletion workflow;
- deletion status and scope explanation;
- handling of backups and legally required records;
- local-device data clearing.

Do not claim deletion from backups is instantaneous if backup expiry schedules apply.

## 6. Security controls

- Tenant/user ownership enforced server-side on every data access.
- Secure authentication and session management.
- Encryption in transit and at rest through platform controls.
- Secrets outside source control.
- Least-privilege service credentials.
- Rate limits and abuse protection.
- Audit sensitive administrative actions.
- No raw typed text in logs, traces, analytics or crash reports.
- Threat model account takeover, cross-user data access, malicious content and replayed submissions.

## 7. Legal review

Before public launch, identify applicable privacy and consumer obligations for operating jurisdictions, including Kenya's Data Protection Act and any other relevant laws. Obtain qualified legal review; this document is an engineering policy draft, not legal advice.
