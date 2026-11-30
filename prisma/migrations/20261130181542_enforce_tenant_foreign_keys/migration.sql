-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_ApplicationDocument" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "tenantId" TEXT NOT NULL,
    "applicationId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "storageKey" TEXT NOT NULL,
    "mimeType" TEXT NOT NULL,
    "sizeBytes" INTEGER NOT NULL,
    "scanStatus" TEXT NOT NULL DEFAULT 'PENDING',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ApplicationDocument_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "ApplicationDocument_applicationId_fkey" FOREIGN KEY ("applicationId") REFERENCES "Application" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_ApplicationDocument" ("applicationId", "category", "createdAt", "id", "mimeType", "name", "scanStatus", "sizeBytes", "storageKey", "tenantId") SELECT "applicationId", "category", "createdAt", "id", "mimeType", "name", "scanStatus", "sizeBytes", "storageKey", "tenantId" FROM "ApplicationDocument";
DROP TABLE "ApplicationDocument";
ALTER TABLE "new_ApplicationDocument" RENAME TO "ApplicationDocument";
CREATE INDEX "ApplicationDocument_tenantId_applicationId_idx" ON "ApplicationDocument"("tenantId", "applicationId");
CREATE TABLE "new_ApplicationStatusHistory" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "tenantId" TEXT NOT NULL,
    "applicationId" TEXT NOT NULL,
    "fromStatus" TEXT,
    "toStatus" TEXT NOT NULL,
    "note" TEXT,
    "changedById" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ApplicationStatusHistory_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "ApplicationStatusHistory_applicationId_fkey" FOREIGN KEY ("applicationId") REFERENCES "Application" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_ApplicationStatusHistory" ("applicationId", "changedById", "createdAt", "fromStatus", "id", "note", "tenantId", "toStatus") SELECT "applicationId", "changedById", "createdAt", "fromStatus", "id", "note", "tenantId", "toStatus" FROM "ApplicationStatusHistory";
DROP TABLE "ApplicationStatusHistory";
ALTER TABLE "new_ApplicationStatusHistory" RENAME TO "ApplicationStatusHistory";
CREATE INDEX "ApplicationStatusHistory_tenantId_applicationId_createdAt_idx" ON "ApplicationStatusHistory"("tenantId", "applicationId", "createdAt");
CREATE TABLE "new_Role" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "tenantId" TEXT,
    "key" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    CONSTRAINT "Role_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_Role" ("description", "id", "key", "name", "tenantId") SELECT "description", "id", "key", "name", "tenantId" FROM "Role";
DROP TABLE "Role";
ALTER TABLE "new_Role" RENAME TO "Role";
CREATE UNIQUE INDEX "Role_tenantId_key_key" ON "Role"("tenantId", "key");
CREATE TABLE "new_WorkflowStep" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "tenantId" TEXT NOT NULL,
    "workflowId" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "sequence" INTEGER NOT NULL,
    "allowedRolesJson" TEXT NOT NULL,
    CONSTRAINT "WorkflowStep_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "WorkflowStep_workflowId_fkey" FOREIGN KEY ("workflowId") REFERENCES "Workflow" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_WorkflowStep" ("allowedRolesJson", "id", "key", "name", "sequence", "tenantId", "workflowId") SELECT "allowedRolesJson", "id", "key", "name", "sequence", "tenantId", "workflowId" FROM "WorkflowStep";
DROP TABLE "WorkflowStep";
ALTER TABLE "new_WorkflowStep" RENAME TO "WorkflowStep";
CREATE INDEX "WorkflowStep_tenantId_workflowId_sequence_idx" ON "WorkflowStep"("tenantId", "workflowId", "sequence");
CREATE UNIQUE INDEX "WorkflowStep_workflowId_key_key" ON "WorkflowStep"("workflowId", "key");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
