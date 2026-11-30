# CivicOps

CivicOps is an AI-assisted, multi-tenant municipal operations platform. The MVP implements a demonstrable rental licensing workflow for a fictional municipality named Demo City.

The product is not affiliated with any government. All included people, properties, policies, and applications are synthetic.

## What works

- Staff dashboard, tenant-scoped application queue, property records, licenses, settings, and audit history
- Resident property registration and rental license application submission
- Configurable application types, requirements, fees, and workflow steps
- Staff review, additional-information requests, approval/rejection, and license issuance
- Provider-neutral AI review interface with a local deterministic demo provider
- NextAuth credentials authentication, role checks, backend tenant scoping, and security headers
- Prisma persistence and synthetic Demo City seed data
- Automated authorization and tenant-scoping tests

Permitting, code enforcement, and inspections are architectural roadmap modules, not partially implemented product claims.

## Local setup

Requirements: Node.js 20+ and Yarn 1.22.

```bash
cp .env.example .env
yarn install
yarn db:migrate
yarn db:seed
yarn dev
```

Open `http://localhost:3000`.

Demo accounts use password `DemoCity!2026`:

- Staff: `staff@demo.city`
- Municipal administrator: `admin@demo.city`
- Resident: `resident@demo.city`
- Inspector: `inspector@demo.city`

Never use these credentials or the SQLite database in production.

## Quality checks

```bash
yarn typecheck
yarn test
yarn build
```

## Production deployment

The included SQLite configuration is for isolated local demonstration only. Before production:

1. Change Prisma to managed PostgreSQL and apply reviewed, additive migrations.
2. Use a managed secrets store and rotate `NEXTAUTH_SECRET`.
3. Replace demo credentials with an approved identity provider and MFA.
4. Configure private object storage, malware scanning, retention, and legal holds.
5. Add durable background jobs for notifications and renewals.
6. Complete accessibility, penetration, recovery, privacy, and procurement reviews.

See [PRODUCT.md](PRODUCT.md), [ARCHITECTURE.md](ARCHITECTURE.md), [SECURITY.md](SECURITY.md), and [MIGRATION_PLAN.md](MIGRATION_PLAN.md).
