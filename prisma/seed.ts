import { PrismaClient } from "@prisma/client";
import { hash } from "bcryptjs";

const db = new PrismaClient();

async function main() {
  const existing = await db.tenant.findUnique({ where: { slug: "demo-city" } });
  if (existing) {
    console.log("Demo City already exists; seed skipped.");
    return;
  }
  const passwordHash = await hash("DemoCity!2026", 12);
  const tenant = await db.tenant.create({
    data: {
      slug: "demo-city",
      name: "Demo City",
      timezone: "America/New_York",
      brandingJson: JSON.stringify({ primaryColor: "#102a43", accentColor: "#1769aa" }),
    },
  });
  const jurisdiction = await db.jurisdiction.create({
    data: { tenantId: tenant.id, name: "Demo City", type: "CITY", regionCode: "MD" },
  });
  const department = await db.department.create({
    data: { tenantId: tenant.id, name: "Housing and Community Standards" },
  });
  const workflow = await db.workflow.create({
    data: {
      tenantId: tenant.id,
      name: "Standard Rental License Review",
      module: "RENTAL_LICENSING",
      steps: {
        create: [
          { tenantId: tenant.id, key: "INTAKE", name: "Application intake", sequence: 1, allowedRolesJson: "[\"RESIDENT\"]" },
          { tenantId: tenant.id, key: "REVIEW", name: "Completeness and staff review", sequence: 2, allowedRolesJson: "[\"MUNICIPAL_EMPLOYEE\"]" },
          { tenantId: tenant.id, key: "DECISION", name: "Authorized decision", sequence: 3, allowedRolesJson: "[\"MUNICIPAL_ADMIN\"]" },
          { tenantId: tenant.id, key: "ISSUANCE", name: "License issuance", sequence: 4, allowedRolesJson: "[\"MUNICIPAL_EMPLOYEE\"]" },
        ],
      },
    },
  });
  const applicationType = await db.applicationType.create({
    data: {
      tenantId: tenant.id,
      departmentId: department.id,
      workflowId: workflow.id,
      name: "Residential Rental License",
      code: "RENTAL-RES",
      formSchemaJson: JSON.stringify({ version: 1, fields: ["ownerName", "ownerPhone", "propertyType", "unitCount"] }),
      requirementsJson: JSON.stringify(["deed or ownership evidence", "property insurance", "lead safety certificate"]),
    },
  });
  await db.feeSchedule.create({
    data: {
      tenantId: tenant.id,
      applicationTypeId: applicationType.id,
      name: "Standard annual rental license",
      amountMinor: 12500,
      currency: "USD",
      effectiveFrom: new Date("2026-01-01"),
    },
  });
  const [admin, staff, resident, inspector] = await Promise.all([
    db.user.create({ data: { tenantId: tenant.id, departmentId: department.id, email: "admin@demo.city", passwordHash, name: "Jordan Lee", role: "MUNICIPAL_ADMIN" } }),
    db.user.create({ data: { tenantId: tenant.id, departmentId: department.id, email: "staff@demo.city", passwordHash, name: "Alex Morgan", role: "MUNICIPAL_EMPLOYEE" } }),
    db.user.create({ data: { tenantId: tenant.id, email: "resident@demo.city", passwordHash, name: "Taylor Reed", role: "RESIDENT" } }),
    db.user.create({ data: { tenantId: tenant.id, departmentId: department.id, email: "inspector@demo.city", passwordHash, name: "Sam Patel", role: "INSPECTOR" } }),
  ]);
  await db.user.create({ data: { email: "platform@civicops.example", passwordHash, name: "Platform Administrator", role: "PLATFORM_ADMIN", mfaEnabled: true } });
  const owner = await db.propertyOwner.create({
    data: { tenantId: tenant.id, userId: resident.id, displayName: "Taylor Reed", email: resident.email, phone: "301-555-0142", mailingAddress: "88 Example Lane, Demo City, MD 20740" },
  });

  const samples = [
    { address: "118 Harbor Avenue", ref: "DC-RL-2026-0012", status: "UNDER_REVIEW", doc: "deed-sample.pdf", days: -2 },
    { address: "42 Maple Street", ref: "DC-RL-2026-0011", status: "ADDITIONAL_INFO_REQUIRED", doc: "insurance-sample.pdf", days: -7 },
    { address: "760 Civic Plaza", ref: "DC-RL-2026-0010", status: "APPROVED", doc: "ownership-evidence.pdf", days: -12 },
    { address: "905 Garden Terrace", ref: "DC-RL-2025-0088", status: "LICENSE_ISSUED", doc: "rental-packet.pdf", days: -120 },
  ];

  for (const [index, sample] of samples.entries()) {
    const property = await db.property.create({
      data: { tenantId: tenant.id, jurisdictionId: jurisdiction.id, addressLine1: sample.address, city: "Demo City", region: "MD", postalCode: `2074${index}`, propertyType: index === 1 ? "Multi-family" : "Single-family", unitCount: index === 1 ? 4 : 1 },
    });
    await db.propertyOwnership.create({ data: { propertyId: property.id, ownerId: owner.id, isPrimary: true } });
    const submittedAt = new Date(Date.now() + sample.days * 86400000);
    const application = await db.application.create({
      data: {
        tenantId: tenant.id,
        applicationTypeId: applicationType.id,
        propertyId: property.id,
        submittedById: resident.id,
        assignedToId: staff.id,
        referenceNumber: sample.ref,
        status: sample.status,
        submittedAt,
        decidedAt: ["APPROVED", "LICENSE_ISSUED"].includes(sample.status) ? new Date(submittedAt.getTime() + 3 * 86400000) : null,
        formDataJson: JSON.stringify({ ownerName: owner.displayName, ownerPhone: owner.phone, propertyType: index === 1 ? "Multi-family" : "Single-family", unitCount: index === 1 ? "4" : "1" }),
      },
    });
    const document = await db.applicationDocument.create({
      data: { tenantId: tenant.id, applicationId: application.id, name: sample.doc, category: "OWNERSHIP_EVIDENCE", storageKey: `demo/${application.id}/${sample.doc}`, mimeType: "application/pdf", sizeBytes: 180000 + index * 24000, scanStatus: "CLEAN" },
    });
    await db.applicationStatusHistory.create({
      data: { tenantId: tenant.id, applicationId: application.id, toStatus: "SUBMITTED", changedById: resident.id, note: "Application submitted through resident portal.", createdAt: submittedAt },
    });
    if (sample.status !== "SUBMITTED") {
      await db.applicationStatusHistory.create({
        data: { tenantId: tenant.id, applicationId: application.id, fromStatus: "SUBMITTED", toStatus: sample.status, changedById: staff.id, note: sample.status === "ADDITIONAL_INFO_REQUIRED" ? "Please provide the current lead safety certificate." : "Staff review recorded." },
      });
    }
    if (index < 2) {
      await db.aIReview.create({
        data: {
          tenantId: tenant.id,
          applicationId: application.id,
          documentId: document.id,
          provider: "local",
          model: "deterministic-review-v1",
          promptVersion: "rental-review-v1",
          status: "HUMAN_REVIEW_REQUIRED",
          summary: "The application form and uploaded document were compared with configured requirements.",
          factsJson: JSON.stringify([{ field: "ownerName", value: owner.displayName, source: "Application form" }]),
          suggestionsJson: JSON.stringify(index === 1 ? [{ type: "POTENTIALLY_MISSING", message: "Confirm whether the lead safety certificate has been provided.", consequential: false }] : []),
          sourcesJson: JSON.stringify([{ label: "Tenant-configured rental license requirements" }]),
        },
      });
    }
    if (sample.status === "LICENSE_ISSUED") {
      const issuedAt = new Date("2026-01-15T12:00:00Z");
      await db.license.create({ data: { tenantId: tenant.id, applicationId: application.id, propertyId: property.id, licenseNumber: "RL-2026-0088", issuedAt, expiresAt: new Date("2027-01-15T12:00:00Z") } });
    }
    await db.auditLog.create({ data: { tenantId: tenant.id, actorId: resident.id, action: "APPLICATION_SUBMITTED", resourceType: "Application", resourceId: application.id } });
  }
  await db.inspection.create({
    data: { tenantId: tenant.id, propertyId: (await db.property.findFirstOrThrow({ where: { tenantId: tenant.id } })).id, inspectorId: inspector.id, status: "SCHEDULED", scheduledAt: new Date(Date.now() + 7 * 86400000), checklistJson: JSON.stringify(["Smoke alarms", "Egress", "Exterior condition"]) },
  });
  await db.jurisdictionPolicy.create({
    data: { tenantId: tenant.id, jurisdictionId: jurisdiction.id, title: "Demo Rental Housing Standard", citation: "DEMO-RH-101", content: "Synthetic policy text for demonstration only. Not a real legal authority.", verifiedAt: new Date() },
  });
  await db.notification.create({ data: { tenantId: tenant.id, userId: resident.id, channel: "IN_APP", subject: "Additional information requested", body: "Demo City requested a synthetic lead safety certificate.", status: "SENT", sentAt: new Date() } });
  await db.auditLog.create({ data: { tenantId: tenant.id, actorId: admin.id, action: "DEMO_TENANT_CONFIGURED", resourceType: "Tenant", resourceId: tenant.id } });
  console.log("Seeded Demo City with synthetic municipal data.");
}

main().catch((error) => { console.error(error); process.exit(1); }).finally(() => db.$disconnect());
