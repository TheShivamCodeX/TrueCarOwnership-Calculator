"use client";

import React from "react";

interface SliderInputProps {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit: string;
  unitPosition?: "prefix" | "suffix";
  onChange: (value: number) => void;
  formatDisplay?: (v: number) => string;
  hint?: string;
}

export default function SliderInput({
  id,
  label,
  value,
  min,
  max,
  step,
  unit,
  unitPosition = "suffix",
  onChange,
  formatDisplay,
  hint,
}: SliderInputProps) {
  const percentage = ((value - min) / (max - min)) * 100;
  const displayValue = formatDisplay ? formatDisplay(value) : value.toLocaleString("en-IN");

  const handleInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange(Number(e.target.value));
  };

  return (
    <div className="slider-input-group">
      <div className="slider-header">
        <label htmlFor={id} className="slider-label">
          {label}
        </label>
        <span className="slider-value-badge">
          {unitPosition === "prefix" && <span className="slider-unit">{unit}</span>}
          <span className="slider-value-num">{displayValue}</span>
          {unitPosition === "suffix" && <span className="slider-unit">{unit}</span>}
        </span>
      </div>
      <div className="slider-track-wrapper">
        <div
          className="slider-fill"
          style={{ width: `${percentage}%` }}
        />
        <input
          type="range"
          id={id}
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={handleInput}
          className="slider-input"
          aria-label={label}
          aria-valuenow={value}
          aria-valuemin={min}
          aria-valuemax={max}
        />
      </div>
      <div className="slider-range-labels">
        <span>
          {unitPosition === "prefix" && unit}
          {min.toLocaleString("en-IN")}
          {unitPosition === "suffix" && unit}
        </span>
        <span>
          {unitPosition === "prefix" && unit}
          {max.toLocaleString("en-IN")}
          {unitPosition === "suffix" && unit}
        </span>
      </div>
      {hint && <p className="slider-hint">{hint}</p>}

      <style jsx>{`
        .slider-input-group {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .slider-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
        }

        .slider-label {
          font-size: 0.8125rem;
          font-weight: 500;
          color: var(--text-secondary);
          letter-spacing: 0.01em;
          cursor: pointer;
          user-select: none;
        }

        .slider-value-badge {
          display: flex;
          align-items: baseline;
          gap: 2px;
          background: rgba(124, 58, 237, 0.15);
          border: 1px solid rgba(124, 58, 237, 0.3);
          border-radius: 6px;
          padding: 2px 8px;
          white-space: nowrap;
        }

        .slider-value-num {
          font-size: 0.875rem;
          font-weight: 700;
          color: var(--text-accent);
          font-variant-numeric: tabular-nums;
        }

        .slider-unit {
          font-size: 0.7rem;
          color: var(--text-muted);
          font-weight: 500;
        }

        .slider-track-wrapper {
          position: relative;
          height: 6px;
          margin: 4px 0;
        }

        .slider-fill {
          position: absolute;
          left: 0;
          top: 0;
          height: 100%;
          background: linear-gradient(
            90deg,
            var(--accent-primary),
            var(--accent-tertiary)
          );
          border-radius: 9999px;
          pointer-events: none;
          z-index: 1;
          transition: width 80ms ease;
        }

        .slider-input {
          position: absolute;
          top: 50%;
          transform: translateY(-50%);
          width: 100%;
          height: 6px;
          background: transparent;
          z-index: 2;
        }

        .slider-range-labels {
          display: flex;
          justify-content: space-between;
          font-size: 0.6875rem;
          color: var(--text-muted);
          padding: 0 2px;
        }

        .slider-hint {
          font-size: 0.6875rem;
          color: var(--text-muted);
          font-style: italic;
          margin-top: 2px;
        }
      `}</style>
    </div>
  );
}
