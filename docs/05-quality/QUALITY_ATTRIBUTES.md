# Quality Attributes and Initial Targets

**Status:** Targets to validate during prototyping and production planning.

| Attribute | Desired quality | Validation approach |
|---|---|---|
| Responsiveness | Typing feedback feels immediate and does not depend on network latency | Measure input-to-render latency on supported devices |
| Measurement accuracy | Deterministic and explainable results | Versioned fixtures and cross-browser tests |
| Reliability | Recoverable sessions and durable saved results | Interruption, retry and restore tests |
| Accessibility | WCAG 2.2 AA target | Automated and manual audits |
| Security | OWASP-aligned secure application practices | Threat model, code review and security tests |
| Privacy | Minimum necessary collection, private by default | Data inventory and privacy review |
| Maintainability | Explicit modules and contracts | Architecture review and test coverage |
| Portability | Avoid unnecessary provider lock-in | Infrastructure and data export review |
| Scalability | Support initial growth without distributed-system complexity | Load tests and database monitoring |
| Extensibility | Add layouts, domains and curriculum without rewriting the engine | Module and content-model tests |

## Initial operational targets to validate

- Database recovery point objective (RPO): 24 hours.
- Recovery time objective (RTO): 8 hours.
- Typing input-to-feedback latency: establish a measurable target through prototype testing; aim for a consistently responsive local interaction.
- API latency: define by endpoint class after hosting and usage assumptions are known.
- Availability: set a target only after deployment model and operating budget are selected.

Do not publish these as service-level commitments until they are operationally supported.
