"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { assertPermission } from "@/lib/authorization";
import { requireTenant, requireUser } from "@/lib/auth";
import { issueLicense, transitionApplication } from "@/lib/applications";
import { getAIProvider } from "@/lib/ai/provider";

const municipalitySchema = z.object({
  name: z.string().min(2),
  slug: z.string().regex(/^[a-z0-9-]+$/),
  timezone: z.string().min(3),
  currency: z.string().length(3),
});

export async function createMunicipality(formData: FormData) {
  const user = await requireUser(["PLATFORM_ADMIN"]);
  assertPermission(user.role, "tenant:create");
  const data = municipalitySchema.parse(Object.fromEntries(formData));
  const tenant = await db.tenant.create({
    data: {
      name: data.name,
      slug: data.slug,
      timezone: data.timezone,
      currency: data.currency.toUpperCase(),
      jurisdictions: { create: { name: data.name, type: "MUNICIPALITY" } },
      auditLogs: {
        create: {
          actorId: user.id,
          action: "TENANT_CREATED",
          resourceType: "Tenant",
          resourceId: "pending",
          metadataJson: JSON.stringify({ createdByPlatformAdmin: user.id }),
        },
      },
    },
  });
  await db.auditLog.updateMany({
    where: { tenantId: tenant.id, resourceId: "pending" },
    data: { resourceId: tenant.id },
  });
  revalidatePath("/platform");
}

export async function configureRentalApplication(formData: FormData) {
  const user = await requireUser(["MUNICIPAL_ADMIN"]);
  const tenantId = requireTenant(user);
  assertPermission(user.role, "tenant:configure");
  const data = z.object({
    applicationTypeId: z.string(),
    name: z.string().min(3),
    requirements: z.string().min(3),
    fee: z.coerce.number().min(0).max(100000),
  }).parse(Object.fromEntries(formData));
  const applicationType = await db.applicationType.findFirst({
    where: { id: data.applicationTypeId, tenantId },
    include: { feeSchedules: { orderBy: { effectiveFrom: "desc" }, take: 1 } },
  });
  if (!applicationType) throw new Error("Application type not found");
  await db.$transaction(async (tx) => {
    await tx.applicationType.update({
      where: { id: applicationType.id },
      data: {
        name: data.name,
        requirementsJson: JSON.stringify(data.requirements.split("\n").map((item) => item.trim()).filter(Boolean)),
      },
    });
    if (applicationType.feeSchedules[0]) {
      await tx.feeSchedule.update({
        where: { id: applicationType.feeSchedules[0].id },
        data: { amountMinor: Math.round(data.fee * 100) },
      });
    }
    await tx.auditLog.create({
      data: {
        tenantId,
        actorId: user.id,
        action: "APPLICATION_TYPE_CONFIGURED",
        resourceType: "ApplicationType",
        resourceId: applicationType.id,
      },
    });
  });
  revalidatePath("/portal/settings");
}

const applicationSchema = z.object({
  applicationTypeId: z.string().min(1),
  addressLine1: z.string().min(4),
  city: z.string().min(2),
  region: z.string().length(2),
  postalCode: z.string().min(5),
  propertyType: z.string().min(1),
  unitCount: z.coerce.number().int().min(1).max(500),
  ownerName: z.string().min(2),
  ownerPhone: z.string().min(7),
  documentName: z.string().min(3),
});

export async function submitRentalApplication(formData: FormData) {
  const user = await requireUser(["RESIDENT"]);
  const tenantId = requireTenant(user);
  const data = applicationSchema.parse(Object.fromEntries(formData));
  const type = await db.applicationType.findFirst({
    where: { id: data.applicationTypeId, tenantId, isActive: true },
  });
  const jurisdiction = await db.jurisdiction.findFirst({ where: { tenantId } });
  if (!type || !jurisdiction) throw new Error("Rental licensing is not configured");

  const sequence = (await db.application.count({ where: { tenantId } })) + 1;
  await db.$transaction(async (tx) => {
    const property = await tx.property.create({
      data: {
        tenantId,
        jurisdictionId: jurisdiction.id,
        addressLine1: data.addressLine1,
        city: data.city,
        region: data.region.toUpperCase(),
        postalCode: data.postalCode,
        propertyType: data.propertyType,
        unitCount: data.unitCount,
      },
    });
    const owner = await tx.propertyOwner.create({
      data: {
        tenantId,
        userId: user.id,
        displayName: data.ownerName,
        email: user.email ?? "",
        phone: data.ownerPhone,
      },
    });
    await tx.propertyOwnership.create({
      data: { propertyId: property.id, ownerId: owner.id, isPrimary: true },
    });
    const application = await tx.application.create({
      data: {
        tenantId,
        applicationTypeId: type.id,
        propertyId: property.id,
        submittedById: user.id,
        referenceNumber: `DC-RL-${new Date().getFullYear()}-${String(sequence).padStart(4, "0")}`,
        status: "SUBMITTED",
        submittedAt: new Date(),
        formDataJson: JSON.stringify({
          ownerName: data.ownerName,
          ownerPhone: data.ownerPhone,
          propertyType: data.propertyType,
          unitCount: data.unitCount,
        }),
      },
    });
    await tx.applicationDocument.create({
      data: {
        tenantId,
        applicationId: application.id,
        name: data.documentName,
        category: "OWNERSHIP_EVIDENCE",
        storageKey: `demo/${application.id}/${data.documentName.replace(/[^a-zA-Z0-9.-]/g, "_")}`,
        mimeType: "application/pdf",
        sizeBytes: 128_000,
        scanStatus: "CLEAN",
      },
    });
    await tx.applicationStatusHistory.create({
      data: {
        tenantId,
        applicationId: application.id,
        toStatus: "SUBMITTED",
        changedById: user.id,
        note: "Application submitted by resident.",
      },
    });
    await tx.auditLog.create({
      data: {
        tenantId,
        actorId: user.id,
        action: "APPLICATION_SUBMITTED",
        resourceType: "Application",
        resourceId: application.id,
      },
    });
  });
  revalidatePath("/resident");
}

export async function changeApplicationStatus(formData: FormData) {
  const user = await requireUser(["MUNICIPAL_ADMIN", "MUNICIPAL_EMPLOYEE"]);
  const tenantId = requireTenant(user);
  assertPermission(user.role, "application:review");
  const data = z
    .object({
      applicationId: z.string(),
      toStatus: z.enum(["UNDER_REVIEW", "ADDITIONAL_INFO_REQUIRED", "APPROVED", "REJECTED"]),
      note: z.string().max(1000).optional(),
    })
    .parse(Object.fromEntries(formData));
  await transitionApplication({ tenantId, actorId: user.id, ...data });
  revalidatePath(`/portal/applications/${data.applicationId}`);
  revalidatePath("/portal");
}

export async function createLicense(formData: FormData) {
  const user = await requireUser(["MUNICIPAL_ADMIN", "MUNICIPAL_EMPLOYEE"]);
  const tenantId = requireTenant(user);
  assertPermission(user.role, "license:issue");
  const applicationId = z.string().parse(formData.get("applicationId"));
  await issueLicense({ tenantId, applicationId, actorId: user.id });
  revalidatePath(`/portal/applications/${applicationId}`);
  revalidatePath("/portal");
}

export async function runAIReview(formData: FormData) {
  const user = await requireUser(["MUNICIPAL_ADMIN", "MUNICIPAL_EMPLOYEE"]);
  const tenantId = requireTenant(user);
  const applicationId = z.string().parse(formData.get("applicationId"));
  const application = await db.application.findFirst({
    where: { id: applicationId, tenantId },
    include: { applicationType: true, documents: true },
  });
  if (!application) throw new Error("Application not found");
  const requirements = JSON.parse(application.applicationType.requirementsJson) as string[];
  const result = await getAIProvider().review({
    application: JSON.parse(application.formDataJson),
    requirements,
    documentNames: application.documents.map((document) => document.name),
  });
  await db.$transaction([
    db.aIReview.create({
      data: {
        tenantId,
        applicationId,
        provider: result.provider,
        model: result.model,
        promptVersion: "rental-review-v1",
        status: "HUMAN_REVIEW_REQUIRED",
        summary: result.summary,
        factsJson: JSON.stringify(result.verifiedFacts),
        suggestionsJson: JSON.stringify(result.suggestions),
        sourcesJson: JSON.stringify(result.sources),
      },
    }),
    db.auditLog.create({
      data: {
        tenantId,
        actorId: user.id,
        action: "AI_REVIEW_GENERATED",
        resourceType: "Application",
        resourceId: applicationId,
        metadataJson: JSON.stringify({ provider: result.provider, humanReviewRequired: true }),
      },
    }),
  ]);
  revalidatePath(`/portal/applications/${applicationId}`);
}
