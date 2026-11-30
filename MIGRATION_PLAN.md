# Migration plan

## Repository audit

The original repository was a client-only personal portfolio:

- React 17, Create React App 5, React Router 6, TypeScript 4.5, Tailwind 3.
- One substantive portfolio page plus a second unused page.
- A reusable but dated UI/icon collection and Storybook 6 examples.
- Static personal screenshots, a résumé PDF, external portfolio links, and personal branding.
- Netlify configuration for a static `build/` directory.
- No database, migrations, backend, authentication, authorization, API, persistent uploads, environment contract, or domain tests.
- No production data or external infrastructure definitions were present in the repository.

The old UI primitives were too tightly coupled to React 17-era interfaces and did not provide meaningful behavior beyond native controls. The valuable assets preserved were TypeScript, React, Tailwind, Node 20, linting/testing intent, and Git history.

## Migration decisions

1. **Application platform:** migrate from Create React App to Next.js 15 App Router. A server-capable framework is required for authentication, tenant-scoped data access, server actions, and deployment.
2. **Architecture:** use a modular monolith. Domain modules share one deployment and transactional database while retaining service boundaries.
3. **Persistence:** use Prisma with SQLite only for the isolated demo. Use managed PostgreSQL before any production or pilot deployment.
4. **Authentication:** use NextAuth JWT sessions and bcrypt password hashes for the demo. Production requires an approved OIDC/SAML provider and MFA.
5. **Tenant model:** place `tenantId` on every tenant-owned record, include it in backend queries and indexes, and test that repository reads include tenant scope.
6. **AI:** define a provider interface. The demo provider is local and deterministic, avoiding disclosure to an external model. Consequential actions remain human-only.
7. **Uploads:** store only synthetic metadata references in the MVP. Production uploads are blocked pending private object storage, malware scanning, and retention controls.

## Incremental execution

- [x] Isolate work on a dedicated branch.
- [x] Audit the repository and document migration decisions.
- [x] Remove portfolio-specific pages, personal assets, links, and branding through Git-tracked changes.
- [x] Establish Next.js, Prisma, authentication, tenant scope, roles, audit events, and AI provider boundaries.
- [x] Build marketing, staff, and resident interfaces.
- [x] Implement the rental licensing happy path with persistent demo records.
- [x] Seed Demo City with synthetic users, properties, applications, documents, licenses, AI suggestions, and audit history.
- [x] Add unit tests for role permissions, workflow transitions, and tenant-scoped query construction.
- [ ] Replace SQLite with PostgreSQL in a dedicated non-production environment.
- [ ] Integrate secure object storage, malware scanning, transactional email, MFA, and payments.
- [ ] Conduct accessibility and security testing before a customer pilot.

## Data migration policy

No legacy data schema exists, so there is no product data conversion. Future changes must use additive Prisma migrations, backups, compatibility windows, and explicit rollback plans. Never run destructive migration commands against shared or production databases without review and a tested recovery point.

## Deployment isolation

The demo uses a local SQLite file excluded from Git. Existing external environments are untouched. A future municipal development environment should use separate database, storage, identity, email, and AI credentials from production.
