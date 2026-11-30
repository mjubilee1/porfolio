import { requireTenant, requireUser } from "@/lib/auth";
import { db } from "@/lib/db";

export default async function LicensesPage() {
  const tenantId = requireTenant(await requireUser());
  const licenses = await db.license.findMany({ where: { tenantId }, include: { property: true }, orderBy: { expiresAt: "asc" } });
  return <><p className="eyebrow">Rental licensing</p><h1 style={{ color: "var(--navy)" }}>License management</h1><p className="muted">Issued licenses, status, and renewal dates.</p><div className="card table-wrap" style={{ padding: 18, marginTop: 28 }}><table><thead><tr><th>License</th><th>Property</th><th>Status</th><th>Issued</th><th>Expires</th></tr></thead><tbody>{licenses.map(license => <tr key={license.id}><td><strong>{license.licenseNumber}</strong></td><td>{license.property.addressLine1}</td><td><span className="status" data-status="APPROVED">{license.status}</span></td><td>{license.issuedAt.toLocaleDateString("en-US")}</td><td>{license.expiresAt.toLocaleDateString("en-US")}</td></tr>)}</tbody></table></div></>;
}
