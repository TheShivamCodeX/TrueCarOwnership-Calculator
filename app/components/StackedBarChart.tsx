"use client";

import React from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { YearlyBreakdown, formatINR, formatINRShort } from "../lib/tco";

interface StackedBarChartProps {
  yearlyBreakdown: YearlyBreakdown[];
}

const SEGMENTS = [
  { key: "depreciation", label: "Depreciation", color: "#7c3aed" },
  { key: "fuel",         label: "Fuel",         color: "#06b6d4" },
  { key: "interest",     label: "Interest",     color: "#f59e0b" },
  { key: "insurance",    label: "Insurance",    color: "#10b981" },
  { key: "maintenance",  label: "Maintenance",  color: "#a855f7" },
  { key: "registration", label: "Registration", color: "#ef4444" },
];

const CustomTooltip = ({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: { name: string; value: number; fill: string }[];
  label?: string;
}) => {
  if (!active || !payload?.length) return null;

  const total = payload.reduce((s, p) => s + (p.value || 0), 0);

  return (
    <div
      style={{
        background: "rgba(22, 22, 39, 0.97)",
        border: "1px solid rgba(124,58,237,0.3)",
        borderRadius: "12px",
        padding: "12px 16px",
        backdropFilter: "blur(12px)",
        boxShadow: "0 8px 30px rgba(0,0,0,0.5)",
        minWidth: "180px",
      }}
    >
      <p
        style={{
          fontWeight: 700,
          color: "#c4b5fd",
          marginBottom: 8,
          fontSize: "0.875rem",
        }}
      >
        📅 Year {label}
      </p>
      {[...payload].reverse().map((entry) => (
        <div
          key={entry.name}
          style={{
            display: "flex",
            justifyContent: "space-between",
            gap: 16,
            marginBottom: 4,
          }}
        >
          <span style={{ color: entry.fill, fontSize: "0.75rem" }}>
            {entry.name}
          </span>
          <span
            style={{
              color: "#f1f1ff",
              fontWeight: 600,
              fontSize: "0.75rem",
              fontVariantNumeric: "tabular-nums",
            }}
          >
            {formatINR(entry.value)}
          </span>
        </div>
      ))}
      <div
        style={{
          borderTop: "1px solid rgba(255,255,255,0.08)",
          marginTop: 8,
          paddingTop: 8,
          display: "flex",
          justifyContent: "space-between",
        }}
      >
        <span style={{ color: "#a0a0c0", fontSize: "0.75rem" }}>
          Year Total
        </span>
        <span
          style={{
            color: "#f1f1ff",
            fontWeight: 800,
            fontSize: "0.875rem",
          }}
        >
          {formatINR(total)}
        </span>
      </div>
    </div>
  );
};

const CustomLegend = () => (
  <div
    style={{
      display: "flex",
      flexWrap: "wrap",
      justifyContent: "center",
      gap: "8px 16px",
      paddingTop: "8px",
    }}
  >
    {SEGMENTS.map((seg) => (
      <div
        key={seg.key}
        style={{
          display: "flex",
          alignItems: "center",
          gap: 6,
        }}
      >
        <div
          style={{
            width: 10,
            height: 10,
            borderRadius: 2,
            background: seg.color,
          }}
        />
        <span style={{ fontSize: "0.6875rem", color: "#a0a0c0" }}>
          {seg.label}
        </span>
      </div>
    ))}
  </div>
);

export default function StackedBarChart({ yearlyBreakdown }: StackedBarChartProps) {
  const chartData = yearlyBreakdown.map((y) => ({
    year: y.year,
    Depreciation: y.depreciation,
    Fuel: y.fuel,
    Interest: y.interest,
    Insurance: y.insurance,
    Maintenance: y.maintenance,
    Registration: y.registration,
  }));

  return (
    <div style={{ width: "100%" }}>
      <ResponsiveContainer width="100%" height={260}>
        <BarChart
          data={chartData}
          margin={{ top: 5, right: 5, left: 0, bottom: 5 }}
          barCategoryGap="25%"
        >
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="rgba(255,255,255,0.05)"
            vertical={false}
          />
          <XAxis
            dataKey="year"
            tickFormatter={(v) => `Yr ${v}`}
            tick={{ fill: "#a0a0c0", fontSize: 11 }}
            axisLine={{ stroke: "rgba(255,255,255,0.08)" }}
            tickLine={false}
          />
          <YAxis
            tickFormatter={(v) => formatINRShort(v)}
            tick={{ fill: "#a0a0c0", fontSize: 10 }}
            axisLine={false}
            tickLine={false}
            width={52}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: "rgba(124,58,237,0.08)" }} />
          <Legend content={<CustomLegend />} />
          {SEGMENTS.map((seg) => (
            <Bar
              key={seg.key}
              dataKey={seg.label}
              stackId="costs"
              fill={seg.color}
              radius={
                seg.key === "registration"
                  ? [4, 4, 0, 0]
                  : seg.key === "depreciation"
                  ? [0, 0, 4, 4]
                  : [0, 0, 0, 0]
              }
              opacity={0.9}
            />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
