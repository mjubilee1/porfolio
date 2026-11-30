import Link from "next/link";
import { requireTenant, requireUser } from "@/lib/auth";
import { db } from "@/lib/db";

export default async function ResidentDashboard() {
  const user = await requireUser(["RESIDENT"]);
  const tenantId = requireTenant(user);
  const applications = await db.application.findMany({ where: { tenantId, submittedById: user.id }, include: { property: true, licenses: true }, orderBy: { updatedAt: "desc" } });
  return <><div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: 20 }}><div><p className="eyebrow">Resident portal</p><h1 style={{ color: "var(--navy)", fontSize: 36, margin: "8px 0" }}>My rental licenses</h1><p className="muted">Track applications, respond to requests, and access issued licenses.</p></div><Link className="btn btn-primary" href="/resident/apply">Start a rental application</Link></div><div style={{ display: "grid", gap: 16, marginTop: 32 }}>{applications.map(app => <article className="card" key={app.id} style={{ padding: 24, display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: 18 }}><div><span className="eyebrow">{app.referenceNumber}</span><h2 style={{ color: "var(--navy)", margin: "8px 0" }}>{app.property.addressLine1}</h2><p className="muted" style={{ margin: 0 }}>Updated {app.updatedAt.toLocaleDateString("en-US")}</p></div><div style={{ textAlign: "right" }}><span className="status" data-status={app.status}>{app.status.replaceAll("_"," ")}</span>{app.licenses[0] && <p><strong>{app.licenses[0].licenseNumber}</strong><span className="muted" style={{ display: "block", fontSize: 13 }}>Expires {app.licenses[0].expiresAt.toLocaleDateString("en-US")}</span></p>}</div></article>)}{applications.length === 0 && <div className="card" style={{ padding: 32, textAlign: "center" }}><h2>No applications yet</h2><p className="muted">Register a property and submit your first rental license application.</p></div>}</div></>;
}
