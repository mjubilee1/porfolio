import Link from "next/link";
import { ArrowRight, Building2, ClipboardCheck, FileSearch, ShieldCheck } from "lucide-react";

const solutions = [
  { title: "Rental licensing", text: "Configure applications, review documents, issue licenses, and manage renewals.", icon: ClipboardCheck },
  { title: "Permitting", text: "A roadmap-ready foundation for configurable residential and commercial permits.", icon: Building2 },
  { title: "Code enforcement", text: "Future case management for complaints, violations, deadlines, and evidence.", icon: FileSearch },
];

export default function MarketingHome() {
  return (
    <main>
      <header style={{ background: "#fff", borderBottom: "1px solid var(--line)" }}>
        <div className="shell" style={{ minHeight: 72, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 24 }}>
          <Link href="/" style={{ display: "flex", alignItems: "center", gap: 10, fontWeight: 900, color: "var(--navy)", fontSize: 20 }}>
            <span aria-hidden style={{ width: 34, height: 34, borderRadius: 9, background: "var(--navy)", color: "white", display: "grid", placeItems: "center" }}>C</span>
            CivicOps
          </Link>
          <nav aria-label="Primary" className="desktop-only" style={{ display: "flex", gap: 28, color: "var(--muted)", fontWeight: 700, fontSize: 14 }}>
            <a href="#product">Product</a><a href="#solutions">Solutions</a><Link href="/security">Security</Link><Link href="/contact">Contact</Link>
          </nav>
          <div style={{ display: "flex", gap: 10 }}><Link className="btn btn-secondary" href="/login">Sign in</Link><Link className="btn btn-primary desktop-only" href="/contact">Request a demo</Link></div>
        </div>
      </header>

      <section style={{ background: "linear-gradient(135deg, #f8fbfd 0%, #e8f1f8 100%)", borderBottom: "1px solid var(--line)" }}>
        <div className="shell" style={{ minHeight: 590, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", alignItems: "center", gap: 56, paddingBlock: 72 }}>
          <div>
            <p className="eyebrow">Modern government infrastructure</p>
            <h1 style={{ color: "var(--navy)", fontSize: "clamp(2.6rem, 6vw, 4.8rem)", lineHeight: 1.02, letterSpacing: "-.045em", margin: "16px 0 24px" }}>Municipal work, made simpler.</h1>
            <p className="muted" style={{ fontSize: 20, lineHeight: 1.65, maxWidth: 650 }}>CivicOps brings applications, records, approvals, and resident communication into one configurable platform—starting with rental licensing.</p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 32 }}><Link className="btn btn-primary" href="/contact">Request a demo <ArrowRight size={17} /></Link><a className="btn btn-secondary" href="#product">Explore the platform</a></div>
            <p className="muted" style={{ fontSize: 13, marginTop: 20 }}>Built for cities, towns, and counties. Demo data is entirely synthetic.</p>
          </div>
          <div className="card" style={{ padding: 18 }} aria-label="Application queue preview">
            <div style={{ display: "flex", justifyContent: "space-between", padding: "8px 8px 20px" }}><strong>Rental applications</strong><span className="status">Demo City</span></div>
            {[["DC-RL-2026-0012","118 Harbor Avenue","UNDER REVIEW"],["DC-RL-2026-0011","42 Maple Street","INFO REQUIRED"],["DC-RL-2026-0010","760 Civic Plaza","APPROVED"]].map(([ref,address,status]) => (
              <div key={ref} style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: 12, borderTop: "1px solid var(--line)", padding: "18px 8px" }}>
                <div><strong style={{ display: "block" }}>{address}</strong><span className="muted" style={{ fontSize: 13 }}>{ref}</span></div><span className="status" style={{ alignSelf: "center" }}>{status}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="product" className="shell" style={{ paddingBlock: 96 }}>
        <div style={{ maxWidth: 700 }}><p className="eyebrow">One operational foundation</p><h2 style={{ color: "var(--navy)", fontSize: 42, margin: "12px 0" }}>Purpose-built around municipal workflows</h2><p className="muted" style={{ fontSize: 18, lineHeight: 1.7 }}>Configurable forms and workflows help departments move away from disconnected spreadsheets, inboxes, and paper files without hardcoding one jurisdiction&apos;s process.</p></div>
        <div id="solutions" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 20, marginTop: 44 }}>
          {solutions.map(({ title, text, icon: Icon }, index) => <article className="card" key={title} style={{ padding: 28 }}><Icon color="#1769aa" size={28}/><p className="eyebrow" style={{ marginTop: 24 }}>{index === 0 ? "Available in MVP" : "Architectural roadmap"}</p><h3 style={{ color: "var(--navy)", fontSize: 22 }}>{title}</h3><p className="muted" style={{ lineHeight: 1.6 }}>{text}</p></article>)}
        </div>
      </section>

      <section style={{ background: "var(--navy)", color: "white", paddingBlock: 88 }}>
        <div className="shell" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 48, alignItems: "center" }}>
          <div><ShieldCheck size={36}/><h2 style={{ fontSize: 38, marginBottom: 14 }}>Human decisions stay human.</h2><p style={{ color: "#c5d5e4", lineHeight: 1.7, fontSize: 18 }}>AI assists with extraction, completeness checks, and drafting. It never approves, rejects, or issues a government license independently.</p></div>
          <div className="card" style={{ color: "var(--ink)", padding: 28 }}><strong>Government-readiness principles</strong><ul className="muted" style={{ lineHeight: 2 }}><li>Backend-enforced tenant isolation</li><li>Role-based authorization</li><li>Traceable application and AI audit events</li><li>Accessible interfaces targeting WCAG 2.2 AA</li></ul><Link href="/security" style={{ color: "var(--blue)", fontWeight: 800 }}>Read our security approach →</Link></div>
        </div>
      </section>

      <footer style={{ background: "#081b2c", color: "#b9cad8", paddingBlock: 34 }}><div className="shell" style={{ display: "flex", flexWrap: "wrap", gap: 20, justifyContent: "space-between" }}><span>© 2026 CivicOps. Product concept in development.</span><span>No government partnerships or certifications are implied.</span></div></footer>
    </main>
  );
}
