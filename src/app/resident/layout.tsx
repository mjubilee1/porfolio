import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { SignOutButton } from "@/components/sign-out-button";

export default async function ResidentLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser(["RESIDENT"]);
  return <div style={{ minHeight: "100vh" }}><header style={{ background: "var(--navy)", color: "white" }}><div className="shell resident-header" style={{ minHeight: 72, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 20 }}><Link href="/resident" style={{ fontSize: 20, fontWeight: 900 }}>Demo City Resident Services</Link><nav style={{ display: "flex", alignItems: "center", gap: 18 }}><Link href="/resident">My applications</Link><Link href="/resident/apply">New application</Link><SignOutButton/></nav></div></header><main className="shell" style={{ paddingBlock: 42 }}><p className="muted" style={{ textAlign: "right", fontSize: 13 }}>Signed in as {user.name}</p>{children}</main></div>;
}
