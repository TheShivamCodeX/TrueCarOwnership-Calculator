"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { isAuthenticated } from "../lib/auth";

const FEATURES = [
  {
    icon: "📊",
    title: "5-Year Breakdown",
    desc: "See every rupee you'll spend over 5 years — depreciation, fuel, EMI, insurance, and maintenance in one view.",
    color: "#7c3aed",
    delay: "0ms",
  },
  {
    icon: "⚖️",
    title: "Compare Any Two Cars",
    desc: "Put any two Indian cars head-to-head. Same fuel price, same usage — a perfectly fair side-by-side cost analysis.",
    color: "#06b6d4",
    delay: "100ms",
  },
  {
    icon: "📄",
    title: "Export PDF Report",
    desc: "Download a professional PDF breakdown to share with family or your CA before making the big decision.",
    color: "#10b981",
    delay: "200ms",
  },
  {
    icon: "🚗",
    title: "Real Indian Cars",
    desc: "Pre-loaded with 50+ real Indian car variants across Maruti, Hyundai, Tata, Honda, Kia, and more brands.",
    color: "#f59e0b",
    delay: "300ms",
  },
  {
    icon: "⚡",
    title: "Live Calculations",
    desc: "Every slider and dropdown updates results instantly — no waiting, no page reload, just real-time insights.",
    color: "#a855f7",
    delay: "400ms",
  },
  {
    icon: "🎯",
    title: "Smart Insights",
    desc: "Discover your biggest cost driver, depreciation cliff warnings, and monthly affordability analysis.",
    color: "#ef4444",
    delay: "500ms",
  },
];

const STEPS = [
  { num: "01", icon: "🚗", title: "Select Your Car", desc: "Pick from 50+ Indian car variants. Brand, model, and variant — all pre-loaded with real data." },
  { num: "02", icon: "⚙️", title: "Set Your Parameters", desc: "Adjust down payment, loan tenure, monthly driving distance, fuel price, and more." },
  { num: "03", icon: "📈", title: "See the Full Picture", desc: "Get interactive charts, year-by-year breakdown, and a downloadable PDF report instantly." },
];

const STATS = [
  { value: "50+", label: "Car Variants" },
  { value: "5", label: "Year Projection" },
  { value: "6", label: "Cost Factors" },
  { value: "∞", label: "Scenarios" },
];

export default function HomePage() {
  const router = useRouter();
  const [isAuth, setIsAuth] = useState(false);
  const [heroVisible, setHeroVisible] = useState(false);

  useEffect(() => {
    setIsAuth(isAuthenticated());
    const t = setTimeout(() => setHeroVisible(true), 50);
    return () => clearTimeout(t);
  }, []);

  const handleCTA = () => {
    if (isAuth) {
      router.push("/calculator");
    } else {
      router.push("/login");
    }
  };

  return (
    <div className="home-root">
      {/* ── HERO SECTION ── */}
      <section className="hero-section" aria-label="Hero">
        {/* Animated background orbs */}
        <div className="hero-orb hero-orb-1" />
        <div className="hero-orb hero-orb-2" />
        <div className="hero-orb hero-orb-3" />

        {/* Floating particles */}
        <div className="particles-wrap" aria-hidden="true">
          {[...Array(8)].map((_, i) => (
            <div
              key={i}
              className="particle"
              style={{
                left: `${10 + i * 11}%`,
                top: `${20 + (i % 3) * 25}%`,
                animationDelay: `${i * 0.8}s`,
                animationDuration: `${4 + (i % 3)}s`,
              }}
            />
          ))}
        </div>

        <div className={`hero-content section-wrapper ${heroVisible ? "hero-visible" : ""}`}>
          {/* Badge */}
          <div className="hero-badge animate-slide-up" style={{ animationDelay: "0ms" }}>
            <span className="hero-badge-dot" />
            <span>Free · No Signup Required to Explore</span>
          </div>

          {/* Headline */}
          <h1 className="hero-headline animate-slide-up" style={{ animationDelay: "80ms" }}>
            Don&apos;t Just See the{" "}
            <span className="gradient-text">Sticker Price</span>
            <br />
            Know the{" "}
            <span className="gradient-text">True Cost</span>
          </h1>

          {/* Subtext */}
          <p className="hero-sub animate-slide-up" style={{ animationDelay: "160ms" }}>
            Most car buyers only see the ex-showroom price. Our calculator reveals every hidden cost —
            depreciation, fuel, EMIs, insurance & maintenance — visualised over{" "}
            <strong>5 full years</strong>. Built for the Indian market.
          </p>

          {/* CTA Buttons */}
          <div className="hero-cta-row animate-slide-up" style={{ animationDelay: "240ms" }}>
            <button
              id="hero-cta-primary"
              className="btn-primary hero-btn-primary"
              onClick={handleCTA}
            >
              <span>🚀</span>
              {isAuth ? "Open Calculator" : "Get Started Free"}
            </button>
            <button
              id="hero-cta-secondary"
              className="btn-secondary hero-btn-secondary"
              onClick={() => document.getElementById("features")?.scrollIntoView({ behavior: "smooth" })}
            >
              <span>✨</span>
              See Features
            </button>
          </div>

          {/* Stats row */}
          <div className="hero-stats animate-slide-up" style={{ animationDelay: "320ms" }}>
            {STATS.map((s) => (
              <div key={s.label} className="hero-stat">
                <span className="hero-stat-value">{s.value}</span>
                <span className="hero-stat-label">{s.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Hero car visual */}
        <div className="hero-car-wrap animate-float" aria-hidden="true">
          <div className="hero-car-card">
            <div className="hero-car-screen">
              <div className="hero-mock-label">Total 5-Year Cost</div>
              <div className="hero-mock-value">₹12.4 <span>Lakhs</span></div>
              <div className="hero-mock-bars">
                {[
                  { label: "Depreciation", w: "72%", color: "#7c3aed" },
                  { label: "Fuel", w: "55%", color: "#06b6d4" },
                  { label: "Interest", w: "38%", color: "#f59e0b" },
                  { label: "Insurance", w: "28%", color: "#10b981" },
                  { label: "Maintenance", w: "20%", color: "#a855f7" },
                ].map((b) => (
                  <div key={b.label} className="hero-mock-bar-row">
                    <span className="hero-mock-bar-label">{b.label}</span>
                    <div className="hero-mock-bar-track">
                      <div className="hero-mock-bar-fill" style={{ width: b.w, background: b.color }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── FEATURES SECTION ── */}
      <section className="features-section" id="features" aria-label="Features">
        <div className="section-wrapper">
          <div className="section-label">What&apos;s Included</div>
          <h2 className="section-heading">
            Everything you need to make a{" "}
            <span className="gradient-text">smarter decision</span>
          </h2>
          <p className="section-sub">
            No spreadsheets. No guesswork. Just clear, visual, real-time cost analysis built for Indian car buyers.
          </p>

          <div className="features-grid">
            {FEATURES.map((f) => (
              <div
                key={f.title}
                className="feature-card feature-card-hover"
                style={{ animationDelay: f.delay }}
              >
                <div
                  className="feature-icon"
                  style={{
                    background: `${f.color}18`,
                    border: `1px solid ${f.color}35`,
                    color: f.color,
                  }}
                >
                  {f.icon}
                </div>
                <h3 className="feature-title">{f.title}</h3>
                <p className="feature-desc">{f.desc}</p>
                <div className="feature-shine" style={{ background: `linear-gradient(135deg, ${f.color}10, transparent)` }} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section className="how-section" aria-label="How it works">
        <div className="section-wrapper">
          <div className="section-label">Simple as 1-2-3</div>
          <h2 className="section-heading">
            How it <span className="gradient-text">works</span>
          </h2>

          <div className="steps-row">
            {STEPS.map((s, i) => (
              <React.Fragment key={s.num}>
                <div className="step-card">
                  <div className="step-num">{s.num}</div>
                  <div className="step-icon">{s.icon}</div>
                  <h3 className="step-title">{s.title}</h3>
                  <p className="step-desc">{s.desc}</p>
                </div>
                {i < STEPS.length - 1 && (
                  <div className="step-arrow" aria-hidden="true">→</div>
                )}
              </React.Fragment>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA BANNER ── */}
      <section className="cta-section" aria-label="Call to action">
        <div className="cta-orb cta-orb-1" />
        <div className="cta-orb cta-orb-2" />
        <div className="section-wrapper cta-inner">
          <div className="cta-emoji">🚗💡</div>
          <h2 className="cta-heading">
            Ready to discover the{" "}
            <span className="gradient-text">real cost</span> of your dream car?
          </h2>
          <p className="cta-sub">
            Join thousands of smart Indian car buyers who use TCO Calculator before making their decision.
          </p>
          <button
            id="cta-bottom-btn"
            className="btn-primary cta-btn animate-glow-pulse"
            onClick={handleCTA}
          >
            <span>🚀</span>
            {isAuth ? "Open Calculator" : "Start Calculating Now — It's Free"}
          </button>
          <p className="cta-note">No sign-up required to browse · OTP verification to save results</p>
        </div>
      </section>

      <style jsx>{`
        .home-root {
          min-height: 100vh;
          background: var(--bg-base);
        }

        /* ── HERO ── */
        .hero-section {
          position: relative;
          overflow: hidden;
          padding: 80px 0 60px;
          display: grid;
          grid-template-columns: 1fr;
          gap: 40px;
          align-items: center;
        }

        @media (min-width: 1024px) {
          .hero-section {
            grid-template-columns: 1fr 480px;
            padding: 100px 0 80px;
            gap: 0;
          }

          .hero-section .section-wrapper {
            padding-right: 0;
          }
        }

        /* Orbs */
        .hero-orb {
          position: absolute;
          border-radius: 50%;
          filter: blur(80px);
          pointer-events: none;
        }

        .hero-orb-1 {
          width: 600px;
          height: 600px;
          background: rgba(124,58,237,0.15);
          top: -200px;
          left: -200px;
          animation: particle-drift 8s ease-in-out infinite;
        }

        .hero-orb-2 {
          width: 400px;
          height: 400px;
          background: rgba(6,182,212,0.1);
          bottom: -100px;
          right: 200px;
          animation: particle-drift 10s ease-in-out infinite;
          animation-delay: 3s;
        }

        .hero-orb-3 {
          width: 300px;
          height: 300px;
          background: rgba(168,85,247,0.08);
          top: 200px;
          right: -100px;
          animation: particle-drift 7s ease-in-out infinite;
          animation-delay: 1.5s;
        }

        /* Particles */
        .particles-wrap {
          position: absolute;
          inset: 0;
          pointer-events: none;
          overflow: hidden;
        }

        .particle {
          position: absolute;
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: rgba(124,58,237,0.5);
          animation: particle-drift linear infinite;
        }

        /* Hero content */
        .hero-content {
          position: relative;
          z-index: 2;
          display: flex;
          flex-direction: column;
          gap: 24px;
        }

        .hero-badge {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 6px 16px;
          background: rgba(124,58,237,0.1);
          border: 1px solid rgba(124,58,237,0.25);
          border-radius: 999px;
          font-size: 0.8125rem;
          font-weight: 500;
          color: var(--text-accent);
          width: fit-content;
        }

        .hero-badge-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: var(--accent-green);
          animation: blink 1.5s infinite;
        }

        @keyframes blink {
          0%,100% { opacity: 1; }
          50%       { opacity: 0.3; }
        }

        .hero-headline {
          font-size: clamp(2rem, 5vw, 3.5rem);
          font-weight: 900;
          letter-spacing: -0.04em;
          color: var(--text-primary);
          line-height: 1.05;
          font-family: var(--font-outfit), sans-serif;
          transition: color var(--transition-slow);
        }

        .hero-sub {
          font-size: clamp(0.9375rem, 2vw, 1.0625rem);
          color: var(--text-secondary);
          max-width: 560px;
          line-height: 1.7;
          transition: color var(--transition-slow);
        }

        .hero-cta-row {
          display: flex;
          gap: 14px;
          flex-wrap: wrap;
          align-items: center;
        }

        .hero-btn-primary {
          padding: 15px 32px !important;
          font-size: 1.0625rem !important;
          border-radius: var(--radius-lg) !important;
        }

        .hero-btn-secondary {
          padding: 15px 26px !important;
          font-size: 1rem !important;
          border-radius: var(--radius-lg) !important;
        }

        /* Stats */
        .hero-stats {
          display: flex;
          gap: 32px;
          flex-wrap: wrap;
          padding-top: 8px;
        }

        .hero-stat {
          display: flex;
          flex-direction: column;
          gap: 2px;
        }

        .hero-stat-value {
          font-size: 1.75rem;
          font-weight: 900;
          color: var(--text-primary);
          letter-spacing: -0.04em;
          font-family: var(--font-outfit), sans-serif;
          line-height: 1;
          background: linear-gradient(135deg, var(--accent-tertiary), var(--accent-secondary));
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .hero-stat-label {
          font-size: 0.75rem;
          color: var(--text-muted);
          font-weight: 500;
        }

        /* Hero car mock */
        .hero-car-wrap {
          position: relative;
          z-index: 2;
          display: flex;
          justify-content: center;
          padding: 0 20px;
        }

        @media (min-width: 1024px) {
          .hero-car-wrap {
            padding-right: 40px;
          }
        }

        .hero-car-card {
          width: 100%;
          max-width: 400px;
          background: var(--bg-card);
          border: 1px solid rgba(124,58,237,0.35);
          border-radius: var(--radius-xl);
          padding: 24px;
          box-shadow: 0 0 60px rgba(124,58,237,0.2), 0 40px 80px rgba(0,0,0,0.4);
        }

        .hero-car-screen {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .hero-mock-label {
          font-size: 0.75rem;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          color: var(--text-muted);
          font-weight: 600;
        }

        .hero-mock-value {
          font-size: 2.5rem;
          font-weight: 900;
          color: var(--text-primary);
          letter-spacing: -0.05em;
          font-family: var(--font-outfit), sans-serif;
          line-height: 1;
        }

        .hero-mock-value span {
          font-size: 1rem;
          color: var(--text-muted);
          font-weight: 500;
          vertical-align: middle;
        }

        .hero-mock-bars {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .hero-mock-bar-row {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .hero-mock-bar-label {
          font-size: 0.6875rem;
          color: var(--text-muted);
          width: 90px;
          flex-shrink: 0;
        }

        .hero-mock-bar-track {
          flex: 1;
          height: 6px;
          background: var(--border-subtle);
          border-radius: 9999px;
          overflow: hidden;
        }

        .hero-mock-bar-fill {
          height: 100%;
          border-radius: 9999px;
          opacity: 0.85;
          transition: width 1s cubic-bezier(0.4,0,0.2,1);
        }

        /* ── FEATURES ── */
        .features-section {
          padding: 90px 0;
          position: relative;
        }

        .features-section::before {
          content: "";
          position: absolute;
          inset: 0;
          background: linear-gradient(180deg, transparent, rgba(124,58,237,0.03), transparent);
          pointer-events: none;
        }

        .section-label {
          font-size: 0.75rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.12em;
          color: var(--text-accent);
          margin-bottom: 12px;
        }

        .section-heading {
          font-size: clamp(1.625rem, 4vw, 2.5rem);
          font-weight: 900;
          letter-spacing: -0.04em;
          color: var(--text-primary);
          line-height: 1.1;
          font-family: var(--font-outfit), sans-serif;
          margin-bottom: 14px;
          transition: color var(--transition-slow);
        }

        .section-sub {
          font-size: 1rem;
          color: var(--text-secondary);
          max-width: 560px;
          line-height: 1.7;
          margin-bottom: 56px;
          transition: color var(--transition-slow);
        }

        .features-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
          gap: 20px;
        }

        .feature-card {
          background: var(--bg-card);
          border: 1px solid var(--border-subtle);
          border-radius: var(--radius-xl);
          padding: 28px;
          position: relative;
          overflow: hidden;
        }

        .feature-icon {
          width: 52px;
          height: 52px;
          border-radius: 14px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.5rem;
          margin-bottom: 18px;
          flex-shrink: 0;
        }

        .feature-title {
          font-size: 1.0625rem;
          font-weight: 700;
          color: var(--text-primary);
          letter-spacing: -0.02em;
          margin-bottom: 10px;
          transition: color var(--transition-slow);
        }

        .feature-desc {
          font-size: 0.875rem;
          color: var(--text-secondary);
          line-height: 1.65;
          transition: color var(--transition-slow);
        }

        .feature-shine {
          position: absolute;
          top: 0;
          right: 0;
          width: 160px;
          height: 160px;
          border-radius: 50%;
          pointer-events: none;
          opacity: 0.5;
          transform: translate(30%, -30%);
        }

        /* ── HOW IT WORKS ── */
        .how-section {
          padding: 90px 0;
          background: linear-gradient(180deg, transparent, rgba(124,58,237,0.04) 50%, transparent);
        }

        .steps-row {
          display: flex;
          flex-direction: column;
          gap: 24px;
          margin-top: 48px;
        }

        @media (min-width: 768px) {
          .steps-row {
            flex-direction: row;
            align-items: flex-start;
          }
        }

        .step-card {
          flex: 1;
          background: var(--bg-card);
          border: 1px solid var(--border-subtle);
          border-radius: var(--radius-xl);
          padding: 28px;
          transition: border-color var(--transition-normal);
        }

        .step-card:hover {
          border-color: var(--border-accent);
        }

        .step-num {
          font-size: 0.6875rem;
          font-weight: 800;
          color: var(--text-accent);
          letter-spacing: 0.1em;
          margin-bottom: 12px;
          font-family: var(--font-outfit), sans-serif;
        }

        .step-icon {
          font-size: 2rem;
          margin-bottom: 14px;
        }

        .step-title {
          font-size: 1.125rem;
          font-weight: 700;
          color: var(--text-primary);
          margin-bottom: 10px;
          letter-spacing: -0.02em;
          transition: color var(--transition-slow);
        }

        .step-desc {
          font-size: 0.875rem;
          color: var(--text-secondary);
          line-height: 1.65;
          transition: color var(--transition-slow);
        }

        .step-arrow {
          display: none;
          font-size: 1.5rem;
          color: var(--text-muted);
          padding-top: 60px;
          flex-shrink: 0;
        }

        @media (min-width: 768px) {
          .step-arrow { display: block; }
        }

        /* ── CTA BANNER ── */
        .cta-section {
          padding: 90px 0;
          position: relative;
          overflow: hidden;
        }

        .cta-orb {
          position: absolute;
          border-radius: 50%;
          filter: blur(80px);
          pointer-events: none;
        }

        .cta-orb-1 {
          width: 500px;
          height: 500px;
          background: rgba(124,58,237,0.15);
          top: -150px;
          right: -100px;
        }

        .cta-orb-2 {
          width: 400px;
          height: 400px;
          background: rgba(6,182,212,0.1);
          bottom: -100px;
          left: -100px;
        }

        .cta-inner {
          position: relative;
          z-index: 2;
          text-align: center;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 20px;
        }

        .cta-emoji {
          font-size: 3rem;
        }

        .cta-heading {
          font-size: clamp(1.625rem, 4vw, 2.75rem);
          font-weight: 900;
          letter-spacing: -0.04em;
          color: var(--text-primary);
          font-family: var(--font-outfit), sans-serif;
          max-width: 700px;
          line-height: 1.1;
          transition: color var(--transition-slow);
        }

        .cta-sub {
          font-size: 1rem;
          color: var(--text-secondary);
          max-width: 500px;
          line-height: 1.7;
          transition: color var(--transition-slow);
        }

        .cta-btn {
          padding: 18px 40px !important;
          font-size: 1.125rem !important;
          border-radius: var(--radius-lg) !important;
        }

        .cta-note {
          font-size: 0.75rem;
          color: var(--text-muted);
          margin-top: -4px;
        }
      `}</style>
    </div>
  );
}
