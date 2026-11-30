import { requireTenant, requireUser } from "@/lib/auth";
import { db } from "@/lib/db";

export default async function PropertiesPage() {
  const tenantId = requireTenant(await requireUser());
  const properties = await db.property.findMany({ where: { tenantId }, include: { owners: { include: { owner: true } }, licenses: true }, orderBy: { addressLine1: "asc" } });
  return <><p className="eyebrow">Records</p><h1 style={{ color: "var(--navy)" }}>Properties</h1><p className="muted">Tenant-scoped rental property records and licensing history.</p><div className="card table-wrap" style={{ padding: 18, marginTop: 28 }}><table><thead><tr><th>Address</th><th>Owner</th><th>Type</th><th>Units</th><th>Licenses</th></tr></thead><tbody>{properties.map(property => <tr key={property.id}><td><strong>{property.addressLine1}</strong><span className="muted" style={{ display: "block", fontSize: 12 }}>{property.city}, {property.region} {property.postalCode}</span></td><td>{property.owners.find(owner => owner.isPrimary)?.owner.displayName ?? "Not recorded"}</td><td>{property.propertyType}</td><td>{property.unitCount}</td><td>{property.licenses.length}</td></tr>)}</tbody></table></div></>;
}
