# Security, Privacy and Data Governance

**Status:** Draft controls; requires threat modelling and legal review.

## Security principles

- Secure by design and least privilege.
- Server-side authorisation for every protected operation.
- Minimise collection and retention.
- Protect credentials and sessions.
- Validate all input.
- Keep administrative functions separate and auditable.
- Design for export, deletion, backup and recovery.

## Authentication

Use a mature authentication library or provider. Do not invent cryptographic primitives.

If passwords are stored directly:
- use a modern password hashing scheme such as Argon2id with reviewed parameters;
- support secure password recovery;
- avoid account enumeration;
- rate-limit login and recovery;
- use secure session cookies and rotation;
- require MFA for privileged administrators where feasible.

## Application security

Address:
- injection and unsafe query construction;
- XSS and unsafe HTML rendering;
- CSRF;
- insecure direct object references;
- broken access control;
- credential stuffing and brute force;
- insecure file upload;
- misconfigured CORS and security headers;
- secret leakage;
- dependency and supply-chain vulnerabilities.

Use OWASP guidance as a baseline and conduct a threat model before public launch.

## Privacy

- Private by default.
- Collect only data required for a declared feature.
- Do not retain arbitrary typed content by default.
- Make export and deletion accessible.
- Define retention periods for accounts, sessions, logs and backups.
- Explain any third-party processors and cross-border transfers.
- Avoid unnecessary analytics trackers and advertising scripts.
- Do not sell learner data or expose private performance publicly by default.

## Kenya and legal considerations

The product should be reviewed against the Kenya Data Protection Act, 2019 and applicable regulations and guidance from the Office of the Data Protection Commissioner. This document is not a legal compliance determination. Obtain qualified legal/privacy review before launch, especially for children, international users, processors and cross-border transfers.

## Children

The product is adult/professional-first, but minors may still access it. Decide the minimum age, parental/guardian requirements where applicable, data handling and safeguarding policy before public launch. Do not assume adult-only use without enforcement and legal review.

## Infrastructure and recovery

- Separate development, staging and production.
- Never use production credentials in development.
- Do not use real learner data in automated tests.
- Store secrets outside source control.
- Use controlled database migrations.
- Encrypt traffic in transit and use managed encryption at rest where available.
- Back up the database and test restoration.
- Initial planning targets: RPO 24 hours and RTO 8 hours; validate against cost and product needs.
- Document incident response and breach assessment procedures.

## Administrative controls

Proposed roles:
- Super Admin
- Content Admin
- Content Editor
- Support Admin
- Platform Operator

Apply least privilege. Support access to learner records should be limited, justified and audited.

## Required pre-launch work

1. Threat model and abuse cases.
2. Data inventory and processing purposes.
3. Retention schedule.
4. Privacy notice and terms.
5. Data export/deletion verification.
6. Backup restoration drill.
7. Security test and dependency review.
8. Incident response plan.
9. Legal review for applicable jurisdictions.
