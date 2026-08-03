"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function Footer() {
  const router = useRouter();

  return (
    <footer className="shared-footer">
      <div className="shared-footer-inner">
        {/* Left: Brand */}
        <div className="footer-brand">
          <div className="footer-logo">
            <span style={{ fontSize: "1.125rem" }}>🚗</span>
            <span className="footer-logo-name">TCO Calculator</span>
          </div>
          <p className="footer-copy" style={{ marginTop: 6 }}>
            Know the true cost before you buy.
          </p>
        </div>

        {/* Center: Links */}
        <nav className="footer-links" aria-label="Footer navigation">
          <button className="footer-link" onClick={() => router.push("/")}>
            Home
          </button>
          <button className="footer-link" onClick={() => router.push("/calculator")}>
            Calculator
          </button>
          <button className="footer-link" onClick={() => router.push("/calculator?tab=compare")}>
            Compare Cars
          </button>
        </nav>

        {/* Right: Disclaimer */}
        <p className="footer-copy footer-disclaimer">
          Estimates based on standard Indian market data. Ex-showroom prices & ARAI mileage as of 2025.
          For informational purposes only.
        </p>
      </div>

      <style jsx>{`
        .footer-brand {
          display: flex;
          flex-direction: column;
        }

        .footer-logo {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .footer-logo-name {
          font-weight: 700;
          color: var(--text-primary);
          font-size: 0.9375rem;
          font-family: var(--font-outfit), sans-serif;
          transition: color var(--transition-slow);
        }

        .footer-disclaimer {
          max-width: 280px;
          line-height: 1.5;
        }

        @media (max-width: 767px) {
          .footer-disclaimer { max-width: 100%; }
        }
      `}</style>
    </footer>
  );
}
