import Link from "next/link";
import { AlertCircle, ArrowRight, CheckCircle2, Clock3, Files } from "lucide-react";
import { requireTenant, requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { listTenantApplications } from "@/lib/applications";

export default async function StaffDashboard() {
  const user = await requireUser();
  const tenantId = requireTenant(user);
  const [applications, activeLicenses, expiringLicenses] = await Promise.all([
    listTenantApplications(tenantId),
    db.license.count({ where: { tenantId, status: "ACTIVE" } }),
    db.license.count({ where: { tenantId, status: "ACTIVE", expiresAt: { lte: new Date(Date.now() + 90 * 86400000) } } }),
  ]);
  const reviewCount = applications.filter((app) => ["SUBMITTED", "UNDER_REVIEW"].includes(app.status)).length;
  const infoCount = applications.filter((app) => app.status === "ADDITIONAL_INFO_REQUIRED").length;
  const metrics = [
    ["Awaiting review", reviewCount, Clock3, "#1769aa"],
    ["Information required", infoCount, AlertCircle, "#b45309"],
    ["Active licenses", activeLicenses, CheckCircle2, "#15803d"],
    ["Expiring in 90 days", expiringLicenses, Files, "#7c3aed"],
  ] as const;
  return (
    <>
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: 16, alignItems: "end" }}><div><p className="eyebrow">Rental licensing</p><h1 style={{ color: "var(--navy)", margin: "8px 0", fontSize: 34 }}>Good afternoon, {user.name?.split(" ")[0]}</h1><p className="muted">Here is what needs attention across Demo City.</p></div><Link href="/portal/applications" className="btn btn-primary">Open application queue <ArrowRight size={17}/></Link></div>
      <section aria-label="Key metrics" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(190px,1fr))", gap: 16, marginTop: 32 }}>
        {metrics.map(([label, count, Icon, color]) => <article className="card" key={label} style={{ padding: 22 }}><div style={{ display: "flex", justifyContent: "space-between" }}><span className="muted" style={{ fontSize: 14, fontWeight: 700 }}>{label}</span><Icon color={color} size={21}/></div><strong style={{ display: "block", color: "var(--navy)", fontSize: 36, marginTop: 14 }}>{count}</strong></article>)}
      </section>
      <section className="card" style={{ marginTop: 28, padding: 24 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><div><h2 style={{ margin: 0, color: "var(--navy)" }}>Recent applications</h2><p className="muted" style={{ marginBottom: 0 }}>Most recently updated submissions</p></div><Link href="/portal/applications" style={{ color: "var(--blue)", fontWeight: 800 }}>View all</Link></div>
        <div className="table-wrap" style={{ marginTop: 18 }}><table><thead><tr><th>Reference</th><th>Property</th><th>Applicant</th><th>Status</th><th>Updated</th></tr></thead><tbody>
          {applications.slice(0, 6).map((app) => <tr key={app.id}><td><Link href={`/portal/applications/${app.id}`} style={{ color: "var(--blue)", fontWeight: 800 }}>{app.referenceNumber}</Link></td><td>{app.property.addressLine1}</td><td>{JSON.parse(app.formDataJson).ownerName}</td><td><span className="status" data-status={app.status}>{app.status.replaceAll("_"," ")}</span></td><td>{app.updatedAt.toLocaleDateString("en-US")}</td></tr>)}
        </tbody></table></div>
      </section>
    </>
  );
}
