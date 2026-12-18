import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AIlearna — Collegiate AI Time-Management Coach",
  description: "Scaffolded agentic AI study coach for busy university students. Privacy-first, deterministic scheduling guardrails.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[var(--bg-app)] text-[var(--text-main)] antialiased transition-colors duration-200">
        {children}
      </body>
    </html>
  );
}
