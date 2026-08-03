"use client";

import React, { useState, useMemo, useCallback } from "react";
import { VehicleInputs, TCOResult, calculateTCO } from "../lib/tco";
import { CAR_DATABASE, CarVariant } from "../lib/carData";
import InputPanel from "./InputPanel";
import ResultsPanel from "./ResultsPanel";
import CompareView from "./CompareView";

// Default selection: Hyundai Creta S 1.5 MT Petrol
const DEFAULT_BRAND = "Hyundai";
const DEFAULT_MODEL = "Creta";
const DEFAULT_VARIANT_NAME = "S 1.5 MT Petrol";

function getDefaultVariant(): CarVariant {
  const brand = CAR_DATABASE.find((b) => b.name === DEFAULT_BRAND);
  const model = brand?.models.find((m) => m.name === DEFAULT_MODEL);
  return (
    model?.variants.find((v) => v.name === DEFAULT_VARIANT_NAME) ??
    CAR_DATABASE[0].models[0].variants[0]
  );
}

function buildDefaultInputs(v: CarVariant): VehicleInputs {
  return {
    vehicleVariant: `${DEFAULT_BRAND} ${DEFAULT_MODEL} ${v.name}`,
    exShowroomPrice: v.exShowroomPrice,
    rtoPercentage: v.rtoRate,
    downPayment: Math.round(v.exShowroomPrice * 0.2),
    loanTenureMonths: 60,
    interestRate: 9,
    monthlyKm: 1500,
    mileageKmL: v.mileage,
    fuelPricePerL: 105,
    annualInsurance: v.defaultInsurance,
    annualMaintenance: v.defaultMaintenance,
  };
}

export type ActiveTab = "calculator" | "compare";

interface TCOCalculatorProps {
  activeTab: ActiveTab;
}

export default function TCOCalculator({ activeTab }: TCOCalculatorProps) {
  // Calculator mode state
  const [selectedBrand, setSelectedBrand] = useState(DEFAULT_BRAND);
  const [selectedModel, setSelectedModel] = useState(DEFAULT_MODEL);
  const [selectedVariant, setSelectedVariant] = useState(DEFAULT_VARIANT_NAME);

  const defaultVariant = getDefaultVariant();
  const [inputs, setInputs] = useState<VehicleInputs>(
    buildDefaultInputs(defaultVariant)
  );

  const handleVariantSelected = useCallback(
    (brand: string, model: string, variantName: string, variantData: CarVariant) => {
      setSelectedBrand(brand);
      setSelectedModel(model);
      setSelectedVariant(variantName);
      setInputs((prev) => ({
        ...prev,
        vehicleVariant: `${brand} ${model} ${variantName}`,
        exShowroomPrice: variantData.exShowroomPrice,
        rtoPercentage: variantData.rtoRate,
        downPayment: Math.round(variantData.exShowroomPrice * 0.2),
        mileageKmL: variantData.mileage,
        annualInsurance: variantData.defaultInsurance,
        annualMaintenance: variantData.defaultMaintenance,
      }));
    },
    []
  );

  const handleInputChange = useCallback(
    (key: keyof VehicleInputs, value: number | string) => {
      setInputs((prev) => ({ ...prev, [key]: value }));
    },
    []
  );

  const result: TCOResult = useMemo(() => calculateTCO(inputs), [inputs]);

  return (
    <div className="tco-root">
      {/* ── Hero Sub-header ── */}
      {activeTab === "calculator" && (
        <div className="hero-band">
          <div className="hero-inner">
            <h1 className="hero-headline">
              Discover the{" "}
              <span className="gradient-text">True Cost</span> of Your Next Car
            </h1>
            <p className="hero-sub">
              Most buyers only see the sticker price. Our calculator reveals every
              hidden cost — depreciation, fuel, EMIs, insurance &amp; maintenance
              — visualised over 5 years. Choose from real Indian car brands below.
            </p>
          </div>
        </div>
      )}

      {/* ── Compare Hero ── */}
      {activeTab === "compare" && (
        <div className="hero-band hero-band--compare">
          <div className="hero-inner">
            <h1 className="hero-headline">
              <span className="gradient-text">Compare</span> Two Cars Head-to-Head
            </h1>
            <p className="hero-sub">
              Pick any two Indian cars and see a detailed side-by-side 5-year cost
              analysis. Adjust shared parameters to make it a fair comparison.
            </p>
          </div>
        </div>
      )}

      {/* ── Calculator Tab ── */}
      {activeTab === "calculator" && (
        <main className="calculator-main" id="calculator">
          <div className="left-col">
            <InputPanel
              inputs={inputs}
              onInputChange={handleInputChange}
              emi={result.emi}
              loanAmount={result.loanAmount}
              onRoadPrice={result.onRoadPrice}
              selectedBrand={selectedBrand}
              selectedModel={selectedModel}
              selectedVariant={selectedVariant}
              onVariantSelected={handleVariantSelected}
            />
          </div>
          <div className="right-col">
            <ResultsPanel
              result={result}
              monthlyKm={inputs.monthlyKm}
              selectedBrand={selectedBrand}
              selectedModel={selectedModel}
              selectedVariant={selectedVariant}
              inputs={inputs}
            />
          </div>
        </main>
      )}

      {/* ── Compare Tab ── */}
      {activeTab === "compare" && <CompareView />}

      <style jsx>{`
        .tco-root {
          flex: 1;
          display: flex;
          flex-direction: column;
        }

        /* ── Hero ── */
        .hero-band {
          background: linear-gradient(
            180deg,
            rgba(124, 58, 237, 0.08) 0%,
            transparent 100%
          );
          border-bottom: 1px solid var(--border-subtle);
          padding: 32px 24px 28px;
          transition: background var(--transition-slow),
            border-color var(--transition-slow);
        }

        .hero-band--compare {
          background: linear-gradient(
            180deg,
            rgba(6, 182, 212, 0.07) 0%,
            rgba(124, 58, 237, 0.05) 50%,
            transparent 100%
          );
        }

        [data-theme="light"] .hero-band {
          background: linear-gradient(
            180deg,
            rgba(124, 58, 237, 0.05) 0%,
            transparent 100%
          );
        }

        .hero-inner {
          max-width: 1400px;
          margin: 0 auto;
        }

        .hero-headline {
          font-size: clamp(1.375rem, 3.5vw, 2rem);
          font-weight: 800;
          letter-spacing: -0.04em;
          color: var(--text-primary);
          margin-bottom: 8px;
          font-family: var(--font-outfit), sans-serif;
          transition: color var(--transition-slow);
        }

        .hero-sub {
          font-size: clamp(0.8rem, 2vw, 0.9375rem);
          color: var(--text-secondary);
          max-width: 680px;
          line-height: 1.6;
          transition: color var(--transition-slow);
        }

        /* ── Two-column calculator layout ── */
        .calculator-main {
          flex: 1;
          max-width: 1400px;
          width: 100%;
          margin: 0 auto;
          padding: 28px 20px 40px;
          display: grid;
          grid-template-columns: 1fr;
          gap: 28px;
        }

        @media (min-width: 1024px) {
          .calculator-main {
            grid-template-columns: 440px 1fr;
            align-items: start;
          }

          .left-col {
            position: sticky;
            top: 72px;
            max-height: calc(100vh - 76px);
            overflow-y: auto;
            padding-right: 4px;
            scrollbar-width: thin;
          }
        }

        .left-col,
        .right-col {
          min-width: 0;
        }
      `}</style>
    </div>
  );
}
