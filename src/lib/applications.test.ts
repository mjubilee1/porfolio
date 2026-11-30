import { beforeEach, describe, expect, it, vi } from "vitest";

const { findFirst, findMany } = vi.hoisted(() => ({
  findFirst: vi.fn(),
  findMany: vi.fn(),
}));

vi.mock("./db", () => ({
  db: {
    application: { findFirst, findMany },
  },
}));

import { getTenantApplication, isAllowedTransition, listTenantApplications } from "./applications";

describe("tenant-isolated application access", () => {
  beforeEach(() => vi.clearAllMocks());

  it("always scopes detail reads by both record and tenant", async () => {
    findFirst.mockResolvedValue(null);
    await getTenantApplication("tenant-a", "application-1");
    expect(findFirst).toHaveBeenCalledWith(
      expect.objectContaining({ where: { id: "application-1", tenantId: "tenant-a" } }),
    );
  });

  it("always scopes queue reads by tenant", async () => {
    findMany.mockResolvedValue([]);
    await listTenantApplications("tenant-b");
    expect(findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { tenantId: "tenant-b" } }),
    );
  });
});

describe("workflow transitions", () => {
  it("permits configured review transitions", () => {
    expect(isAllowedTransition("UNDER_REVIEW", "APPROVED")).toBe(true);
  });

  it("does not permit direct draft approval", () => {
    expect(isAllowedTransition("DRAFT", "APPROVED")).toBe(false);
  });
});
