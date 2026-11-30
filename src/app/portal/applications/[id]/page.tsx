import { notFound } from "next/navigation";
import { Bot, CheckCircle2, FileText, ShieldAlert } from "lucide-react";
import { requireTenant, requireUser } from "@/lib/auth";
import { getTenantApplication } from "@/lib/applications";
import { changeApplicationStatus, createLicense, runAIReview } from "@/app/actions";

export default async function ApplicationDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const tenantId = requireTenant(await requireUser());
  const app = await getTenantApplication(tenantId, id);
  if (!app) notFound();
  const form = JSON.parse(app.formDataJson) as Record<string, string>;
  const review = app.aiReviews[0];
  const suggestions = review ? JSON.parse(review.suggestionsJson) as Array<{ type: string; message: string }> : [];

  return (
    <>
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: 20 }}>
        <div><p className="eyebrow">{app.referenceNumber}</p><h1 style={{ color: "var(--navy)", margin: "8px 0" }}>{app.property.addressLine1}</h1><p className="muted">{app.submittedBy.name} · Submitted {app.submittedAt?.toLocaleDateString("en-US")}</p></div>
        <span className="status" data-status={app.status} style={{ alignSelf: "start" }}>{app.status.replaceAll("_"," ")}</span>
      </div>
      <div className="portal-detail" style={{ display: "grid", gridTemplateColumns: "minmax(0,1.5fr) minmax(280px,.8fr)", gap: 24, marginTop: 28 }}>
        <div style={{ display: "grid", gap: 20 }}>
          <section className="card" style={{ padding: 26 }}><h2 style={{ color: "var(--navy)", marginTop: 0 }}>Application details</h2><dl style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))", gap: 20 }}>
            {[["Property type",form.propertyType],["Units",form.unitCount],["Owner",form.ownerName],["Phone",form.ownerPhone],["Jurisdiction",app.property.city],["Assigned to",app.assignedTo?.name ?? "Unassigned"]].map(([label,value]) => <div key={label}><dt className="muted" style={{ fontSize: 12, fontWeight: 800, textTransform: "uppercase" }}>{label}</dt><dd style={{ margin: "6px 0 0", fontWeight: 700 }}>{value}</dd></div>)}
          </dl></section>
          <section className="card" style={{ padding: 26 }}><h2 style={{ color: "var(--navy)", marginTop: 0 }}>Documents</h2>{app.documents.map(doc => <div key={doc.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderTop: "1px solid var(--line)", paddingBlock: 16 }}><span style={{ display: "flex", alignItems: "center", gap: 10 }}><FileText color="#1769aa"/><span><strong>{doc.name}</strong><small className="muted" style={{ display: "block" }}>{doc.category.replaceAll("_"," ")} · {Math.round(doc.sizeBytes/1000)} KB</small></span></span><span className="status" data-status="APPROVED">{doc.scanStatus}</span></div>)}</section>
          <section className="card" style={{ padding: 26 }}>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 16 }}><div><h2 style={{ color: "var(--navy)", margin: 0 }}>AI-assisted review</h2><p className="muted">Suggestions only. A municipal employee must verify all findings.</p></div><Bot color="#1769aa"/></div>
            {review ? <div><div style={{ padding: 16, background: "var(--sky)", borderRadius: 8 }}><strong>Summary</strong><p style={{ marginBottom: 0 }}>{review.summary}</p></div>{suggestions.length ? suggestions.map((item, index) => <div key={index} style={{ display: "flex", gap: 10, paddingBlock: 14, borderBottom: "1px solid var(--line)" }}><ShieldAlert size={19} color="#b45309"/><span><strong>{item.type.replaceAll("_"," ")}</strong><span className="muted" style={{ display: "block", marginTop: 4 }}>{item.message}</span></span></div>) : <p style={{ display: "flex", gap: 8 }}><CheckCircle2 color="#15803d"/> No potentially missing configured requirements found.</p>}<small className="muted">Provider: {review.provider}/{review.model} · Status: {review.status.replaceAll("_"," ")}</small></div> : <form action={runAIReview}><input type="hidden" name="applicationId" value={app.id}/><button className="btn btn-primary" type="submit">Run assistive review</button></form>}
          </section>
        </div>
        <aside>
          <section className="card" style={{ padding: 22 }}><h2 style={{ color: "var(--navy)", marginTop: 0 }}>Review actions</h2>
            {["SUBMITTED","UNDER_REVIEW","ADDITIONAL_INFO_REQUIRED"].includes(app.status) && <form action={changeApplicationStatus} style={{ display: "grid", gap: 14 }}><input type="hidden" name="applicationId" value={app.id}/><div className="field"><label htmlFor="note">Internal note</label><textarea id="note" name="note" rows={3} placeholder="Document the reason for this action"/></div><div className="field"><label htmlFor="toStatus">Next status</label><select id="toStatus" name="toStatus" defaultValue={app.status === "SUBMITTED" ? "UNDER_REVIEW" : "ADDITIONAL_INFO_REQUIRED"}>{app.status === "SUBMITTED" && <option value="UNDER_REVIEW">Start review</option>}{app.status === "UNDER_REVIEW" && <><option value="ADDITIONAL_INFO_REQUIRED">Request information</option><option value="APPROVED">Approve</option><option value="REJECTED">Reject</option></>}{app.status === "ADDITIONAL_INFO_REQUIRED" && <option value="UNDER_REVIEW">Resume review</option>}</select></div><button className="btn btn-primary">Update application</button></form>}
            {app.status === "APPROVED" && <form action={createLicense}><input type="hidden" name="applicationId" value={app.id}/><button className="btn btn-primary" style={{ width: "100%" }}>Issue rental license</button></form>}
            {app.licenses[0] && <div style={{ padding: 16, background: "#dcfce7", borderRadius: 8 }}><strong>License {app.licenses[0].licenseNumber}</strong><p style={{ marginBottom: 0 }}>Expires {app.licenses[0].expiresAt.toLocaleDateString("en-US")}</p></div>}
          </section>
          <section className="card" style={{ padding: 22, marginTop: 20 }}><h2 style={{ color: "var(--navy)", marginTop: 0 }}>Audit trail</h2>{app.statusHistory.map(event => <div key={event.id} style={{ borderLeft: "2px solid #9dbbd1", padding: "0 0 18px 14px" }}><strong style={{ fontSize: 13 }}>{event.toStatus.replaceAll("_"," ")}</strong><small className="muted" style={{ display: "block", marginTop: 3 }}>{event.createdAt.toLocaleString("en-US")}</small>{event.note && <p style={{ fontSize: 13 }}>{event.note}</p>}</div>)}</section>
        </aside>
      </div>
    </>
  );
}
