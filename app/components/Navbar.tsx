"use client";

import React, { useState, useEffect, useCallback } from "react";
import { usePathname, useRouter } from "next/navigation";
import { getAuthUser, clearAuth, maskIdentifier } from "../lib/auth";

interface NavbarProps {
  activeTab?: "calculator" | "compare";
  onTabChange?: (tab: "calculator" | "compare") => void;
  showTabs?: boolean;
}

export default function Navbar({ activeTab, onTabChange, showTabs = false }: NavbarProps) {
  const [isDark, setIsDark] = useState(true);
  const [user, setUser] = useState<{ identifier: string } | null>(null);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    const saved = localStorage.getItem("tco-theme");
    if (saved === "light") {
      setIsDark(false);
      document.documentElement.setAttribute("data-theme", "light");
    }
    const authUser = getAuthUser();
    if (authUser) setUser(authUser);
  }, []);


  const toggleTheme = useCallback(() => {
    setIsDark((prev) => {
      const next = !prev;
      if (next) {
        document.documentElement.removeAttribute("data-theme");
        localStorage.setItem("tco-theme", "dark");
      } else {
        document.documentElement.setAttribute("data-theme", "light");
        localStorage.setItem("tco-theme", "light");
      }
      return next;
    });
  }, []);


  const handleLogout = () => {
    clearAuth();
    router.push("/");
  };

  const isHome = pathname === "/";

  return (
    <header className="shared-nav">
      <div className="shared-nav-inner">
        {/* Logo */}
        <div className="nav-logo-wrap" role="link" tabIndex={0} onClick={() => router.push("/")} onKeyDown={(e) => e.key === "Enter" && router.push("/")}>
          <div className="nav-logo-icon">🚗</div>
          <div>
            <span className="nav-logo-title">TCO</span>
            <span className="nav-logo-sub">Calculator</span>
          </div>
        </div>

        {/* Tab Navigation (only in calculator view) */}
        {showTabs && onTabChange && (
          <nav className="nav-tab-group" aria-label="Calculator tabs">
            <button
              id="tab-calculator"
              className={`nav-tab-btn ${activeTab === "calculator" ? "nav-tab-btn--active" : ""}`}
              onClick={() => onTabChange("calculator")}
              aria-selected={activeTab === "calculator"}
              role="tab"
            >
              <span className="nav-tab-icon">🧮</span>
              <span className="nav-tab-label">Calculator</span>
            </button>
            <button
              id="tab-compare"
              className={`nav-tab-btn ${activeTab === "compare" ? "nav-tab-btn--active" : ""}`}
              onClick={() => onTabChange("compare")}
              aria-selected={activeTab === "compare"}
              role="tab"
            >
              <span className="nav-tab-icon">⚖️</span>
              <span className="nav-tab-label">Compare</span>
              <span className="nav-tab-badge">NEW</span>
            </button>
          </nav>
        )}

        {/* Spacer */}
        <div style={{ flex: 1 }} />

        {/* Right actions */}
        <div className="nav-right">
          {!isHome && (
            <div className="nav-pill-model">5-Year Model</div>
          )}

          {/* Theme Toggle */}
          <button
            id="theme-toggle"
            className="theme-toggle-btn"
            onClick={toggleTheme}
            aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
            title={isDark ? "Switch to light mode" : "Switch to dark mode"}
          >
            {isDark ? "☀️" : "🌙"}
          </button>

          {/* User menu (when authenticated) */}
          {user ? (
            <div className="user-menu-wrap">
              <button
                className="user-avatar-btn"
                onClick={() => setShowUserMenu((v) => !v)}
                aria-label="User menu"
              >
                <span className="user-avatar-icon">👤</span>
                <span className="user-identifier">{maskIdentifier(user.identifier)}</span>
                <span className="user-chevron">{showUserMenu ? "▲" : "▼"}</span>
              </button>

              {showUserMenu && (
                <div className="user-dropdown">
                  <div className="user-dropdown-header">
                    <p className="user-dropdown-label">Signed in as</p>
                    <p className="user-dropdown-id">{user.identifier}</p>
                  </div>
                  <div className="user-dropdown-divider" />
                  <button className="user-dropdown-item" onClick={handleLogout}>
                    🚪 Sign Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            !isHome && (
              <button
                className="btn-primary"
                style={{ padding: "8px 18px", fontSize: "0.8125rem" }}
                onClick={() => router.push("/login")}
              >
                Sign In
              </button>
            )
          )}
        </div>
      </div>

      <style jsx>{`
        .nav-logo-wrap {
          display: flex;
          align-items: center;
          gap: 10px;
          cursor: pointer;
          flex-shrink: 0;
        }

        .nav-logo-icon {
          width: 36px;
          height: 36px;
          border-radius: 10px;
          background: linear-gradient(135deg, var(--accent-primary), var(--accent-secondary));
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.125rem;
          box-shadow: 0 4px 14px rgba(124, 58, 237, 0.4);
          flex-shrink: 0;
        }

        .nav-logo-title {
          font-size: 1.125rem;
          font-weight: 800;
          color: var(--text-primary);
          letter-spacing: -0.04em;
          font-family: var(--font-outfit), sans-serif;
          transition: color var(--transition-slow);
        }

        .nav-logo-sub {
          display: block;
          font-size: 0.625rem;
          color: var(--text-muted);
          text-transform: uppercase;
          letter-spacing: 0.08em;
          margin-top: -2px;
          transition: color var(--transition-slow);
        }

        /* Tab group */
        .nav-tab-group {
          display: flex;
          align-items: center;
          gap: 4px;
          background: var(--bg-elevated);
          border: 1px solid var(--border-subtle);
          border-radius: 10px;
          padding: 4px;
          transition: background-color var(--transition-slow), border-color var(--transition-slow);
        }

        .nav-tab-btn {
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 7px 14px;
          border-radius: 7px;
          border: none;
          background: transparent;
          color: var(--text-secondary);
          font-size: 0.8125rem;
          font-weight: 600;
          cursor: pointer;
          transition: all var(--transition-fast);
          white-space: nowrap;
          position: relative;
        }

        .nav-tab-btn:hover {
          color: var(--text-primary);
          background: var(--bg-card);
        }

        .nav-tab-btn--active {
          background: linear-gradient(135deg, var(--accent-primary), var(--accent-tertiary)) !important;
          color: white !important;
          box-shadow: 0 2px 12px rgba(124, 58, 237, 0.4);
        }

        .nav-tab-icon { font-size: 0.875rem; line-height: 1; }
        .nav-tab-label { display: none; }

        @media (min-width: 480px) {
          .nav-tab-label { display: block; }
        }

        .nav-tab-badge {
          font-size: 0.5rem;
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          background: linear-gradient(135deg, #f59e0b, #ef4444);
          color: white;
          padding: 1px 5px;
          border-radius: 4px;
          position: absolute;
          top: -4px;
          right: -4px;
        }

        /* Right side */
        .nav-right {
          display: flex;
          align-items: center;
          gap: 10px;
          flex-shrink: 0;
        }

        .nav-pill-model {
          padding: 4px 12px;
          background: rgba(124, 58, 237, 0.12);
          border: 1px solid rgba(124, 58, 237, 0.3);
          border-radius: 999px;
          font-size: 0.6875rem;
          font-weight: 600;
          color: #a78bfa;
          white-space: nowrap;
          display: none;
        }

        @media (min-width: 768px) {
          .nav-pill-model { display: block; }
        }

        /* User menu */
        .user-menu-wrap {
          position: relative;
        }

        .user-avatar-btn {
          display: flex;
          align-items: center;
          gap: 7px;
          padding: 6px 14px;
          background: var(--bg-elevated);
          border: 1px solid var(--border-medium);
          border-radius: 999px;
          cursor: pointer;
          transition: all var(--transition-fast);
          color: var(--text-secondary);
          font-size: 0.8125rem;
          font-weight: 500;
        }

        .user-avatar-btn:hover {
          border-color: var(--accent-primary);
          color: var(--text-primary);
        }

        .user-avatar-icon { font-size: 0.875rem; }
        .user-chevron { font-size: 0.5rem; color: var(--text-muted); }

        .user-identifier {
          display: none;
        }

        @media (min-width: 640px) {
          .user-identifier { display: block; }
        }

        .user-dropdown {
          position: absolute;
          top: calc(100% + 8px);
          right: 0;
          min-width: 220px;
          background: var(--bg-card);
          border: 1px solid var(--border-medium);
          border-radius: var(--radius-md);
          box-shadow: 0 16px 50px rgba(0,0,0,0.4);
          z-index: 200;
          overflow: hidden;
          animation: scale-in 0.2s cubic-bezier(0.34,1.56,0.64,1) both;
          transform-origin: top right;
        }

        .user-dropdown-header {
          padding: 14px 16px 12px;
        }

        .user-dropdown-label {
          font-size: 0.6875rem;
          color: var(--text-muted);
          text-transform: uppercase;
          letter-spacing: 0.06em;
          margin-bottom: 4px;
        }

        .user-dropdown-id {
          font-size: 0.875rem;
          font-weight: 600;
          color: var(--text-primary);
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .user-dropdown-divider {
          height: 1px;
          background: var(--border-subtle);
        }

        .user-dropdown-item {
          display: flex;
          align-items: center;
          gap: 8px;
          width: 100%;
          padding: 12px 16px;
          background: transparent;
          border: none;
          color: var(--text-secondary);
          font-size: 0.875rem;
          cursor: pointer;
          transition: all var(--transition-fast);
          text-align: left;
        }

        .user-dropdown-item:hover {
          background: var(--bg-elevated);
          color: #ef4444;
        }
      `}</style>
    </header>
  );
}
