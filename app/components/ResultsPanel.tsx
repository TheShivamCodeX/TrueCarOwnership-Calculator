"use client";

import React from "react";
import { TCOResult, VehicleInputs, formatINR } from "../lib/tco";
import MetricCard from "./MetricCard";
import DonutChart from "./DonutChart";
import StackedBarChart from "./StackedBarChart";
import ExportPDFButton from "./ExportPDFButton";

interface ResultsPanelProps {
  result: TCOResult;
  monthlyKm: number;
  selectedBrand: string;
  selectedModel: string;
  selectedVariant: string;
  inputs: VehicleInputs;
}

const ChartCard = ({
  title,
  subtitle,
  icon,
  children,
}: {
  title: string;
  subtitle: string;
  icon: string;
  children: React.ReactNode;
}) => (
  <div className="chart-card">
    <div className="chart-card-header">
      <div className="chart-card-icon">{icon}</div>
      <div>
        <h3 className="chart-card-title">{title}</h3>
        <p className="chart-card-subtitle">{subtitle}</p>
      </div>
    </div>
    <div className="chart-card-body">{children}</div>

    <style jsx>{`
      .chart-card {
        background: var(--bg-card);
        border: 1px solid var(--border-subtle);
        border-radius: var(--radius-xl);
        padding: 22px;
        transition: border-color var(--transition-normal);
      }

      .chart-card:hover {
        border-color: var(--border-medium);
      }

      .chart-card-header {
        display: flex;
        align-items: flex-start;
        gap: 12px;
        margin-bottom: 20px;
      }

      .chart-card-icon {
        width: 38px;
        height: 38px;
        border-radius: 10px;
        background: rgba(124, 58, 237, 0.15);
        border: 1px solid rgba(124, 58, 237, 0.25);
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 1.125rem;
        flex-shrink: 0;
      }

      .chart-card-title {
        font-size: 0.9375rem;
        font-weight: 700;
        color: var(--text-primary);
        letter-spacing: -0.01em;
      }

      .chart-card-subtitle {
        font-size: 0.75rem;
        color: var(--text-muted);
        margin-top: 2px;
      }

      .chart-card-body {
        width: 100%;
      }
    `}</style>
  </div>
);

const InsightBadge = ({
  icon,
  text,
  color,
}: {
  icon: string;
  text: string;
  color: string;
}) => (
  <div
    style={{
      display: "flex",
      alignItems: "center",
      gap: 8,
      padding: "8px 14px",
      background: `${color}12`,
      border: `1px solid ${color}30`,
      borderRadius: 999,
      fontSize: "0.75rem",
      color: color,
      fontWeight: 500,
      whiteSpace: "nowrap",
    }}
  >
    <span>{icon}</span>
    <span>{text}</span>
  </div>
);

export default function ResultsPanel({ result, monthlyKm, selectedBrand, selectedModel, selectedVariant, inputs }: ResultsPanelProps) {
  const dominantCost = (() => {
    const costs = [
      { label: "Depreciation", value: result.depreciation, icon: "📉" },
      { label: "Fuel", value: result.fuel, icon: "⛽" },
      { label: "Interest", value: result.interest, icon: "🏦" },
    ];
    return costs.reduce((a, b) => (a.value > b.value ? a : b));
  })();

  const annualKm = monthlyKm * 12;

  return (
    <section className="results-panel" aria-label="TCO Results">
      {/* ── Headline Metrics ── */}
      <div className="metrics-header">
        <div className="metrics-title-row">
          <h2 className="metrics-heading">
            Your 5-Year Cost Breakdown
          </h2>
          <span className="metrics-badge">Live</span>
          <div style={{ marginLeft: "auto" }}>
            <ExportPDFButton
              result={result}
              inputs={inputs}
              brand={selectedBrand}
              model={selectedModel}
              variant={selectedVariant}
            />
          </div>
        </div>
        <p className="metrics-subheading">
          Real cost of ownership across depreciation, fuel, financing, insurance &
          maintenance
        </p>
      </div>

      <div className="headline-cards animate-fade-in-up">
        <MetricCard
          id="metric-total-cost"
          icon="💰"
          label="Total 5-Year Cost"
          value={result.totalCost}
          variant="primary"
          subLabel="Everything included"
        />
        <MetricCard
          id="metric-monthly-cost"
          icon="📅"
          label="Effective Monthly Cost"
          value={result.costPerMonth}
          variant="secondary"
          subLabel={`Over ${60} months`}
        />
        <MetricCard
          id="metric-cost-per-km"
          icon="🛣️"
          label="Cost Per Kilometre"
          value={result.costPerKm}
          variant="tertiary"
          formatValue={(v) => `₹${v.toFixed(2)}/km`}
          subLabel={`@ ${annualKm.toLocaleString("en-IN")} km/yr`}
        />
      </div>

      {/* ── Insight Pills ── */}
      <div className="insights-row animate-fade-in-up delay-1">
        <InsightBadge
          icon="📉"
          text={`Biggest cost: ${dominantCost.label} (${formatINR(dominantCost.value)})`}
          color="#a855f7"
        />
        {result.emi > 0 && (
          <InsightBadge
            icon="🏦"
            text={`EMI: ${formatINR(result.emi)}/month`}
            color="#f59e0b"
          />
        )}
        <InsightBadge
          icon="🚗"
          text={`On-road: ${formatINR(result.onRoadPrice)}`}
          color="#06b6d4"
        />
      </div>

      {/* ── Charts ── */}
      <div className="charts-grid animate-fade-in-up delay-2">
        {/* Donut */}
        <ChartCard
          title="Cost Composition"
          subtitle="Where your money goes over 5 years"
          icon="🍩"
        >
          <DonutChart result={result} />
        </ChartCard>

        {/* Stacked Bar */}
        <ChartCard
          title="Year-by-Year Breakdown"
          subtitle="Watch how costs shift as your vehicle ages"
          icon="📊"
        >
          <StackedBarChart yearlyBreakdown={result.yearlyBreakdown} />

          {/* Depreciation cliff callout */}
          <div className="depr-callout">
            <span className="depr-icon">⚠️</span>
            <p className="depr-text">
              <strong>Depreciation Cliff:</strong> Year 1 alone costs{" "}
              <span style={{ color: "#c4b5fd" }}>
                {formatINR(result.yearlyBreakdown[0]?.depreciation ?? 0)}
              </span>{" "}
              in depreciation — often more than a full year of EMIs.
            </p>
          </div>
        </ChartCard>
      </div>

      {/* ── Cost Breakdown Table ── */}
      <div className="breakdown-table-card animate-fade-in-up delay-3">
        <div className="breakdown-table-header">
          <span className="breakdown-icon">📋</span>
          <div>
            <h3 className="breakdown-title">Detailed 5-Year Summary</h3>
            <p className="breakdown-subtitle">
              All costs summed over the full ownership period
            </p>
          </div>
        </div>

        <div className="breakdown-rows">
          {[
            {
              label: "Vehicle Depreciation",
              value: result.depreciation,
              icon: "📉",
              color: "#7c3aed",
            },
            {
              label: "Total Fuel Cost",
              value: result.fuel,
              icon: "⛽",
              color: "#06b6d4",
            },
            {
              label: "Loan Interest Paid",
              value: result.interest,
              icon: "🏦",
              color: "#f59e0b",
            },
            {
              label: "Insurance Premiums",
              value: result.insurance,
              icon: "🛡️",
              color: "#10b981",
            },
            {
              label: "Maintenance & Repairs",
              value: result.maintenance,
              icon: "🔧",
              color: "#a855f7",
            },
            {
              label: "Registration & RTO",
              value: result.registration,
              icon: "📋",
              color: "#ef4444",
            },
          ].map(({ label, value, icon, color }) => (
            <div key={label} className="breakdown-row">
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span className="breakdown-row-icon">{icon}</span>
                <span className="breakdown-row-label">{label}</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div className="breakdown-bar-track">
                  <div
                    className="breakdown-bar-fill"
                    style={{
                      width: `${(value / result.totalCost) * 100}%`,
                      background: color,
                    }}
                  />
                </div>
                <span className="breakdown-row-value" style={{ color }}>
                  {formatINR(value)}
                </span>
              </div>
            </div>
          ))}

          {/* Total row */}
          <div className="breakdown-total-row">
            <span className="breakdown-total-label">Grand Total (5 Years)</span>
            <span className="breakdown-total-value">
              {formatINR(result.totalCost)}
            </span>
          </div>
        </div>
      </div>

      <style jsx>{`
        .results-panel {
          display: flex;
          flex-direction: column;
          gap: 24px;
        }

        .metrics-header {
          padding-bottom: 4px;
        }

        .metrics-title-row {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 6px;
        }

        .metrics-heading {
          font-size: 1.375rem;
          font-weight: 800;
          color: var(--text-primary);
          letter-spacing: -0.03em;
        }

        .metrics-badge {
          display: inline-flex;
          align-items: center;
          padding: 2px 10px;
          background: rgba(16, 185, 129, 0.15);
          border: 1px solid rgba(16, 185, 129, 0.4);
          border-radius: 999px;
          font-size: 0.625rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          color: #6ee7b7;
        }

        .metrics-badge::before {
          content: "";
          display: inline-block;
          width: 5px;
          height: 5px;
          border-radius: 50%;
          background: #10b981;
          margin-right: 5px;
          animation: blink 1.5s infinite;
        }

        @keyframes blink {
          0%, 100% { opacity: 1; }
          50%        { opacity: 0.3; }
        }

        .metrics-subheading {
          font-size: 0.8125rem;
          color: var(--text-muted);
        }

        .headline-cards {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .insights-row {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
        }

        .charts-grid {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .depr-callout {
          display: flex;
          align-items: flex-start;
          gap: 8px;
          margin-top: 14px;
          padding: 10px 14px;
          background: rgba(124, 58, 237, 0.08);
          border: 1px solid rgba(124, 58, 237, 0.2);
          border-radius: 10px;
        }

        .depr-icon { font-size: 0.875rem; margin-top: 1px; }
        .depr-text {
          font-size: 0.75rem;
          color: var(--text-secondary);
          line-height: 1.5;
        }

        .breakdown-table-card {
          background: var(--bg-card);
          border: 1px solid var(--border-subtle);
          border-radius: var(--radius-xl);
          padding: 22px;
          transition: border-color var(--transition-normal);
        }

        .breakdown-table-card:hover {
          border-color: var(--border-medium);
        }

        .breakdown-table-header {
          display: flex;
          align-items: flex-start;
          gap: 12px;
          margin-bottom: 18px;
          padding-bottom: 14px;
          border-bottom: 1px solid var(--border-subtle);
        }

        .breakdown-icon {
          font-size: 1.125rem;
          margin-top: 2px;
        }

        .breakdown-title {
          font-size: 0.9375rem;
          font-weight: 700;
          color: var(--text-primary);
        }

        .breakdown-subtitle {
          font-size: 0.75rem;
          color: var(--text-muted);
          margin-top: 2px;
        }

        .breakdown-rows {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .breakdown-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          padding: 6px 0;
          border-bottom: 1px solid var(--border-subtle);
        }

        .breakdown-row-icon { font-size: 0.875rem; }

        .breakdown-row-label {
          font-size: 0.8125rem;
          color: var(--text-secondary);
        }

        .breakdown-bar-track {
          width: 80px;
          height: 4px;
          background: rgba(255, 255, 255, 0.06);
          border-radius: 9999px;
          overflow: hidden;
          display: none;
        }

        @media (min-width: 480px) {
          .breakdown-bar-track { display: block; }
        }

        .breakdown-bar-fill {
          height: 100%;
          border-radius: 9999px;
          transition: width 0.5s cubic-bezier(0.4, 0, 0.2, 1);
          opacity: 0.85;
        }

        .breakdown-row-value {
          font-size: 0.875rem;
          font-weight: 700;
          font-variant-numeric: tabular-nums;
          min-width: 80px;
          text-align: right;
        }

        .breakdown-total-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding-top: 10px;
          margin-top: 4px;
        }

        .breakdown-total-label {
          font-size: 0.875rem;
          font-weight: 700;
          color: var(--text-primary);
        }

        .breakdown-total-value {
          font-size: 1.125rem;
          font-weight: 800;
          color: #c4b5fd;
          letter-spacing: -0.02em;
        }
      `}</style>
    </section>
  );
}
