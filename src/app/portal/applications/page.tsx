import Link from "next/link";
import { Search } from "lucide-react";
import { requireTenant, requireUser } from "@/lib/auth";
import { listTenantApplications } from "@/lib/applications";

export default async function ApplicationQueue() {
  const tenantId = requireTenant(await requireUser());
  const applications = await listTenantApplications(tenantId);
  return (
    <>
      <p className="eyebrow">Rental licensing</p><h1 style={{ color: "var(--navy)", fontSize: 34, margin: "8px 0" }}>Application queue</h1><p className="muted">Review, assign, and advance tenant-scoped applications.</p>
      <div className="card" style={{ marginTop: 28, padding: 18 }}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginBottom: 16 }}>
          <label className="field" htmlFor="application-search" style={{ flex: "1 1 260px" }}><span className="sr-only">Search applications</span><div style={{ display: "flex", alignItems: "center", border: "1px solid var(--line)", borderRadius: 8, paddingInline: 12 }}><Search size={17} color="#627385"/><input id="application-search" name="search" aria-label="Search applications" placeholder="Search reference, address, or applicant" style={{ border: 0 }}/></div></label>
          <select id="status-filter" name="status" aria-label="Filter by status" style={{ minHeight: 44, border: "1px solid var(--line)", borderRadius: 8, paddingInline: 12 }}><option>All statuses</option><option>Submitted</option><option>Under review</option><option>Information required</option></select>
        </div>
        <div className="table-wrap"><table><thead><tr><th>Reference</th><th>Address</th><th>Type</th><th>Status</th><th>Documents</th><th>Assigned</th></tr></thead><tbody>
          {applications.map((app) => <tr key={app.id}><td><Link href={`/portal/applications/${app.id}`} style={{ color: "var(--blue)", fontWeight: 800 }}>{app.referenceNumber}</Link></td><td>{app.property.addressLine1}<span className="muted" style={{ display: "block", fontSize: 12 }}>{app.property.city}, {app.property.region}</span></td><td>{app.applicationType.name}</td><td><span className="status" data-status={app.status}>{app.status.replaceAll("_"," ")}</span></td><td>{app.documents.length}</td><td>{app.assignedTo?.name ?? "Unassigned"}</td></tr>)}
        </tbody></table></div>
      </div>
    </>
  );
}
