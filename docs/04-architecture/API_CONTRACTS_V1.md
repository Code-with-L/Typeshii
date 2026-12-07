# API Contracts V1 — Resource and Behaviour Specification

**Status:** Proposed REST contract; exact OpenAPI schemas to be generated during implementation

## 1. Conventions

Base path: `/api/v1`. JSON request/response. TLS required outside local development. Authentication via selected provider/session mechanism. Every protected endpoint derives `user_id` from authenticated server context; never trust a user ID supplied in the request body.

Errors use:
```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "The request could not be processed.",
    "request_id": "opaque-correlation-id",
    "details": []
  }
}
```
Do not return stack traces, SQL messages, secrets or sensitive account existence details.

## 2. Resource catalogue

| Method | Path | Purpose |
|---|---|---|
| GET | `/me` | Current learner profile |
| PATCH | `/me` | Update profile/preferences |
| GET | `/content/paths` | Published learning paths |
| GET | `/content/items/{stableKey}` | Published content version |
| POST | `/sessions` | Create a session for a permitted task |
| POST | `/sessions/{id}/submit` | Submit immutable result |
| GET | `/sessions` | Paginated learner history |
| GET | `/sessions/{id}` | Inspect own result |
| POST | `/diagnostics` | Start diagnostic flow |
| GET | `/diagnostics/{id}` | Get diagnostic state/result |
| GET | `/skills` | Skill catalogue |
| GET | `/me/skills` | Learner skill profile |
| GET | `/me/progress` | Progress summary |
| GET | `/me/recommendations` | Current recommendations |
| POST | `/recommendations/{id}/events` | Accept, defer or dismiss |
| POST | `/data-exports` | Request export |
| GET | `/data-exports/{id}` | Export status/download handoff |
| POST | `/deletion-requests` | Request account/data deletion |
| GET | `/deletion-requests/{id}` | Deletion status |

Admin content endpoints are separately authorised and specified before implementation of the admin surface.

## 3. Session creation

Request fields:
- `task_version_id`;
- `task_type`;
- `measurement_policy_version` requested/negotiated by server;
- `input_mode`;
- `layout_id` when known;
- task-specific configuration.

Server validates that the task is published and eligible. Server returns session ID, exact task snapshot/version, allowed input policy, expiry and submission rules.

## 4. Session submission

Required:
- idempotency key header;
- session ID;
- task/content version reference;
- measurement policy version;
- active duration;
- metric payload;
- quality flags and interruption status;
- compact evidence required to validate the result.

Do not send a full event-by-event keystroke log by default. Client metrics are not automatically trusted: validate ranges, policy version, session ownership, task version, consistency and replay. Decide which metrics can be independently recomputed from compact evidence during the typing-engine prototype.

Idempotency:
- same key + same request fingerprint → return original result;
- same key + different fingerprint → `409 IDEMPOTENCY_CONFLICT`;
- unknown/expired session → stable error;
- result already finalised → return prior result or conflict according to documented state.

## 5. Pagination

Use cursor pagination for session history and other potentially large collections. Cursors are opaque and bound to the authenticated user and sort order. Enforce maximum page size.

## 6. Rate limiting

Apply endpoint-class limits:
- authentication/recovery: strict;
- session creation/submission: abuse-aware but tolerant of retries;
- content reads: cacheable;
- export/deletion: low frequency and idempotent.

Exact numeric limits are deployment decisions; define and test before launch.

## 7. API acceptance

- OpenAPI document generated from validated schemas.
- Contract tests cover success, validation, auth, ownership, conflict and retry.
- No endpoint accepts arbitrary user ownership identifiers.
- All session submission paths use idempotency.
- Private responses use appropriate cache controls.
- Error codes are stable and documented.
