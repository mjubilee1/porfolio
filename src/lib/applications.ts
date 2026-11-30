import { db } from "./db";

export async function listTenantApplications(tenantId: string) {
  return db.application.findMany({
    where: { tenantId },
    include: {
      property: true,
      applicationType: true,
      assignedTo: { select: { name: true } },
      documents: true,
      aiReviews: { orderBy: { createdAt: "desc" }, take: 1 },
    },
    orderBy: { updatedAt: "desc" },
  });
}

export async function getTenantApplication(tenantId: string, id: string) {
  return db.application.findFirst({
    where: { id, tenantId },
    include: {
      property: true,
      applicationType: true,
      submittedBy: { select: { id: true, name: true, email: true } },
      assignedTo: { select: { name: true } },
      documents: true,
      statusHistory: { orderBy: { createdAt: "desc" } },
      aiReviews: { orderBy: { createdAt: "desc" } },
      licenses: true,
    },
  });
}

const transitions: Record<string, string[]> = {
  DRAFT: ["SUBMITTED"],
  SUBMITTED: ["UNDER_REVIEW"],
  UNDER_REVIEW: ["ADDITIONAL_INFO_REQUIRED", "APPROVED", "REJECTED"],
  ADDITIONAL_INFO_REQUIRED: ["SUBMITTED", "UNDER_REVIEW"],
  APPROVED: ["LICENSE_ISSUED"],
  REJECTED: [],
  LICENSE_ISSUED: [],
};

export function isAllowedTransition(from: string, to: string) {
  return transitions[from]?.includes(to) ?? false;
}

export async function transitionApplication(input: {
  tenantId: string;
  applicationId: string;
  actorId: string;
  toStatus: string;
  note?: string;
}) {
  return db.$transaction(async (tx) => {
    const application = await tx.application.findFirst({
      where: { id: input.applicationId, tenantId: input.tenantId },
    });
    if (!application) throw new Error("Application not found");
    if (!isAllowedTransition(application.status, input.toStatus)) {
      throw new Error(`Invalid transition from ${application.status} to ${input.toStatus}`);
    }

    await tx.application.update({
      where: { id: application.id },
      data: {
        status: input.toStatus,
        decidedAt: ["APPROVED", "REJECTED"].includes(input.toStatus) ? new Date() : undefined,
      },
    });
    await tx.applicationStatusHistory.create({
      data: {
        tenantId: input.tenantId,
        applicationId: application.id,
        fromStatus: application.status,
        toStatus: input.toStatus,
        note: input.note,
        changedById: input.actorId,
      },
    });
    await tx.auditLog.create({
      data: {
        tenantId: input.tenantId,
        actorId: input.actorId,
        action: "APPLICATION_STATUS_CHANGED",
        resourceType: "Application",
        resourceId: application.id,
        metadataJson: JSON.stringify({ from: application.status, to: input.toStatus }),
      },
    });
    return application.id;
  });
}

export async function issueLicense(input: {
  tenantId: string;
  applicationId: string;
  actorId: string;
}) {
  return db.$transaction(async (tx) => {
    const application = await tx.application.findFirst({
      where: { id: input.applicationId, tenantId: input.tenantId, status: "APPROVED" },
    });
    if (!application) throw new Error("Only an approved tenant application can be licensed");
    const issuedAt = new Date();
    const expiresAt = new Date(issuedAt);
    expiresAt.setFullYear(expiresAt.getFullYear() + 1);
    const license = await tx.license.create({
      data: {
        tenantId: input.tenantId,
        applicationId: application.id,
        propertyId: application.propertyId,
        licenseNumber: `RL-${issuedAt.getFullYear()}-${application.referenceNumber.split("-").pop()}`,
        issuedAt,
        expiresAt,
      },
    });
    await tx.application.update({
      where: { id: application.id },
      data: { status: "LICENSE_ISSUED" },
    });
    await tx.applicationStatusHistory.create({
      data: {
        tenantId: input.tenantId,
        applicationId: application.id,
        fromStatus: "APPROVED",
        toStatus: "LICENSE_ISSUED",
        changedById: input.actorId,
      },
    });
    await tx.auditLog.create({
      data: {
        tenantId: input.tenantId,
        actorId: input.actorId,
        action: "LICENSE_ISSUED",
        resourceType: "License",
        resourceId: license.id,
      },
    });
    return license;
  });
}
