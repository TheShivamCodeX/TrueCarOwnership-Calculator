"use client";

import React, { useState, useMemo } from "react";
import Image from "next/image";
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
import { CAR_DATABASE, CarVariant, FUEL_TYPE_COLORS, FUEL_TYPE_EMOJI } from "../lib/carData";
import { VehicleInputs, TCOResult, calculateTCO, formatINR, formatINRShort } from "../lib/tco";
import SliderInput from "./SliderInput";

// ─── Initial car configs ───────────────────────────────────────────────────

interface CarState {
  brand: string;
  model: string;
  variant: string;
  variantData: CarVariant;
  inputs: VehicleInputs;
}

function makeInputs(
  brand: string,
  model: string,
  variant: string,
  v: CarVariant,
  sharedMonthlyKm: number,
  sharedFuelPrice: number,
  sharedDownPct: number,
  sharedTenure: number,
  sharedRate: number
): VehicleInputs {
  return {
    vehicleVariant: `${brand} ${model} ${variant}`,
    exShowroomPrice: v.exShowroomPrice,
    rtoPercentage: v.rtoRate,
    downPayment: Math.round(v.exShowroomPrice * sharedDownPct),
    loanTenureMonths: sharedTenure,
    interestRate: sharedRate,
    monthlyKm: sharedMonthlyKm,
    mileageKmL: v.mileage,
    fuelPricePerL: sharedFuelPrice,
    annualInsurance: v.defaultInsurance,
    annualMaintenance: v.defaultMaintenance,
  };
}

const DEFAULT_A = { brand: "Hyundai", model: "Creta", variant: "S 1.5 MT Petrol" };
const DEFAULT_B = { brand: "Kia", model: "Seltos", variant: "HTX 1.5 IVT Petrol" };

function getVariantData(brand: string, model: string, variant: string): CarVariant {
  return (
    CAR_DATABASE.find((b) => b.name === brand)
      ?.models.find((m) => m.name === model)
      ?.variants.find((v) => v.name === variant) ??
    CAR_DATABASE[0].models[0].variants[0]
  );
}

function getModelImage(brand: string, model: string): string {
  return (
    CAR_DATABASE.find((b) => b.name === brand)?.models.find((m) => m.name === model)?.image ??
    "/cars/creta.png"
  );
}

// ─── Comparison cost rows ─────────────────────────────────────────────────

const COST_ROWS = [
  { key: "depreciation" as keyof TCOResult, label: "Depreciation", icon: "📉", color: "#7c3aed" },
  { key: "fuel" as keyof TCOResult, label: "Fuel", icon: "⛽", color: "#06b6d4" },
  { key: "interest" as keyof TCOResult, label: "Loan Interest", icon: "🏦", color: "#f59e0b" },
  { key: "insurance" as keyof TCOResult, label: "Insurance", icon: "🛡️", color: "#10b981" },
  { key: "maintenance" as keyof TCOResult, label: "Maintenance", icon: "🔧", color: "#a855f7" },
  { key: "registration" as keyof TCOResult, label: "Registration", icon: "📋", color: "#ef4444" },
  { key: "totalCost" as keyof TCOResult, label: "TOTAL 5-Year", icon: "💰", color: "#ffffff" },
];

// ─── Mini car picker ──────────────────────────────────────────────────────

function MiniCarPicker({
  label,
  accentColor,
  brand,
  model,
  variant,
  onChange,
}: {
  label: string;
  accentColor: string;
  brand: string;
  model: string;
  variant: string;
  onChange: (brand: string, model: string, variant: string, data: CarVariant) => void;
}) {
  const brandData = CAR_DATABASE.find((b) => b.name === brand);
  const modelData = brandData?.models.find((m) => m.name === model);
  const variantData = modelData?.variants.find((v) => v.name === variant);

  const handleBrand = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const nb = e.target.value;
    const nm = CAR_DATABASE.find((b) => b.name === nb)?.models[0];
    const nv = nm?.variants[0];
    if (nm && nv) onChange(nb, nm.name, nv.name, nv);
  };
  const handleModel = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const nm = e.target.value;
    const nv = brandData?.models.find((m) => m.name === nm)?.variants[0];
    if (nv) onChange(brand, nm, nv.name, nv);
  };
  const handleVariant = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const nv = modelData?.variants.find((v) => v.name === e.target.value);
    if (nv) onChange(brand, model, nv.name, nv);
  };

  const fuelColor = variantData ? FUEL_TYPE_COLORS[variantData.fuelType] : accentColor;
  const fuelEmoji = variantData ? FUEL_TYPE_EMOJI[variantData.fuelType] : "⛽";

  return (
    <div
      className="mini-picker"
      style={{ borderColor: `${accentColor}30`, background: `${accentColor}08` }}
    >
      {/* Label badge */}
      <div className="picker-label-row">
        <span className="picker-badge" style={{ background: accentColor }}>
          {label}
        </span>
        {variantData && (
          <span className="picker-price" style={{ color: accentColor }}>
            ₹{(variantData.exShowroomPrice / 100000).toFixed(1)}L ex-showroom
          </span>
        )}
      </div>

      {/* Car image */}
      {modelData && (
        <div className="picker-img-wrap">
          <Image
            src={getModelImage(brand, model)}
            alt={`${brand} ${model}`}
            width={280}
            height={140}
            style={{ objectFit: "contain", width: "100%", height: "100%" }}
            priority
          />
          <div className="picker-name-overlay">
            <p className="picker-brand-txt">{brand}</p>
            <p className="picker-model-txt">{model}</p>
          </div>
        </div>
      )}

      {/* Spec pills */}
      {variantData && (
        <div className="picker-specs">
          <span className="spec-pill" style={{ color: fuelColor, borderColor: `${fuelColor}40`, background: `${fuelColor}12` }}>
            {fuelEmoji} {variantData.fuelType}
          </span>
          <span className="spec-pill">⚙️ {variantData.engine}</span>
          <span className="spec-pill">🛣️ {variantData.mileage} km/L</span>
          <span className="spec-pill">🔄 {variantData.transmission}</span>
        </div>
      )}

      {/* Dropdowns */}
      <div className="picker-selects">
        <div className="picker-field">
          <label className="picker-field-label" htmlFor={`${label}-brand`}>Brand</label>
          <select id={`${label}-brand`} value={brand} onChange={handleBrand}>
            {CAR_DATABASE.map((b) => (
              <option key={b.name} value={b.name}>{b.logo} {b.name}</option>
            ))}
          </select>
        </div>
        <div className="picker-field">
          <label className="picker-field-label" htmlFor={`${label}-model`}>Model</label>
          <select id={`${label}-model`} value={model} onChange={handleModel}>
            {brandData?.models.map((m) => (
              <option key={m.name} value={m.name}>{m.name}</option>
            ))}
          </select>
        </div>
        <div className="picker-field picker-field--full">
          <label className="picker-field-label" htmlFor={`${label}-variant`}>Variant</label>
          <select id={`${label}-variant`} value={variant} onChange={handleVariant}>
            {modelData?.variants.map((v) => (
              <option key={v.name} value={v.name}>
                {v.name} — ₹{(v.exShowroomPrice / 100000).toFixed(2)}L
              </option>
            ))}
          </select>
        </div>
      </div>

      <style jsx>{`
        .mini-picker {
          border: 1px solid;
          border-radius: var(--radius-xl);
          padding: 16px;
          display: flex;
          flex-direction: column;
          gap: 12px;
          transition: background-color var(--transition-slow), border-color var(--transition-slow);
        }

        .picker-label-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
        }

        .picker-badge {
          color: #fff;
          font-size: 0.6875rem;
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          padding: 3px 12px;
          border-radius: 999px;
        }

        .picker-price {
          font-size: 0.75rem;
          font-weight: 700;
        }

        .picker-img-wrap {
          position: relative;
          height: 130px;
          background: var(--bg-elevated);
          border-radius: var(--radius-lg);
          overflow: hidden;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 12px;
          transition: background-color var(--transition-slow);
        }

        .picker-name-overlay {
          position: absolute;
          bottom: 8px;
          left: 12px;
        }

        .picker-brand-txt {
          font-size: 0.5625rem;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          color: var(--text-muted);
          transition: color var(--transition-slow);
        }

        .picker-model-txt {
          font-size: 0.875rem;
          font-weight: 800;
          color: var(--text-primary);
          letter-spacing: -0.02em;
          transition: color var(--transition-slow);
        }

        .picker-specs {
          display: flex;
          flex-wrap: wrap;
          gap: 5px;
        }

        .spec-pill {
          font-size: 0.625rem;
          font-weight: 500;
          color: var(--text-secondary);
          background: var(--bg-elevated);
          border: 1px solid var(--border-subtle);
          border-radius: 999px;
          padding: 2px 8px;
          white-space: nowrap;
          transition: background-color var(--transition-slow), color var(--transition-slow);
        }

        .picker-selects {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 8px;
        }

        .picker-field {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .picker-field--full {
          grid-column: 1 / -1;
        }

        .picker-field-label {
          font-size: 0.6875rem;
          font-weight: 600;
          color: var(--text-muted);
          text-transform: uppercase;
          letter-spacing: 0.06em;
          transition: color var(--transition-slow);
        }
      `}</style>
    </div>
  );
}

// ─── Main CompareView ─────────────────────────────────────────────────────

export default function CompareView() {
  // Shared usage parameters (for a fair comparison)
  const [monthlyKm, setMonthlyKm] = useState(1500);
  const [fuelPrice, setFuelPrice] = useState(105);
  const [downPct, setDownPct] = useState(0.2);
  const [tenure, setTenure] = useState(60);
  const [interestRate, setInterestRate] = useState(9);

  // Car A
  const [carAState, setCarAState] = useState<{ brand: string; model: string; variant: string; data: CarVariant }>(() => {
    const data = getVariantData(DEFAULT_A.brand, DEFAULT_A.model, DEFAULT_A.variant);
    return { brand: DEFAULT_A.brand, model: DEFAULT_A.model, variant: DEFAULT_A.variant, data };
  });

  // Car B
  const [carBState, setCarBState] = useState<{ brand: string; model: string; variant: string; data: CarVariant }>(() => {
    const data = getVariantData(DEFAULT_B.brand, DEFAULT_B.model, DEFAULT_B.variant);
    return { brand: DEFAULT_B.brand, model: DEFAULT_B.model, variant: DEFAULT_B.variant, data };
  });

  const inputsA = useMemo(
    () => makeInputs(carAState.brand, carAState.model, carAState.variant, carAState.data, monthlyKm, fuelPrice, downPct, tenure, interestRate),
    [carAState, monthlyKm, fuelPrice, downPct, tenure, interestRate]
  );
  const inputsB = useMemo(
    () => makeInputs(carBState.brand, carBState.model, carBState.variant, carBState.data, monthlyKm, fuelPrice, downPct, tenure, interestRate),
    [carBState, monthlyKm, fuelPrice, downPct, tenure, interestRate]
  );

  const resultA: TCOResult = useMemo(() => calculateTCO(inputsA), [inputsA]);
  const resultB: TCOResult = useMemo(() => calculateTCO(inputsB), [inputsB]);

  const winnerCount = { A: 0, B: 0 };
  COST_ROWS.forEach((row) => {
    const a = resultA[row.key] as number;
    const b = resultB[row.key] as number;
    if (a < b) winnerCount.A++;
    else if (b < a) winnerCount.B++;
  });

  const overallWinner = winnerCount.A > winnerCount.B ? "A" : winnerCount.B > winnerCount.A ? "B" : "TIE";
  const savings = Math.abs(resultA.totalCost - resultB.totalCost);

  // Year-by-year chart data
  const chartData = resultA.yearlyBreakdown.map((y, i) => ({
    year: `Yr ${y.year}`,
    [`${carAState.brand} ${carAState.model}`]:
      y.depreciation + y.fuel + y.interest + y.insurance + y.maintenance + y.registration,
    [`${carBState.brand} ${carBState.model}`]: (() => {
      const yb = resultB.yearlyBreakdown[i];
      return yb.depreciation + yb.fuel + yb.interest + yb.insurance + yb.maintenance + yb.registration;
    })(),
  }));

  return (
    <div className="compare-root">
      {/* ── Car Pickers ── */}
      <div className="pickers-grid">
        <MiniCarPicker
          label="Car A"
          accentColor="#7c3aed"
          brand={carAState.brand}
          model={carAState.model}
          variant={carAState.variant}
          onChange={(brand, model, variant, data) =>
            setCarAState({ brand, model, variant, data })
          }
        />

        {/* VS badge */}
        <div className="vs-divider">
          <div className="vs-circle">VS</div>
          <div className="vs-line" />
        </div>

        <MiniCarPicker
          label="Car B"
          accentColor="#06b6d4"
          brand={carBState.brand}
          model={carBState.model}
          variant={carBState.variant}
          onChange={(brand, model, variant, data) =>
            setCarBState({ brand, model, variant, data })
          }
        />
      </div>

      {/* ── Shared Parameters ── */}
      <div className="shared-params-card">
        <div className="shared-header">
          <span className="shared-icon">⚖️</span>
          <div>
            <h3 className="shared-title">Shared Comparison Parameters</h3>
            <p className="shared-subtitle">
              Same conditions applied to both cars for a fair comparison
            </p>
          </div>
        </div>
        <div className="shared-sliders">
          <SliderInput
            id="cmp-monthly-km"
            label="Monthly Distance"
            value={monthlyKm}
            min={500}
            max={5000}
            step={100}
            unit=" km"
            unitPosition="suffix"
            onChange={setMonthlyKm}
          />
          <SliderInput
            id="cmp-fuel-price"
            label="Fuel Price"
            value={fuelPrice}
            min={80}
            max={130}
            step={0.5}
            unit="₹"
            unitPosition="prefix"
            onChange={setFuelPrice}
            formatDisplay={(v) => `${v.toFixed(1)}/L`}
          />
          <SliderInput
            id="cmp-down-pct"
            label="Down Payment %"
            value={Math.round(downPct * 100)}
            min={10}
            max={50}
            step={5}
            unit="%"
            unitPosition="suffix"
            onChange={(v) => setDownPct(v / 100)}
          />
          <SliderInput
            id="cmp-tenure"
            label="Loan Tenure"
            value={tenure}
            min={12}
            max={84}
            step={6}
            unit=" mo"
            unitPosition="suffix"
            onChange={setTenure}
            formatDisplay={(v) => `${v} (${(v / 12).toFixed(1)} yrs)`}
          />
          <SliderInput
            id="cmp-interest"
            label="Interest Rate"
            value={interestRate}
            min={6}
            max={18}
            step={0.25}
            unit="%"
            unitPosition="suffix"
            onChange={setInterestRate}
          />
        </div>
      </div>

      {/* ── Overall Winner Banner ── */}
      <div
        className="winner-banner"
        style={{
          background:
            overallWinner === "A"
              ? "linear-gradient(135deg, rgba(124,58,237,0.15), rgba(124,58,237,0.05))"
              : overallWinner === "B"
                ? "linear-gradient(135deg, rgba(6,182,212,0.15), rgba(6,182,212,0.05))"
                : "linear-gradient(135deg, rgba(245,158,11,0.15), rgba(245,158,11,0.05))",
          borderColor:
            overallWinner === "A"
              ? "rgba(124,58,237,0.35)"
              : overallWinner === "B"
                ? "rgba(6,182,212,0.35)"
                : "rgba(245,158,11,0.35)",
        }}
      >
        {overallWinner === "TIE" ? (
          <>
            <span className="winner-icon">🤝</span>
            <div>
              <p className="winner-title">It&apos;s a Tie!</p>
              <p className="winner-sub">Both cars are very evenly matched in total costs</p>
            </div>
          </>
        ) : (
          <>
            <span className="winner-icon">{overallWinner === "A" ? "🏆" : "🥇"}</span>
            <div>
              <p className="winner-title">
                {overallWinner === "A"
                  ? `${carAState.brand} ${carAState.model}`
                  : `${carBState.brand} ${carBState.model}`}{" "}
                wins!
              </p>
              <p className="winner-sub">
                Saves{" "}
                <strong style={{ color: overallWinner === "A" ? "#a78bfa" : "#67e8f9" }}>
                  {formatINR(savings)}
                </strong>{" "}
                over 5 years compared to the other car
              </p>
            </div>
            <div className="winner-score">
              <span className="score-pill" style={{ background: "rgba(124,58,237,0.2)", color: "#c4b5fd" }}>
                A: {winnerCount.A}
              </span>
              <span className="score-sep">vs</span>
              <span className="score-pill" style={{ background: "rgba(6,182,212,0.2)", color: "#67e8f9" }}>
                B: {winnerCount.B}
              </span>
            </div>
          </>
        )}
      </div>

      {/* ── Headline Metrics Comparison ── */}
      <div className="headline-compare-grid">
        {[
          { key: "totalCost" as keyof TCOResult, label: "Total 5-Year Cost", icon: "💰" },
          { key: "costPerMonth" as keyof TCOResult, label: "Monthly Cost", icon: "📅" },
          { key: "costPerKm" as keyof TCOResult, label: "Cost Per KM", icon: "🛣️" },
        ].map((metric) => {
          const aVal = resultA[metric.key] as number;
          const bVal = resultB[metric.key] as number;
          const aWins = aVal <= bVal;
          const bWins = bVal <= aVal;
          return (
            <div key={metric.key} className="headline-compare-card">
              <div className="hc-icon">{metric.icon}</div>
              <p className="hc-label">{metric.label}</p>
              <div className="hc-values">
                <div className={`hc-val ${aWins ? "hc-val--win" : "hc-val--lose"}`}>
                  <span className="hc-tag" style={{ background: "rgba(124,58,237,0.2)", color: "#c4b5fd" }}>A</span>
                  <span className="hc-num">
                    {metric.key === "costPerKm"
                      ? `₹${aVal.toFixed(2)}`
                      : formatINR(aVal)}
                  </span>
                  {aWins && aVal !== bVal && <span className="hc-crown">✓</span>}
                </div>
                <div className={`hc-val ${bWins ? "hc-val--win" : "hc-val--lose"}`}>
                  <span className="hc-tag" style={{ background: "rgba(6,182,212,0.2)", color: "#67e8f9" }}>B</span>
                  <span className="hc-num">
                    {metric.key === "costPerKm"
                      ? `₹${bVal.toFixed(2)}`
                      : formatINR(bVal)}
                  </span>
                  {bWins && aVal !== bVal && <span className="hc-crown">✓</span>}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* ── Cost Comparison Table ── */}
      <div className="compare-table-card">
        <div className="ct-header">
          <span>📊</span>
          <div>
            <h3 className="ct-title">5-Year Cost Breakdown Comparison</h3>
            <p className="ct-subtitle">Category-by-category showdown</p>
          </div>
        </div>
        <div className="ct-table">
          {/* Column headers */}
          <div className="ct-col-header">
            <span>Category</span>
            <span style={{ color: "#c4b5fd" }}>
              A — {carAState.brand} {carAState.model}
            </span>
            <span style={{ color: "#67e8f9" }}>
              B — {carBState.brand} {carBState.model}
            </span>
            <span>Diff</span>
          </div>
          {COST_ROWS.map((row) => {
            const aVal = resultA[row.key] as number;
            const bVal = resultB[row.key] as number;
            const diff = aVal - bVal;
            const isTotal = row.key === "totalCost";
            const aWins = aVal < bVal;
            const bWins = bVal < aVal;
            return (
              <div key={row.key} className={`ct-row ${isTotal ? "ct-row--total" : ""}`}>
                <span className="ct-row-label">
                  <span>{row.icon}</span>
                  <span>{row.label}</span>
                </span>
                <span
                  className="ct-row-val"
                  style={{
                    color: aWins ? "#6ee7b7" : bWins ? "#fca5a5" : "var(--text-primary)",
                    fontWeight: isTotal ? 800 : 600,
                  }}
                >
                  {formatINR(aVal)}
                  {aWins && <span className="win-badge">✓</span>}
                </span>
                <span
                  className="ct-row-val"
                  style={{
                    color: bWins ? "#6ee7b7" : aWins ? "#fca5a5" : "var(--text-primary)",
                    fontWeight: isTotal ? 800 : 600,
                  }}
                >
                  {formatINR(bVal)}
                  {bWins && <span className="win-badge">✓</span>}
                </span>
                <span
                  className="ct-diff"
                  style={{
                    color: diff < 0 ? "#6ee7b7" : diff > 0 ? "#fca5a5" : "var(--text-muted)",
                  }}
                >
                  {diff === 0
                    ? "—"
                    : `${diff < 0 ? "A saves " : "B saves "}${formatINR(Math.abs(diff))}`}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* ── Year-by-Year Grouped Chart ── */}
      <div className="compare-chart-card">
        <div className="ct-header">
          <span>📈</span>
          <div>
            <h3 className="ct-title">Annual Cost Comparison (Year by Year)</h3>
            <p className="ct-subtitle">Total yearly cost for each car across 5 years</p>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={chartData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }} barCategoryGap="20%" barGap={4}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
            <XAxis dataKey="year" tick={{ fill: "#a0a0c0", fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis tickFormatter={formatINRShort} tick={{ fill: "#a0a0c0", fontSize: 10 }} axisLine={false} tickLine={false} width={54} />
            <Tooltip
              contentStyle={{
                background: "var(--tooltip-bg)",
                border: "1px solid rgba(124,58,237,0.3)",
                borderRadius: 10,
                color: "var(--text-primary)",
                fontSize: 12,
              }}
              formatter={(value) => {
                if (typeof value === 'number') return formatINR(value);
                return String(value ?? '');
              }}
            />
            <Legend
              wrapperStyle={{ fontSize: 11, color: "var(--text-secondary)", paddingTop: 8 }}
            />
            <Bar
              dataKey={`${carAState.brand} ${carAState.model}`}
              fill="#7c3aed"
              radius={[4, 4, 0, 0]}
              opacity={0.9}
            />
            <Bar
              dataKey={`${carBState.brand} ${carBState.model}`}
              fill="#06b6d4"
              radius={[4, 4, 0, 0]}
              opacity={0.9}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* ── EMI Comparison ── */}
      <div className="emi-compare-row">
        {[
          { label: "Car A", result: resultA, color: "#7c3aed", lightColor: "#c4b5fd" },
          { label: "Car B", result: resultB, color: "#06b6d4", lightColor: "#67e8f9" },
        ].map(({ label, result, color, lightColor }) => (
          <div key={label} className="emi-card" style={{ borderColor: `${color}30` }}>
            <span className="emi-label" style={{ color }}>
              {label}
            </span>
            <div className="emi-stats">
              <div className="emi-stat">
                <p className="emi-stat-label">On-Road Price</p>
                <p className="emi-stat-val" style={{ color: lightColor }}>
                  {formatINR(result.onRoadPrice)}
                </p>
              </div>
              <div className="emi-stat">
                <p className="emi-stat-label">Loan Amount</p>
                <p className="emi-stat-val" style={{ color: lightColor }}>
                  {formatINR(result.loanAmount)}
                </p>
              </div>
              <div className="emi-stat">
                <p className="emi-stat-label">Monthly EMI</p>
                <p className="emi-stat-val" style={{ color: lightColor }}>
                  {formatINR(result.emi)}
                </p>
              </div>
              <div className="emi-stat">
                <p className="emi-stat-label">Total Interest</p>
                <p className="emi-stat-val" style={{ color: lightColor }}>
                  {formatINR(result.interest)}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <style jsx>{`
        .compare-root {
          display: flex;
          flex-direction: column;
          gap: 24px;
          max-width: 1400px;
          margin: 0 auto;
          padding: 28px 20px 40px;
        }

        /* Car Pickers Grid */
        .pickers-grid {
          display: grid;
          grid-template-columns: 1fr auto 1fr;
          gap: 16px;
          align-items: center;
        }

        @media (max-width: 767px) {
          .pickers-grid {
            grid-template-columns: 1fr;
          }
          .vs-divider { flex-direction: row; }
          .vs-line { display: none; }
        }

        .vs-divider {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;
        }

        .vs-circle {
          width: 44px;
          height: 44px;
          border-radius: 50%;
          background: linear-gradient(135deg, var(--accent-primary), var(--accent-secondary));
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 0.75rem;
          font-weight: 900;
          color: white;
          box-shadow: 0 4px 20px rgba(124,58,237,0.35);
          flex-shrink: 0;
        }

        .vs-line {
          width: 2px;
          flex: 1;
          background: linear-gradient(to bottom, rgba(124,58,237,0.3), rgba(6,182,212,0.3));
          border-radius: 2px;
        }

        /* Shared Params */
        .shared-params-card {
          background: var(--bg-card);
          border: 1px solid var(--border-subtle);
          border-radius: var(--radius-xl);
          padding: 22px;
          transition: background-color var(--transition-slow), border-color var(--transition-slow);
        }

        .shared-header {
          display: flex;
          align-items: flex-start;
          gap: 12px;
          margin-bottom: 18px;
          padding-bottom: 14px;
          border-bottom: 1px solid var(--border-subtle);
          transition: border-color var(--transition-slow);
        }

        .shared-icon { font-size: 1.25rem; margin-top: 2px; }

        .shared-title {
          font-size: 0.9375rem;
          font-weight: 700;
          color: var(--text-primary);
          transition: color var(--transition-slow);
        }

        .shared-subtitle {
          font-size: 0.75rem;
          color: var(--text-muted);
          margin-top: 2px;
          transition: color var(--transition-slow);
        }

        .shared-sliders {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
          gap: 20px;
        }

        /* Winner Banner */
        .winner-banner {
          display: flex;
          align-items: center;
          gap: 16px;
          padding: 18px 22px;
          border: 1px solid;
          border-radius: var(--radius-xl);
          transition: all var(--transition-slow);
        }

        .winner-icon { font-size: 2rem; }

        .winner-title {
          font-size: 1.0625rem;
          font-weight: 800;
          color: var(--text-primary);
          letter-spacing: -0.02em;
          transition: color var(--transition-slow);
        }

        .winner-sub {
          font-size: 0.8125rem;
          color: var(--text-secondary);
          margin-top: 3px;
          transition: color var(--transition-slow);
        }

        .winner-score {
          margin-left: auto;
          display: flex;
          align-items: center;
          gap: 8px;
          flex-shrink: 0;
        }

        .score-pill {
          padding: 3px 10px;
          border-radius: 999px;
          font-size: 0.75rem;
          font-weight: 700;
        }

        .score-sep {
          font-size: 0.6875rem;
          color: var(--text-muted);
          transition: color var(--transition-slow);
        }

        /* Headline Compare */
        .headline-compare-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 14px;
        }

        @media (max-width: 640px) {
          .headline-compare-grid { grid-template-columns: 1fr; }
        }

        .headline-compare-card {
          background: var(--bg-card);
          border: 1px solid var(--border-subtle);
          border-radius: var(--radius-lg);
          padding: 16px;
          display: flex;
          flex-direction: column;
          gap: 8px;
          transition: background-color var(--transition-slow), border-color var(--transition-slow);
        }

        .hc-icon { font-size: 1.25rem; }

        .hc-label {
          font-size: 0.6875rem;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          color: var(--text-muted);
          font-weight: 600;
          transition: color var(--transition-slow);
        }

        .hc-values { display: flex; flex-direction: column; gap: 6px; }

        .hc-val {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 6px 10px;
          border-radius: 8px;
          transition: all var(--transition-fast);
        }

        .hc-val--win { background: rgba(16,185,129,0.08); border: 1px solid rgba(16,185,129,0.2); }
        .hc-val--lose { background: var(--bg-elevated); border: 1px solid var(--border-subtle); }

        .hc-tag {
          font-size: 0.5625rem;
          font-weight: 800;
          padding: 1px 6px;
          border-radius: 999px;
          flex-shrink: 0;
        }

        .hc-num {
          font-size: 0.875rem;
          font-weight: 700;
          color: var(--text-primary);
          font-variant-numeric: tabular-nums;
          transition: color var(--transition-slow);
        }

        .hc-crown {
          margin-left: auto;
          color: #6ee7b7;
          font-size: 0.75rem;
          font-weight: 800;
        }

        /* Compare Table */
        .compare-table-card,
        .compare-chart-card {
          background: var(--bg-card);
          border: 1px solid var(--border-subtle);
          border-radius: var(--radius-xl);
          padding: 22px;
          transition: background-color var(--transition-slow), border-color var(--transition-slow);
        }

        .ct-header {
          display: flex;
          align-items: flex-start;
          gap: 12px;
          margin-bottom: 18px;
          padding-bottom: 14px;
          border-bottom: 1px solid var(--border-subtle);
          font-size: 1.125rem;
          transition: border-color var(--transition-slow);
        }

        .ct-title {
          font-size: 0.9375rem;
          font-weight: 700;
          color: var(--text-primary);
          transition: color var(--transition-slow);
        }

        .ct-subtitle {
          font-size: 0.75rem;
          color: var(--text-muted);
          margin-top: 2px;
          transition: color var(--transition-slow);
        }

        .ct-table { display: flex; flex-direction: column; gap: 2px; }

        .ct-col-header {
          display: grid;
          grid-template-columns: 1.5fr 1fr 1fr 1.2fr;
          gap: 8px;
          padding: 6px 10px;
          font-size: 0.6875rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.06em;
          color: var(--text-muted);
          transition: color var(--transition-slow);
        }

        .ct-row {
          display: grid;
          grid-template-columns: 1.5fr 1fr 1fr 1.2fr;
          gap: 8px;
          padding: 10px;
          border-radius: 8px;
          align-items: center;
          transition: background var(--transition-fast);
        }

        .ct-row:hover { background: var(--bg-elevated); }

        .ct-row--total {
          background: rgba(124,58,237,0.07);
          border: 1px solid rgba(124,58,237,0.15);
          border-radius: 8px;
          margin-top: 8px;
        }

        .ct-row-label {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 0.8125rem;
          color: var(--text-secondary);
          transition: color var(--transition-slow);
        }

        .ct-row-val {
          font-size: 0.875rem;
          font-variant-numeric: tabular-nums;
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .win-badge {
          font-size: 0.625rem;
          background: rgba(16,185,129,0.2);
          color: #6ee7b7;
          padding: 1px 5px;
          border-radius: 4px;
        }

        .ct-diff {
          font-size: 0.75rem;
          font-weight: 600;
          font-variant-numeric: tabular-nums;
        }

        /* EMI Row */
        .emi-compare-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 16px;
        }

        @media (max-width: 640px) {
          .emi-compare-row { grid-template-columns: 1fr; }
        }

        .emi-card {
          background: var(--bg-card);
          border: 1px solid;
          border-radius: var(--radius-lg);
          padding: 18px;
          transition: background-color var(--transition-slow), border-color var(--transition-slow);
        }

        .emi-label {
          font-size: 0.6875rem;
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          display: block;
          margin-bottom: 12px;
        }

        .emi-stats {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 10px;
        }

        .emi-stat-label {
          font-size: 0.625rem;
          text-transform: uppercase;
          letter-spacing: 0.07em;
          color: var(--text-muted);
          margin-bottom: 3px;
          transition: color var(--transition-slow);
        }

        .emi-stat-val {
          font-size: 0.9375rem;
          font-weight: 800;
          letter-spacing: -0.02em;
          font-variant-numeric: tabular-nums;
        }
      `}</style>
    </div>
  );
}
