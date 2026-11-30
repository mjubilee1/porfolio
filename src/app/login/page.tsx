"use client";

import { FormEvent, useState } from "react";
import { signIn } from "next-auth/react";
import Link from "next/link";

export default function LoginPage() {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const form = new FormData(event.currentTarget);
    const result = await signIn("credentials", {
      email: form.get("email"),
      password: form.get("password"),
      redirect: false,
    });
    if (result?.error) {
      setError("The email or password was not recognized.");
      setBusy(false);
      return;
    }
    const email = String(form.get("email"));
    window.location.href = email.startsWith("resident") ? "/resident" : email.startsWith("platform") ? "/platform" : "/portal";
  }

  return (
    <main style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: 24, background: "linear-gradient(135deg,#102a43,#1769aa)" }}>
      <div className="card" style={{ width: "min(440px,100%)", padding: 36 }}>
        <Link href="/" style={{ color: "var(--navy)", fontWeight: 900, fontSize: 20 }}>CivicOps</Link>
        <p className="eyebrow" style={{ marginTop: 32 }}>Demo City secure portal</p>
        <h1 style={{ color: "var(--navy)", fontSize: 32, marginBottom: 8 }}>Welcome back</h1>
        <p className="muted">Use a synthetic demonstration account.</p>
        <form onSubmit={submit} style={{ display: "grid", gap: 18, marginTop: 28 }}>
          <div className="field"><label htmlFor="email">Email address</label><input id="email" name="email" type="email" defaultValue="staff@demo.city" autoComplete="email" required /></div>
          <div className="field"><label htmlFor="password">Password</label><input id="password" name="password" type="password" defaultValue="DemoCity!2026" autoComplete="current-password" required /></div>
          {error && <p role="alert" style={{ color: "#b91c1c", margin: 0 }}>{error}</p>}
          <button className="btn btn-primary" type="submit" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
        </form>
        <div style={{ marginTop: 24, padding: 16, background: "var(--sky)", borderRadius: 8, fontSize: 13, lineHeight: 1.65 }}>
          <strong>Staff:</strong> staff@demo.city<br/><strong>Resident:</strong> resident@demo.city<br/><strong>Platform:</strong> platform@civicops.example<br/><strong>Password:</strong> DemoCity!2026
        </div>
      </div>
    </main>
  );
}
