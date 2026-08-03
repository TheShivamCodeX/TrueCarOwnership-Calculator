"use client";

import React, { useEffect, useRef } from "react";
import { formatINR } from "../lib/tco";

interface MetricCardProps {
  id: string;
  icon: string;
  label: string;
  value: number;
  subLabel?: string;
  variant?: "primary" | "secondary" | "tertiary";
  formatValue?: (v: number) => string;
  animateOnChange?: boolean;
}

export default function MetricCard({
  id,
  icon,
  label,
  value,
  subLabel,
  variant = "primary",
  formatValue,
  animateOnChange = true,
}: MetricCardProps) {
  const valueRef = useRef<HTMLSpanElement>(null);
  const prevValueRef = useRef<number>(value);

  useEffect(() => {
    if (animateOnChange && prevValueRef.current !== value && valueRef.current) {
      valueRef.current.classList.remove("animate-number-pop");
      // Force reflow to restart animation
      void valueRef.current.offsetWidth;
      valueRef.current.classList.add("animate-number-pop");
    }
    prevValueRef.current = value;
  }, [value, animateOnChange]);

  const displayValue = formatValue ? formatValue(value) : formatINR(value);

  const variantStyles: Record<string, string> = {
    primary: "card-primary",
    secondary: "card-secondary",
    tertiary: "card-tertiary",
  };

  return (
    <div id={id} className={`metric-card ${variantStyles[variant]}`}>
      <div className="card-icon-wrap">
        <span className="card-icon">{icon}</span>
      </div>
      <div className="card-content">
        <p className="card-label">{label}</p>
        <span ref={valueRef} className="card-value">
          {displayValue}
        </span>
        {subLabel && <p className="card-sublabel">{subLabel}</p>}
      </div>

      <style jsx>{`
        .metric-card {
          display: flex;
          align-items: center;
          gap: 16px;
          padding: 18px 20px;
          border-radius: var(--radius-lg);
          border: 1px solid var(--border-subtle);
          background: var(--bg-card);
          transition: transform var(--transition-normal),
            box-shadow var(--transition-normal),
            border-color var(--transition-normal);
          cursor: default;
        }

        .metric-card:hover {
          transform: translateY(-2px);
          border-color: var(--border-accent);
          box-shadow: var(--glow-primary);
        }

        .card-primary {
          background: linear-gradient(
            135deg,
            rgba(124, 58, 237, 0.12),
            rgba(168, 85, 247, 0.06)
          );
          border-color: rgba(124, 58, 237, 0.3);
        }

        .card-secondary {
          background: linear-gradient(
            135deg,
            rgba(6, 182, 212, 0.1),
            rgba(6, 182, 212, 0.04)
          );
          border-color: rgba(6, 182, 212, 0.25);
        }

        .card-tertiary {
          background: linear-gradient(
            135deg,
            rgba(16, 185, 129, 0.1),
            rgba(16, 185, 129, 0.04)
          );
          border-color: rgba(16, 185, 129, 0.25);
        }

        .card-icon-wrap {
          width: 48px;
          height: 48px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.5rem;
          flex-shrink: 0;
          background: rgba(255, 255, 255, 0.05);
        }

        .card-primary .card-icon-wrap {
          background: rgba(124, 58, 237, 0.2);
        }

        .card-secondary .card-icon-wrap {
          background: rgba(6, 182, 212, 0.2);
        }

        .card-tertiary .card-icon-wrap {
          background: rgba(16, 185, 129, 0.2);
        }

        .card-icon {
          line-height: 1;
        }

        .card-content {
          display: flex;
          flex-direction: column;
          gap: 2px;
          min-width: 0;
        }

        .card-label {
          font-size: 0.75rem;
          font-weight: 500;
          color: var(--text-muted);
          text-transform: uppercase;
          letter-spacing: 0.06em;
        }

        .card-value {
          font-size: 1.5rem;
          font-weight: 800;
          color: var(--text-primary);
          letter-spacing: -0.03em;
          line-height: 1.1;
          font-variant-numeric: tabular-nums;
          display: block;
        }

        .card-primary .card-value {
          color: #c4b5fd;
        }

        .card-secondary .card-value {
          color: #67e8f9;
        }

        .card-tertiary .card-value {
          color: #6ee7b7;
        }

        .card-sublabel {
          font-size: 0.6875rem;
          color: var(--text-muted);
          margin-top: 2px;
        }
      `}</style>
    </div>
  );
}
