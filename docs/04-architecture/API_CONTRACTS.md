# API Contracts — Initial Boundary Proposal

**Status:** Not an endpoint specification. Exact routes and schemas are deferred until workflows and data model are validated.

## API principles

- Version the API, for example `/api/v1`.
- Use REST for the initial modular monolith.
- Validate request and response schemas.
- Return consistent error structures.
- Enforce permissions server-side.
- Use idempotency for operations that may be retried.
- Never accept client-reported analytics as authoritative without validation.
- Do not expose internal database structures directly.

## Candidate resource groups

- Authentication and account recovery
- Learner profile and preferences
- Diagnostics and assessment submissions
- Curriculum and lesson content
- Exercise and practice sessions
- Typing session submission
- Progress history and analytics
- Recommendations and practice plans
- Data export and deletion requests
- Administration and content publishing

## Session submission considerations

A submission should include only the information required to validate and persist the result:
- session identifier;
- exercise/passage version;
- measurement version;
- relevant configuration;
- start/end and active-time summaries;
- calculated metrics and/or compact event evidence;
- interruption and integrity metadata;
- idempotency key.

Server validation should check ownership, task version, allowed metric ranges, duplicate submissions and consistency rules.

## Error contract

Use stable machine-readable error codes and safe human-readable messages. Do not expose stack traces, SQL errors, secrets or sensitive account existence details.

## Open items

Exact endpoints, JSON schemas, authentication mechanism, pagination, rate limits, idempotency storage and error catalogue must be defined in a dedicated API specification before client/server implementation.
