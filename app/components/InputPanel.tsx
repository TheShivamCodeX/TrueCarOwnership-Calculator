"use client";

import React from "react";
import { VehicleInputs, formatINR } from "../lib/tco";
import { CarVariant } from "../lib/carData";
import SliderInput from "./SliderInput";
import VehicleSelector, { VehicleSelection } from "./VehicleSelector";

interface InputPanelProps {
  inputs: VehicleInputs;
  onInputChange: (key: keyof VehicleInputs, value: number | string) => void;
  emi: number;
  loanAmount: number;
  onRoadPrice: number;
  selectedBrand: string;
  selectedModel: string;
  selectedVariant: string;
  onVariantSelected: (
    brand: string,
    model: string,
    variant: string,
    variantData: CarVariant
  ) => void;
}

const SectionHeader = ({
  letter,
  title,
  subtitle,
}: {
  letter: string;
  title: string;
  subtitle: string;
}) => (
  <div className="section-header">
    <div className="section-badge">{letter}</div>
    <div>
      <h3 className="section-title">{title}</h3>
      <p className="section-subtitle">{subtitle}</p>
    </div>

    <style jsx>{`
      .section-header {
        display: flex;
        align-items: flex-start;
        gap: 12px;
        margin-bottom: 16px;
        padding-bottom: 12px;
        border-bottom: 1px solid var(--border-subtle);
        transition: border-color var(--transition-slow);
      }
      .section-badge {
        width: 28px;
        height: 28px;
        border-radius: 8px;
        background: linear-gradient(
          135deg,
          var(--accent-primary),
          var(--accent-tertiary)
        );
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 0.75rem;
        font-weight: 800;
        color: white;
        flex-shrink: 0;
        margin-top: 2px;
      }
      .section-title {
        font-size: 0.9375rem;
        font-weight: 700;
        color: var(--text-primary);
        letter-spacing: -0.01em;
        transition: color var(--transition-slow);
      }
      .section-subtitle {
        font-size: 0.75rem;
        color: var(--text-muted);
        margin-top: 2px;
        transition: color var(--transition-slow);
      }
    `}</style>
  </div>
);

export default function InputPanel({
  inputs,
  onInputChange,
  emi,
  loanAmount,
  onRoadPrice,
  selectedBrand,
  selectedModel,
  selectedVariant,
  onVariantSelected,
}: InputPanelProps) {
  const handleNumberInput = (
    key: keyof VehicleInputs,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const raw = e.target.value.replace(/,/g, "");
    const parsed = parseFloat(raw);
    if (!isNaN(parsed)) onInputChange(key, parsed);
  };

  return (
    <aside className="input-panel">
      {/* Header */}
      <div className="panel-header">
        <div className="panel-icon">⚡</div>
        <div>
          <h2 className="panel-title">Configure Your Vehicle</h2>
          <p className="panel-desc">Select a car and adjust parameters</p>
        </div>
      </div>

      {/* Loan Summary Pill */}
      {loanAmount > 0 && (
        <div className="loan-summary">
          <span className="loan-pill">
            <span className="loan-dot" />
            Loan: {formatINR(loanAmount)}
          </span>
          <span className="loan-pill accent-teal">
            EMI: <strong>{formatINR(emi)}</strong>/mo
          </span>
          <span className="loan-pill accent-green">
            On-road: {formatINR(onRoadPrice)}
          </span>
        </div>
      )}

      {/* ── GROUP A: Vehicle Selection ── */}
      <div className="input-card animate-fade-in-up delay-1">
        <SectionHeader
          letter="A"
          title="Vehicle Selection"
          subtitle="Pick brand, model and variant"
        />
        <VehicleSelector
          selectedBrand={selectedBrand}
          selectedModel={selectedModel}
          selectedVariant={selectedVariant}
          onSelectionChange={(sel: VehicleSelection) =>
            onVariantSelected(sel.brand, sel.model, sel.variant, sel.variantData)
          }
        />
      </div>

      {/* ── GROUP B: Financing ── */}
      <div className="input-card animate-fade-in-up delay-2">
        <SectionHeader
          letter="B"
          title="Pricing & Financing"
          subtitle="On-road cost and EMI parameters"
        />
        <div className="inputs-stack">
          {/* Ex-showroom price */}
          <div className="field-group">
            <label className="field-label" htmlFor="ex-showroom">
              Ex-Showroom Price (₹)
            </label>
            <input
              id="ex-showroom"
              type="number"
              className="input-field"
              value={inputs.exShowroomPrice}
              onChange={(e) => handleNumberInput("exShowroomPrice", e)}
              placeholder="e.g. 1390000"
            />
          </div>

          {/* RTO % slider */}
          <SliderInput
            id="rto-percentage"
            label="RTO / State Tax"
            value={inputs.rtoPercentage}
            min={3}
            max={20}
            step={0.5}
            unit="%"
            unitPosition="suffix"
            onChange={(v) => onInputChange("rtoPercentage", v)}
            hint="Varies by state — typically 5–15% in India"
          />

          {/* Down Payment slider */}
          <SliderInput
            id="down-payment"
            label="Down Payment"
            value={inputs.downPayment}
            min={0}
            max={inputs.exShowroomPrice * 1.2}
            step={5000}
            unit="₹"
            unitPosition="prefix"
            onChange={(v) => onInputChange("downPayment", v)}
            formatDisplay={(v) =>
              v >= 100000
                ? `${(v / 100000).toFixed(1)}L`
                : v.toLocaleString("en-IN")
            }
          />

          {/* Loan Tenure slider */}
          <SliderInput
            id="loan-tenure"
            label="Loan Tenure"
            value={inputs.loanTenureMonths}
            min={12}
            max={84}
            step={6}
            unit=" mo"
            unitPosition="suffix"
            onChange={(v) => onInputChange("loanTenureMonths", v)}
            formatDisplay={(v) => `${v} (${(v / 12).toFixed(1)} yrs)`}
          />

          {/* Interest Rate slider */}
          <SliderInput
            id="interest-rate"
            label="Interest Rate (p.a.)"
            value={inputs.interestRate}
            min={6}
            max={18}
            step={0.25}
            unit="%"
            unitPosition="suffix"
            onChange={(v) => onInputChange("interestRate", v)}
            hint="Car loan rates typically 7–12% in India"
          />
        </div>
      </div>

      {/* ── GROUP C: Running Costs ── */}
      <div className="input-card animate-fade-in-up delay-3">
        <SectionHeader
          letter="C"
          title="Running Costs"
          subtitle="Daily usage and fuel economics"
        />
        <div className="inputs-stack">
          <SliderInput
            id="monthly-km"
            label="Monthly Distance Driven"
            value={inputs.monthlyKm}
            min={500}
            max={5000}
            step={100}
            unit=" km"
            unitPosition="suffix"
            onChange={(v) => onInputChange("monthlyKm", v)}
            hint="National average is ~1,200 km/month"
          />

          <SliderInput
            id="mileage"
            label="Fuel Efficiency (Mileage)"
            value={inputs.mileageKmL}
            min={5}
            max={35}
            step={0.5}
            unit=" km/L"
            unitPosition="suffix"
            onChange={(v) => onInputChange("mileageKmL", v)}
            hint="Check ARAI rating; real-world is ~15–20% lower"
          />

          <SliderInput
            id="fuel-price"
            label="Fuel Price"
            value={inputs.fuelPricePerL}
            min={80}
            max={130}
            step={0.5}
            unit="₹"
            unitPosition="prefix"
            onChange={(v) => onInputChange("fuelPricePerL", v)}
            formatDisplay={(v) => `${v.toFixed(1)}/L`}
          />
        </div>
      </div>

      {/* ── GROUP D: Fixed Annual Costs ── */}
      <div className="input-card animate-fade-in-up delay-4">
        <SectionHeader
          letter="D"
          title="Fixed Annual Costs"
          subtitle="Insurance, service, and upkeep"
        />
        <div className="inputs-stack">
          <SliderInput
            id="annual-insurance"
            label="Annual Insurance Premium"
            value={inputs.annualInsurance}
            min={10000}
            max={150000}
            step={1000}
            unit="₹"
            unitPosition="prefix"
            onChange={(v) => onInputChange("annualInsurance", v)}
            formatDisplay={(v) =>
              v >= 100000
                ? `${(v / 100000).toFixed(1)}L`
                : `${(v / 1000).toFixed(0)}K`
            }
            hint="Includes own damage + third-party cover"
          />

          <SliderInput
            id="annual-maintenance"
            label="Annual Maintenance Estimate"
            value={inputs.annualMaintenance}
            min={5000}
            max={100000}
            step={1000}
            unit="₹"
            unitPosition="prefix"
            onChange={(v) => onInputChange("annualMaintenance", v)}
            formatDisplay={(v) =>
              v >= 100000
                ? `${(v / 100000).toFixed(1)}L`
                : `${(v / 1000).toFixed(0)}K`
            }
            hint="Servicing, parts, tyres, consumables, etc."
          />
        </div>
      </div>

      <style jsx>{`
        .input-panel {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .panel-header {
          display: flex;
          align-items: center;
          gap: 14px;
          padding-bottom: 16px;
          border-bottom: 1px solid var(--border-subtle);
          transition: border-color var(--transition-slow);
        }

        .panel-icon {
          width: 42px;
          height: 42px;
          border-radius: 12px;
          background: linear-gradient(
            135deg,
            var(--accent-primary),
            var(--accent-secondary)
          );
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.25rem;
          flex-shrink: 0;
          box-shadow: 0 4px 20px rgba(124, 58, 237, 0.35);
        }

        .panel-title {
          font-size: 1.0625rem;
          font-weight: 700;
          color: var(--text-primary);
          transition: color var(--transition-slow);
        }

        .panel-desc {
          font-size: 0.75rem;
          color: var(--text-muted);
          margin-top: 2px;
          transition: color var(--transition-slow);
        }

        .loan-summary {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
        }

        .loan-pill {
          display: flex;
          align-items: center;
          gap: 6px;
          background: var(--bg-elevated);
          border: 1px solid var(--border-subtle);
          border-radius: 999px;
          padding: 4px 12px;
          font-size: 0.75rem;
          color: var(--text-secondary);
          transition: background-color var(--transition-slow),
                      color var(--transition-slow),
                      border-color var(--transition-slow);
        }

        .loan-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: var(--accent-primary);
        }

        .accent-teal {
          border-color: rgba(6, 182, 212, 0.3);
          color: #06b6d4;
        }

        .accent-green {
          border-color: rgba(16, 185, 129, 0.3);
          color: #10b981;
        }

        .input-card {
          background: var(--bg-card);
          border: 1px solid var(--border-subtle);
          border-radius: var(--radius-lg);
          padding: 20px;
          transition: border-color var(--transition-normal),
                      background-color var(--transition-slow);
        }

        .input-card:hover {
          border-color: var(--border-medium);
        }

        .inputs-stack {
          display: flex;
          flex-direction: column;
          gap: 18px;
        }

        .field-group {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .field-label {
          font-size: 0.8125rem;
          font-weight: 500;
          color: var(--text-secondary);
          transition: color var(--transition-slow);
        }
      `}</style>
    </aside>
  );
}
