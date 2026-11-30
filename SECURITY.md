# Security

## Implemented MVP controls

- Password hashes use bcrypt with cost 12.
- Sessions are signed, HTTP-only NextAuth cookies with an eight-hour maximum age.
- Server routes require authenticated roles.
- Tenant-owned reads and writes include backend `tenantId` scope.
- Workflow transitions prevent direct or invalid state changes.
- License issuance requires an approved application and an authorized role.
- Consequential operations use database transactions and create audit events.
- Security response headers disable framing, MIME sniffing, and unnecessary browser capabilities.
- AI output is logged, labeled as requiring human review, and cannot issue decisions.
- Development uses synthetic data and excludes databases, secrets, and uploads from Git.

## Production gates

The MVP must not hold real resident data until these controls are complete:

1. Managed PostgreSQL with encryption, RLS defense in depth, point-in-time recovery, and tested restore.
2. Government-approved OIDC/SAML identity, enforced MFA, lifecycle provisioning, lockout, and session revocation.
3. Private object storage, malware scanning, quarantine, signed access, checksums, and retention enforcement.
4. Central secrets manager, key rotation, environment isolation, and no shared credentials.
5. Central immutable audit export, alerting, clock synchronization, and support-access records.
6. Rate limiting, CSRF verification, abuse controls, secure email, and notification privacy review.
7. SAST, dependency and container scanning, SBOM, penetration testing, and patch SLAs.
8. Documented incident response, breach notification, disaster recovery, and tabletop exercises.
9. Data inventory, minimization, configurable retention, legal holds, export, deletion, and public-records workflows.
10. WCAG 2.2 AA audit with keyboard, screen reader, zoom, contrast, and mobile testing.

## AI threat model

- Documents may contain prompt injection or malicious embedded content.
- Extracted claims are not trusted facts without a visible source.
- Policy answers require citations to tenant-approved, versioned material.
- Personally identifiable information must be minimized and must not go to an unauthorized provider.
- Model and prompt versions, output, sources, actor, and human disposition must remain auditable.
- AI never independently approves, rejects, issues, fines, schedules enforcement, or changes fees.

## Certification statement

CivicOps does not currently claim SOC 2, FedRAMP, StateRAMP, ISO 27001, CJIS, HIPAA, or other certification. Procurement claims must be supported by completed evidence.

## Reporting

Do not include secrets or resident data in a vulnerability report. A private disclosure channel and response policy must be established before a pilot.
