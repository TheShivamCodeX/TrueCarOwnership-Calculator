"use client";

import React from "react";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { TCOResult, formatINR } from "../lib/tco";

interface DonutChartProps {
  result: TCOResult;
}

const COST_SEGMENTS = [
  {
    key: "depreciation" as keyof TCOResult,
    label: "Depreciation",
    color: "#7c3aed",
    icon: "📉",
  },
  {
    key: "fuel" as keyof TCOResult,
    label: "Fuel",
    color: "#06b6d4",
    icon: "⛽",
  },
  {
    key: "interest" as keyof TCOResult,
    label: "Loan Interest",
    color: "#f59e0b",
    icon: "🏦",
  },
  {
    key: "insurance" as keyof TCOResult,
    label: "Insurance",
    color: "#10b981",
    icon: "🛡️",
  },
  {
    key: "maintenance" as keyof TCOResult,
    label: "Maintenance",
    color: "#a855f7",
    icon: "🔧",
  },
  {
    key: "registration" as keyof TCOResult,
    label: "Registration",
    color: "#ef4444",
    icon: "📋",
  },
];

const CustomTooltip = ({
  active,
  payload,
}: {
  active?: boolean;
  payload?: { name: string; value: number; payload: { color: string } }[];
}) => {
  if (active && payload && payload.length) {
    const data = payload[0];
    return (
      <div
        style={{
          background: "rgba(22, 22, 39, 0.95)",
          border: "1px solid rgba(124,58,237,0.3)",
          borderRadius: "10px",
          padding: "10px 14px",
          backdropFilter: "blur(10px)",
          boxShadow: "0 4px 20px rgba(0,0,0,0.4)",
        }}
      >
        <p
          style={{
            color: data.payload.color,
            fontWeight: 700,
            fontSize: "0.875rem",
            marginBottom: 4,
          }}
        >
          {data.name}
        </p>
        <p
          style={{
            color: "#f1f1ff",
            fontWeight: 800,
            fontSize: "1rem",
          }}
        >
          {formatINR(data.value)}
        </p>
      </div>
    );
  }
  return null;
};

const CustomLegend = ({
  result,
  total,
}: {
  result: TCOResult;
  total: number;
}) => (
  <div className="legend-grid">
    {COST_SEGMENTS.map((seg) => {
      const value = result[seg.key] as number;
      const pct = total > 0 ? ((value / total) * 100).toFixed(1) : "0";
      return (
        <div key={seg.key} className="legend-item">
          <div
            className="legend-dot"
            style={{ background: seg.color }}
          />
          <div className="legend-info">
            <span className="legend-label">
              {seg.icon} {seg.label}
            </span>
            <div className="legend-stats">
              <span className="legend-value" style={{ color: seg.color }}>
                {formatINR(value)}
              </span>
              <span className="legend-pct">{pct}%</span>
            </div>
            <div className="legend-bar-track">
              <div
                className="legend-bar-fill"
                style={{
                  width: `${pct}%`,
                  background: seg.color,
                }}
              />
            </div>
          </div>
        </div>
      );
    })}

    <style jsx>{`
      .legend-grid {
        display: flex;
        flex-direction: column;
        gap: 10px;
        width: 100%;
      }

      .legend-item {
        display: flex;
        align-items: flex-start;
        gap: 10px;
      }

      .legend-dot {
        width: 10px;
        height: 10px;
        border-radius: 50%;
        flex-shrink: 0;
        margin-top: 4px;
      }

      .legend-info {
        flex: 1;
        min-width: 0;
      }

      .legend-label {
        font-size: 0.75rem;
        color: var(--text-secondary);
        display: block;
        margin-bottom: 2px;
      }

      .legend-stats {
        display: flex;
        align-items: baseline;
        gap: 6px;
        margin-bottom: 4px;
      }

      .legend-value {
        font-size: 0.8125rem;
        font-weight: 700;
        font-variant-numeric: tabular-nums;
      }

      .legend-pct {
        font-size: 0.6875rem;
        color: var(--text-muted);
      }

      .legend-bar-track {
        height: 3px;
        background: rgba(255, 255, 255, 0.06);
        border-radius: 9999px;
        overflow: hidden;
      }

      .legend-bar-fill {
        height: 100%;
        border-radius: 9999px;
        transition: width 0.5s cubic-bezier(0.4, 0, 0.2, 1);
        opacity: 0.85;
      }
    `}</style>
  </div>
);

export default function DonutChart({ result }: DonutChartProps) {
  const data = COST_SEGMENTS.map((seg) => ({
    name: seg.label,
    value: result[seg.key] as number,
    color: seg.color,
  })).filter((d) => d.value > 0);

  return (
    <div className="donut-wrapper">
      <div className="donut-chart-area">
        <ResponsiveContainer width="100%" height={220}>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={95}
              paddingAngle={3}
              dataKey="value"
              strokeWidth={0}
            >
              {data.map((entry) => (
                <Cell
                  key={entry.name}
                  fill={entry.color}
                  opacity={0.9}
                />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>
        <div className="donut-center">
          <p className="donut-center-label">5-Year Total</p>
          <p className="donut-center-value">
            {(result.totalCost / 100000).toFixed(1)}L
          </p>
          <p className="donut-center-sub">₹ total</p>
        </div>
      </div>
      <CustomLegend result={result} total={result.totalCost} />

      <style jsx>{`
        .donut-wrapper {
          display: flex;
          flex-direction: column;
          gap: 16px;
          width: 100%;
        }

        .donut-chart-area {
          position: relative;
          width: 100%;
        }

        .donut-center {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          text-align: center;
          pointer-events: none;
        }

        .donut-center-label {
          font-size: 0.625rem;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          color: var(--text-muted);
          margin-bottom: 2px;
        }

        .donut-center-value {
          font-size: 1.375rem;
          font-weight: 800;
          color: #c4b5fd;
          letter-spacing: -0.04em;
          line-height: 1;
        }

        .donut-center-sub {
          font-size: 0.6rem;
          color: var(--text-muted);
          margin-top: 2px;
        }
      `}</style>
    </div>
  );
}
