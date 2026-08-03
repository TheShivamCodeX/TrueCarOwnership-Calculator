"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { isAuthenticated } from "../lib/auth";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    if (!isAuthenticated()) {
      router.replace("/login");
    } else {
      setChecked(true);
    }
  }, [router]);

  if (!checked) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "var(--bg-base)",
          flexDirection: "column",
          gap: 16,
        }}
      >
        <div className="auth-spinner-large" />
        <p style={{ color: "var(--text-muted)", fontSize: "0.875rem" }}>Checking session…</p>

        <style jsx>{`
          .auth-spinner-large {
            width: 40px;
            height: 40px;
            border: 3px solid rgba(124,58,237,0.2);
            border-top-color: var(--accent-primary);
            border-radius: 50%;
            animation: spin-slow 0.8s linear infinite;
          }
          @keyframes spin-slow {
            from { transform: rotate(0deg); }
            to   { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  return <>{children}</>;
}
