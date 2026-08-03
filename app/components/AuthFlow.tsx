"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { generateOTP, verifyOTP, isEmail, isPhone } from "../lib/auth";

type Step = "identifier" | "otp" | "success";

export default function AuthFlow() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("identifier");
  const [identifier, setIdentifier] = useState("");
  const [identifierError, setIdentifierError] = useState("");
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [otpError, setOtpError] = useState("");
  const [devOtp, setDevOtp] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [shakeOtp, setShakeOtp] = useState(false);

  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Countdown timer for resend
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setTimeout(() => setResendCooldown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [resendCooldown]);

  // Auto-focus first OTP input when step changes
  useEffect(() => {
    if (step === "otp") {
      setTimeout(() => inputRefs.current[0]?.focus(), 100);
    }
  }, [step]);

  const validateIdentifier = (value: string): string => {
    if (!value.trim()) return "Please enter your phone number or email address.";
    if (!isEmail(value) && !isPhone(value))
      return "Enter a valid 10-digit Indian mobile number or email address.";
    return "";
  };

  const handleSendOtp = async () => {
    const err = validateIdentifier(identifier);
    if (err) { setIdentifierError(err); return; }
    setIdentifierError("");
    setIsLoading(true);
    // Simulate network delay
    await new Promise((r) => setTimeout(r, 1200));
    const code = generateOTP(identifier.trim());
    setDevOtp(code);
    setIsLoading(false);
    setStep("otp");
    setResendCooldown(30);
  };

  const handleResend = async () => {
    if (resendCooldown > 0) return;
    setIsLoading(true);
    await new Promise((r) => setTimeout(r, 800));
    const code = generateOTP(identifier.trim());
    setDevOtp(code);
    setOtp(["", "", "", "", "", ""]);
    setOtpError("");
    setIsLoading(false);
    setResendCooldown(30);
    setTimeout(() => inputRefs.current[0]?.focus(), 100);
  };

  const handleOtpDigit = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return; // digits only
    const newOtp = [...otp];
    newOtp[index] = value.slice(-1); // only last digit
    setOtp(newOtp);
    setOtpError("");
    // Auto-advance
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
    // Auto-submit when all 6 filled
    if (newOtp.every((d) => d !== "") && value) {
      setTimeout(() => handleVerify(newOtp), 150);
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleOtpPaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (!pasted) return;
    const newOtp = [...otp];
    pasted.split("").forEach((d, i) => { if (i < 6) newOtp[i] = d; });
    setOtp(newOtp);
    const nextEmpty = newOtp.findIndex((d) => !d);
    const focusIdx = nextEmpty === -1 ? 5 : nextEmpty;
    inputRefs.current[focusIdx]?.focus();
    if (newOtp.every((d) => d !== "")) {
      setTimeout(() => handleVerify(newOtp), 150);
    }
  };

  const handleVerify = useCallback(
    async (otpArray?: string[]) => {
      const code = (otpArray ?? otp).join("");
      if (code.length < 6) { setOtpError("Please enter the complete 6-digit code."); return; }
      setIsLoading(true);
      await new Promise((r) => setTimeout(r, 900));
      const result = verifyOTP(code);
      setIsLoading(false);
      if (result.success) {
        setStep("success");
        setTimeout(() => router.push("/calculator"), 1500);
      } else {
        setShakeOtp(true);
        setOtpError("Incorrect OTP. Please try again.");
        setOtp(["", "", "", "", "", ""]);
        setTimeout(() => {
          setShakeOtp(false);
          inputRefs.current[0]?.focus();
        }, 500);
      }
    },
    [otp, router]
  );

  const identifierType = isEmail(identifier) ? "email" : "mobile number";

  return (
    <div className="auth-page">
      {/* Background orbs */}
      <div
        className="hero-glow-orb"
        style={{ width: 400, height: 400, background: "rgba(124,58,237,0.15)", top: -100, left: -100 }}
      />
      <div
        className="hero-glow-orb"
        style={{ width: 300, height: 300, background: "rgba(6,182,212,0.1)", bottom: -80, right: -80 }}
      />

      <div className="auth-card animate-scale-in">
        {/* Logo */}
        <div className="auth-logo">
          <div className="auth-logo-icon animate-glow-pulse">🚗</div>
          <div>
            <p className="auth-logo-name">TCO Calculator</p>
            <p className="auth-logo-tagline">Know the true cost of ownership</p>
          </div>
        </div>

        {/* ── Step 1: Enter identifier ── */}
        {step === "identifier" && (
          <div className="auth-step animate-slide-up">
            <h1 className="auth-title">Welcome Back</h1>
            <p className="auth-subtitle">
              Enter your mobile number or email to get started
            </p>

            <div className="auth-field-group">
              <label className="auth-label" htmlFor="auth-identifier">
                Mobile Number or Email
              </label>
              <div className="auth-input-wrap">
                <span className="auth-input-icon">
                  {isEmail(identifier) ? "📧" : "📱"}
                </span>
                <input
                  id="auth-identifier"
                  type="text"
                  className={`input-field auth-input ${identifierError ? "auth-input--error" : ""}`}
                  placeholder="e.g. 9876543210 or you@email.com"
                  value={identifier}
                  onChange={(e) => {
                    setIdentifier(e.target.value);
                    if (identifierError) setIdentifierError("");
                  }}
                  onKeyDown={(e) => e.key === "Enter" && handleSendOtp()}
                  autoComplete="tel"
                  autoFocus
                />
              </div>
              {identifierError && (
                <p className="auth-error">{identifierError}</p>
              )}
            </div>

            <button
              id="btn-send-otp"
              className="btn-primary auth-submit-btn"
              onClick={handleSendOtp}
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <span className="auth-spinner" />
                  Sending OTP…
                </>
              ) : (
                <>
                  <span>✉️</span>
                  Send OTP
                </>
              )}
            </button>

            <p className="auth-terms">
              By continuing, you agree to our{" "}
              <span className="auth-terms-link">Terms of Service</span> and{" "}
              <span className="auth-terms-link">Privacy Policy</span>.
            </p>
          </div>
        )}

        {/* ── Step 2: Enter OTP ── */}
        {step === "otp" && (
          <div className="auth-step animate-slide-up">
            <button className="auth-back-btn" onClick={() => { setStep("identifier"); setOtp(["","","","","",""]); setOtpError(""); }}>
              ← Back
            </button>

            <h1 className="auth-title">Enter OTP</h1>
            <p className="auth-subtitle">
              We sent a 6-digit code to your {identifierType}{" "}
              <strong style={{ color: "var(--text-primary)" }}>
                {identifier}
              </strong>
            </p>

            {/* Dev mode OTP hint */}
            {devOtp && (
              <div className="dev-otp-banner">
                <span className="dev-otp-badge">🔧 Dev Mode</span>
                <span>Your OTP is:</span>
                <strong className="dev-otp-code">{devOtp}</strong>
                <span style={{ fontSize: "0.6875rem", color: "var(--text-muted)" }}>
                  (Shown for development — hidden in production)
                </span>
              </div>
            )}

            {/* OTP Input Boxes */}
            <div className={`otp-input-row ${shakeOtp ? "animate-otp-shake" : ""}`}>
              {otp.map((digit, i) => (
                <input
                  key={i}
                  ref={(el) => { inputRefs.current[i] = el; }}
                  id={`otp-digit-${i}`}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  className={`otp-digit ${digit ? "filled" : ""}`}
                  onChange={(e) => handleOtpDigit(i, e.target.value)}
                  onKeyDown={(e) => handleOtpKeyDown(i, e)}
                  onPaste={i === 0 ? handleOtpPaste : undefined}
                  autoComplete="one-time-code"
                />
              ))}
            </div>

            {otpError && <p className="auth-error" style={{ textAlign: "center" }}>{otpError}</p>}

            <button
              id="btn-verify-otp"
              className="btn-primary auth-submit-btn"
              onClick={() => handleVerify()}
              disabled={isLoading || otp.some((d) => !d)}
            >
              {isLoading ? (
                <>
                  <span className="auth-spinner" />
                  Verifying…
                </>
              ) : (
                <>
                  <span>✅</span>
                  Verify OTP
                </>
              )}
            </button>

            <div className="resend-row">
              {resendCooldown > 0 ? (
                <span className="resend-text">
                  Resend OTP in <strong>{resendCooldown}s</strong>
                </span>
              ) : (
                <button className="resend-btn" onClick={handleResend} disabled={isLoading}>
                  Resend OTP
                </button>
              )}
            </div>
          </div>
        )}

        {/* ── Step 3: Success ── */}
        {step === "success" && (
          <div className="auth-step auth-success animate-scale-in">
            <div className="success-icon">✅</div>
            <h1 className="auth-title">You&apos;re in!</h1>
            <p className="auth-subtitle">
              Authentication successful. Taking you to the calculator…
            </p>
            <div className="auth-spinner-large" />
          </div>
        )}
      </div>

      <style jsx>{`
        .auth-logo {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 32px;
          padding-bottom: 28px;
          border-bottom: 1px solid var(--border-subtle);
        }

        .auth-logo-icon {
          width: 48px;
          height: 48px;
          border-radius: 14px;
          background: linear-gradient(135deg, var(--accent-primary), var(--accent-secondary));
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.5rem;
          flex-shrink: 0;
        }

        .auth-logo-name {
          font-size: 1.125rem;
          font-weight: 800;
          color: var(--text-primary);
          font-family: var(--font-outfit), sans-serif;
          letter-spacing: -0.03em;
        }

        .auth-logo-tagline {
          font-size: 0.75rem;
          color: var(--text-muted);
          margin-top: 2px;
        }

        .auth-step {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .auth-title {
          font-size: 1.625rem;
          font-weight: 800;
          color: var(--text-primary);
          letter-spacing: -0.04em;
          font-family: var(--font-outfit), sans-serif;
          line-height: 1.1;
        }

        .auth-subtitle {
          font-size: 0.9rem;
          color: var(--text-secondary);
          line-height: 1.6;
          margin-top: -8px;
        }

        .auth-field-group {
          display: flex;
          flex-direction: column;
          gap: 7px;
        }

        .auth-label {
          font-size: 0.8125rem;
          font-weight: 600;
          color: var(--text-secondary);
        }

        .auth-input-wrap {
          position: relative;
        }

        .auth-input-icon {
          position: absolute;
          left: 14px;
          top: 50%;
          transform: translateY(-50%);
          font-size: 1rem;
          line-height: 1;
          pointer-events: none;
        }

        .auth-input {
          padding-left: 42px !important;
          font-size: 0.9375rem !important;
          height: 50px;
        }

        .auth-input--error {
          border-color: var(--accent-red) !important;
          box-shadow: 0 0 0 3px rgba(239,68,68,0.15) !important;
        }

        .auth-error {
          font-size: 0.8125rem;
          color: var(--accent-red);
          display: flex;
          align-items: center;
          gap: 5px;
        }

        .auth-submit-btn {
          width: 100%;
          height: 50px;
          font-size: 1rem !important;
          border-radius: var(--radius-md) !important;
        }

        .auth-terms {
          font-size: 0.75rem;
          color: var(--text-muted);
          text-align: center;
          line-height: 1.6;
        }

        .auth-terms-link {
          color: var(--text-accent);
          cursor: pointer;
        }

        .auth-terms-link:hover {
          text-decoration: underline;
        }

        /* Dev OTP Banner */
        .dev-otp-banner {
          display: flex;
          align-items: center;
          gap: 8px;
          flex-wrap: wrap;
          padding: 12px 16px;
          background: rgba(245,158,11,0.08);
          border: 1px solid rgba(245,158,11,0.3);
          border-radius: var(--radius-md);
          font-size: 0.8125rem;
          color: var(--text-secondary);
        }

        .dev-otp-badge {
          background: rgba(245,158,11,0.2);
          color: #f59e0b;
          font-size: 0.6875rem;
          font-weight: 700;
          padding: 2px 8px;
          border-radius: 999px;
          white-space: nowrap;
        }

        .dev-otp-code {
          font-size: 1.125rem;
          font-weight: 900;
          color: #f59e0b;
          letter-spacing: 0.15em;
          font-family: var(--font-outfit), monospace;
        }

        /* Resend */
        .resend-row {
          text-align: center;
        }

        .resend-text {
          font-size: 0.8125rem;
          color: var(--text-muted);
        }

        .resend-btn {
          background: none;
          border: none;
          color: var(--text-accent);
          font-size: 0.8125rem;
          font-weight: 600;
          cursor: pointer;
          padding: 0;
          text-decoration: underline;
          transition: color var(--transition-fast);
        }

        .resend-btn:hover {
          color: var(--accent-primary);
        }

        .resend-btn:disabled {
          opacity: 0.4;
          cursor: not-allowed;
        }

        /* Back button */
        .auth-back-btn {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          background: none;
          border: none;
          color: var(--text-muted);
          font-size: 0.8125rem;
          cursor: pointer;
          padding: 0;
          margin-bottom: -4px;
          transition: color var(--transition-fast);
        }

        .auth-back-btn:hover { color: var(--text-primary); }

        /* Success step */
        .auth-success {
          align-items: center;
          text-align: center;
          padding: 20px 0;
        }

        .success-icon {
          font-size: 4rem;
          animation: scale-in 0.5s cubic-bezier(0.34,1.56,0.64,1) both;
        }

        /* Spinners */
        .auth-spinner {
          width: 16px;
          height: 16px;
          border: 2px solid rgba(255,255,255,0.3);
          border-top-color: white;
          border-radius: 50%;
          animation: spin-slow 0.7s linear infinite;
          flex-shrink: 0;
        }

        .auth-spinner-large {
          width: 36px;
          height: 36px;
          border: 3px solid rgba(124,58,237,0.2);
          border-top-color: var(--accent-primary);
          border-radius: 50%;
          animation: spin-slow 0.8s linear infinite;
          margin: 8px auto 0;
        }
      `}</style>
    </div>
  );
}
