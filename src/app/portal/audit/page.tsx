import { requireTenant, requireUser } from "@/lib/auth";
import { db } from "@/lib/db";

export default async function AuditPage() {
  const tenantId = requireTenant(await requireUser(["MUNICIPAL_ADMIN", "MUNICIPAL_EMPLOYEE"]));
  const events = await db.auditLog.findMany({ where: { tenantId }, include: { actor: { select: { name: true } } }, orderBy: { createdAt: "desc" }, take: 100 });
  return <><p className="eyebrow">Governance</p><h1 style={{ color: "var(--navy)" }}>Audit history</h1><p className="muted">Append-only records of consequential user and AI workflow activity.</p><div className="card table-wrap" style={{ padding: 18, marginTop: 28 }}><table><thead><tr><th>Time</th><th>Actor</th><th>Action</th><th>Resource</th></tr></thead><tbody>{events.map(event => <tr key={event.id}><td>{event.createdAt.toLocaleString("en-US")}</td><td>{event.actor?.name ?? "System"}</td><td>{event.action.replaceAll("_"," ")}</td><td>{event.resourceType} · {event.resourceId.slice(0,8)}</td></tr>)}</tbody></table></div></>;
}
