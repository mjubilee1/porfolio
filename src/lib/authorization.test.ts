import { describe, expect, it } from "vitest";
import { can } from "./authorization";

describe("role permissions", () => {
  it("allows municipal staff to review applications", () => {
    expect(can("MUNICIPAL_EMPLOYEE", "application:review")).toBe(true);
  });

  it("prevents residents from issuing licenses", () => {
    expect(can("RESIDENT", "license:issue")).toBe(false);
  });

  it("denies unknown roles by default", () => {
    expect(can("UNKNOWN", "application:review")).toBe(false);
  });
});
