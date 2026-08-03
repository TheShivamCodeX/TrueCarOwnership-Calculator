// ============================================================
// Auth helpers — simulated OTP (UI-ready for real SMS/email)
// ============================================================

const AUTH_KEY = "tco_auth_user";
const OTP_KEY = "tco_auth_otp";
const OTP_IDENTIFIER_KEY = "tco_auth_identifier";

export interface AuthUser {
  identifier: string; // phone or email
  authenticatedAt: number;
}

// ── Read auth state ──────────────────────────────────────────
export function getAuthUser(): AuthUser | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(AUTH_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as AuthUser;
  } catch {
    return null;
  }
}

export function isAuthenticated(): boolean {
  return getAuthUser() !== null;
}

// ── Write auth state ─────────────────────────────────────────
export function setAuth(identifier: string): void {
  if (typeof window === "undefined") return;
  const user: AuthUser = { identifier, authenticatedAt: Date.now() };
  localStorage.setItem(AUTH_KEY, JSON.stringify(user));
}

export function clearAuth(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(AUTH_KEY);
  sessionStorage.removeItem(OTP_KEY);
  sessionStorage.removeItem(OTP_IDENTIFIER_KEY);
}

// ── OTP helpers ───────────────────────────────────────────────
export function generateOTP(identifier: string): string {
  const otp = String(Math.floor(100000 + Math.random() * 900000));
  sessionStorage.setItem(OTP_KEY, otp);
  sessionStorage.setItem(OTP_IDENTIFIER_KEY, identifier);
  return otp;
}

export function verifyOTP(entered: string): { success: boolean; identifier?: string } {
  const stored = sessionStorage.getItem(OTP_KEY);
  const identifier = sessionStorage.getItem(OTP_IDENTIFIER_KEY);
  if (!stored || !identifier) return { success: false };
  if (entered.trim() === stored) {
    setAuth(identifier);
    sessionStorage.removeItem(OTP_KEY);
    sessionStorage.removeItem(OTP_IDENTIFIER_KEY);
    return { success: true, identifier };
  }
  return { success: false };
}

// ── Display helpers ───────────────────────────────────────────
export function maskIdentifier(identifier: string): string {
  if (identifier.includes("@")) {
    // email: s***@domain.com
    const [local, domain] = identifier.split("@");
    return `${local[0]}***@${domain}`;
  }
  // phone: show last 4 digits
  return `+91 ****${identifier.slice(-4)}`;
}

export function isEmail(identifier: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(identifier);
}

export function isPhone(identifier: string): boolean {
  return /^[6-9]\d{9}$/.test(identifier.replace(/\D/g, ""));
}
