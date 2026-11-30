import Link from "next/link";

const controls = [
  ["Tenant isolation", "Tenant identifiers are required in backend queries and covered by automated isolation tests."],
  ["Authorization", "Role and permission checks protect consequential staff and resident actions."],
  ["Auditability", "Status changes, license issuance, submissions, and AI reviews create attributable events."],
  ["AI governance", "AI output is separated into facts and suggestions, logged, and always requires human review."],
  ["Document safety", "Uploads are treated as untrusted. Production rollout requires private storage and malware scanning."],
  ["Data protection", "TLS, managed encryption at rest, backups, retention, legal holds, and incident response are deployment controls."],
];

export default function SecurityPage() {
  return <main><header style={{ background: "white", borderBottom: "1px solid var(--line)" }}><div className="shell" style={{ minHeight: 72, display: "flex", alignItems: "center", justifyContent: "space-between" }}><Link href="/" style={{ fontWeight: 900, fontSize: 20, color: "var(--navy)" }}>CivicOps</Link><Link href="/contact" className="btn btn-primary">Request a demo</Link></div></header><section style={{ background: "var(--navy)", color: "white", paddingBlock: 90 }}><div className="shell"><p className="eyebrow" style={{ color: "#8bc4ef" }}>Security and privacy</p><h1 style={{ fontSize: 52, maxWidth: 760 }}>Government readiness is a product requirement.</h1><p style={{ color: "#c5d5e4", fontSize: 19, lineHeight: 1.7, maxWidth: 760 }}>CivicOps is being designed for accountable municipal operations. This page describes implemented foundations and roadmap controls; it does not claim certifications that have not been obtained.</p></div></section><section className="shell" style={{ paddingBlock: 72 }}><div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))", gap: 20 }}>{controls.map(([title,text]) => <article className="card" style={{ padding: 26 }} key={title}><h2 style={{ color: "var(--navy)", fontSize: 21 }}>{title}</h2><p className="muted" style={{ lineHeight: 1.7 }}>{text}</p></article>)}</div><div style={{ marginTop: 40, padding: 24, borderLeft: "4px solid #f59e0b", background: "#fffbeb" }}><strong>Current status</strong><p style={{ marginBottom: 0 }}>This MVP is not SOC 2, FedRAMP, StateRAMP, or ISO certified. See SECURITY.md for the control roadmap and production gates.</p></div></section></main>;
}
