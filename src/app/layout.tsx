import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "CivicOps | Modern municipal operations", template: "%s | CivicOps" },
  description: "AI-assisted municipal operations software for local government.",
  icons: { icon: "/favicon.svg" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
