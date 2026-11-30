export const roles = {
  PLATFORM_ADMIN: ["platform:manage", "tenant:create", "audit:read"],
  MUNICIPAL_ADMIN: ["tenant:configure", "staff:manage", "application:review", "license:issue", "audit:read"],
  MUNICIPAL_EMPLOYEE: ["application:review", "application:assign", "license:issue"],
  INSPECTOR: ["inspection:read_assigned", "inspection:complete"],
  RESIDENT: ["property:create_own", "application:create_own", "application:read_own"],
} as const;

export type Role = keyof typeof roles;
export type Permission = (typeof roles)[Role][number];

export function can(role: string, permission: string) {
  return role in roles && (roles[role as Role] as readonly string[]).includes(permission);
}

export function assertPermission(role: string, permission: string) {
  if (!can(role, permission)) throw new Error("Forbidden");
}
