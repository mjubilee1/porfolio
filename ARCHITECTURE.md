# Architecture

## System shape

CivicOps is a modular monolith built with Next.js 15 App Router, React 19, TypeScript, Prisma, NextAuth, and Tailwind CSS 4.

```text
Marketing site / Staff portal / Resident portal
                    |
        Server Components + Server Actions
                    |
       Authentication and authorization
                    |
       Tenant-scoped domain services
      /          |           |          \
 Licensing   Applications   AI review   Audit
                    |
            Prisma transaction layer
                    |
     SQLite (demo) / PostgreSQL (production)
```

## Trust boundaries

- Browser input is untrusted and validated with Zod.
- Sessions identify a user, role, and tenant; they do not replace database authorization.
- Domain queries require `tenantId`. Record identifiers alone are insufficient.
- Staff decisions use explicit status transitions and database transactions.
- Uploaded files are untrusted. The demo persists metadata only.
- AI output is untrusted advice and cannot call approval, rejection, or issuance operations.

## Multi-tenancy

Each municipality is a `Tenant`. Tenant-owned models carry `tenantId`, with compound uniqueness and indexes where appropriate. Service methods query by both tenant and resource identifier. Platform administrators may have no tenant and must use separate platform-level operations.

SQLite cannot provide database row-level security. Production PostgreSQL should add RLS policies using a transaction-local tenant identifier as defense in depth, while retaining application-level scope.

## Domain modules

- **Identity:** users, roles, permissions, sessions.
- **Tenancy:** tenant, jurisdiction, department, branding, locale, currency, enabled modules.
- **Rental licensing:** properties, owners, application types, applications, documents, workflow, fees, licenses.
- **Case foundations:** inspections and violations, modeled but not presented as complete modules.
- **Communication:** notifications and resident/staff status history.
- **AI governance:** provider abstraction, reviews, facts, suggestions, source metadata, human disposition.
- **Governance:** append-oriented audit events.

## AI provider contract

`AIReviewProvider` accepts minimized application fields, configured requirements, and document names. It returns:

- a summary;
- verified facts with a source label;
- non-binding suggestions;
- policy or configuration source references.

The local demo provider performs deterministic completeness checks and sends no data externally. External providers require data classification, contractual approval, regional processing review, redaction, retention controls, and provider-specific monitoring.

## Storage and jobs

The demo stores only sanitized document metadata. Production requires private object storage with short-lived signed URLs, malware scanning quarantine, checksums, content-type verification, and tenant-prefixed keys.

Renewal reminders, malware scans, email delivery, exports, and AI processing should run as durable jobs with idempotency keys and dead-letter handling.

## Internationalization

Tenant timezone, locale, currency, and jurisdiction country/region are first-class fields. UI strings currently use English and US-oriented address fields; full message catalogs, localized forms, and non-US address schemas remain roadmap work.
