import Link from "next/link";
import { Bell, Building2, ClipboardList, FileClock, LayoutDashboard, Settings } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { SignOutButton } from "@/components/sign-out-button";

const links = [
  ["/portal", "Dashboard", LayoutDashboard],
  ["/portal/applications", "Applications", ClipboardList],
  ["/portal/properties", "Properties", Building2],
  ["/portal/licenses", "Licenses", FileClock],
  ["/portal/audit", "Audit history", Bell],
  ["/portal/settings", "Settings", Settings],
] as const;

export default async function PortalLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser(["MUNICIPAL_ADMIN", "MUNICIPAL_EMPLOYEE", "PLATFORM_ADMIN"]);
  return (
    <div className="portal-shell" style={{ minHeight: "100vh", display: "grid", gridTemplateColumns: "240px minmax(0, 1fr)" }}>
      <aside className="desktop-only" style={{ background: "var(--navy)", color: "white", padding: 22 }}>
        <Link href="/portal" style={{ display: "block", fontSize: 20, fontWeight: 900, margin: "8px 8px 34px" }}>CivicOps</Link>
        <p style={{ color: "#8fb3ce", fontSize: 12, margin: "0 8px 14px", textTransform: "uppercase", letterSpacing: ".1em" }}>Demo City</p>
        <nav aria-label="Staff portal" style={{ display: "grid", gap: 6 }}>
          {links.map(([href, label, Icon]) => <Link key={href} href={href} style={{ display: "flex", gap: 11, alignItems: "center", minHeight: 44, padding: "10px 12px", borderRadius: 8, color: "#d8e6f0", fontSize: 14, fontWeight: 700 }}><Icon size={18}/>{label}</Link>)}
        </nav>
      </aside>
      <div>
        <header style={{ minHeight: 72, background: "white", borderBottom: "1px solid var(--line)", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 28px", gap: 12 }}>
          <div><strong>{user.name}</strong><span className="muted" style={{ display: "block", fontSize: 12 }}>{user.role.replaceAll("_", " ")}</span></div><details className="mobile-staff-nav"><summary>Menu</summary><nav aria-label="Mobile staff navigation">{links.map(([href, label]) => <Link key={href} href={href}>{label}</Link>)}</nav></details><SignOutButton />
        </header>
        <main style={{ padding: "clamp(18px, 4vw, 42px)" }}>{children}</main>
      </div>
    </div>
  );
}
