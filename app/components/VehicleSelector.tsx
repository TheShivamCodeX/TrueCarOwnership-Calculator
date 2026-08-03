"use client";

import React from "react";
import Image from "next/image";
import {
  CAR_DATABASE,
  CarBrand,
  CarModel,
  CarVariant,
  FUEL_TYPE_COLORS,
  FUEL_TYPE_EMOJI,
} from "../lib/carData";

export interface VehicleSelection {
  brand: string;
  model: string;
  variant: string;
  variantData: CarVariant;
}

interface VehicleSelectorProps {
  selectedBrand: string;
  selectedModel: string;
  selectedVariant: string;
  onSelectionChange: (selection: VehicleSelection) => void;
}

export default function VehicleSelector({
  selectedBrand,
  selectedModel,
  selectedVariant,
  onSelectionChange,
}: VehicleSelectorProps) {
  const brand: CarBrand | undefined = CAR_DATABASE.find(
    (b) => b.name === selectedBrand
  );
  const model: CarModel | undefined = brand?.models.find(
    (m) => m.name === selectedModel
  );
  const variant: CarVariant | undefined = model?.variants.find(
    (v) => v.name === selectedVariant
  );

  const handleBrandChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newBrand = e.target.value;
    const firstModel = CAR_DATABASE.find((b) => b.name === newBrand)?.models[0];
    const firstVariant = firstModel?.variants[0];
    if (firstModel && firstVariant) {
      onSelectionChange({
        brand: newBrand,
        model: firstModel.name,
        variant: firstVariant.name,
        variantData: firstVariant,
      });
    }
  };

  const handleModelChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newModel = e.target.value;
    const firstVariant = brand?.models.find((m) => m.name === newModel)?.variants[0];
    if (firstVariant) {
      onSelectionChange({
        brand: selectedBrand,
        model: newModel,
        variant: firstVariant.name,
        variantData: firstVariant,
      });
    }
  };

  const handleVariantChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const vName = e.target.value;
    const vData = model?.variants.find((v) => v.name === vName);
    if (vData) {
      onSelectionChange({
        brand: selectedBrand,
        model: selectedModel,
        variant: vName,
        variantData: vData,
      });
    }
  };

  const fuelColor = variant ? FUEL_TYPE_COLORS[variant.fuelType] : "#7c3aed";
  const fuelEmoji = variant ? FUEL_TYPE_EMOJI[variant.fuelType] : "⛽";

  return (
    <div className="vs-root">
      {/* ── Car Image Display ── */}
      {model && (
        <div className="car-image-card">
          <div className="car-image-wrap">
            <Image
              src={model.image}
              alt={`${selectedBrand} ${selectedModel}`}
              width={420}
              height={220}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "contain",
                transition: "opacity 0.4s ease, transform 0.4s ease",
              }}
              priority
            />
          </div>
          {/* Car identity strip */}
          <div className="car-identity">
            <div className="car-name-row">
              <div>
                <p className="car-brand-label">{selectedBrand}</p>
                <h3 className="car-model-name">{selectedModel}</h3>
              </div>
              <div className="car-body-badge">{model.bodyType}</div>
            </div>
            {variant && (
              <div className="car-specs-row">
                <span
                  className="car-spec-pill"
                  style={{
                    color: fuelColor,
                    borderColor: `${fuelColor}40`,
                    background: `${fuelColor}10`,
                  }}
                >
                  {fuelEmoji} {variant.fuelType}
                </span>
                <span className="car-spec-pill">⚙️ {variant.engine}</span>
                <span className="car-spec-pill">🔄 {variant.transmission}</span>
                <span className="car-spec-pill">🛣️ {variant.mileage} km/L</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── Dropdowns ── */}
      <div className="vs-selects">
        {/* Brand */}
        <div className="vs-field">
          <label className="vs-label" htmlFor="sel-brand">
            Brand
          </label>
          <select
            id="sel-brand"
            value={selectedBrand}
            onChange={handleBrandChange}
            aria-label="Select car brand"
          >
            {CAR_DATABASE.map((b) => (
              <option key={b.name} value={b.name}>
                {b.logo} {b.name}
              </option>
            ))}
          </select>
        </div>

        {/* Model */}
        <div className="vs-field">
          <label className="vs-label" htmlFor="sel-model">
            Model
          </label>
          <select
            id="sel-model"
            value={selectedModel}
            onChange={handleModelChange}
            aria-label="Select car model"
          >
            {brand?.models.map((m) => (
              <option key={m.name} value={m.name}>
                {m.name} ({m.bodyType})
              </option>
            ))}
          </select>
        </div>

        {/* Variant */}
        <div className="vs-field vs-field--full">
          <label className="vs-label" htmlFor="sel-variant">
            Variant
          </label>
          <select
            id="sel-variant"
            value={selectedVariant}
            onChange={handleVariantChange}
            aria-label="Select car variant"
          >
            {model?.variants.map((v) => (
              <option key={v.name} value={v.name}>
                {v.name} — ₹{(v.exShowroomPrice / 100000).toFixed(2)}L
              </option>
            ))}
          </select>
        </div>
      </div>

      <style jsx>{`
        .vs-root {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        /* ── Image Card ── */
        .car-image-card {
          border-radius: var(--radius-xl);
          border: 1px solid var(--car-img-border);
          background: var(--car-img-bg);
          overflow: hidden;
          transition: border-color var(--transition-normal),
            box-shadow var(--transition-normal),
            background-color var(--transition-slow);
        }

        .car-image-card:hover {
          border-color: var(--border-accent);
          box-shadow: var(--glow-primary);
        }

        .car-image-wrap {
          width: 100%;
          height: 160px;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 16px;
          position: relative;
          overflow: hidden;
        }

        .car-identity {
          padding: 12px 16px 14px;
          border-top: 1px solid var(--border-subtle);
          background: var(--bg-card);
          transition: background-color var(--transition-slow),
            border-color var(--transition-slow);
        }

        .car-name-row {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          margin-bottom: 10px;
        }

        .car-brand-label {
          font-size: 0.6875rem;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          color: var(--text-muted);
          margin-bottom: 2px;
          transition: color var(--transition-slow);
        }

        .car-model-name {
          font-size: 1.125rem;
          font-weight: 800;
          color: var(--text-primary);
          letter-spacing: -0.03em;
          transition: color var(--transition-slow);
        }

        .car-body-badge {
          font-size: 0.6875rem;
          font-weight: 600;
          color: var(--text-accent);
          background: rgba(124, 58, 237, 0.12);
          border: 1px solid rgba(124, 58, 237, 0.25);
          border-radius: 999px;
          padding: 3px 10px;
          white-space: nowrap;
          margin-top: 2px;
          transition: color var(--transition-slow),
            background-color var(--transition-slow);
        }

        .car-specs-row {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
        }

        .car-spec-pill {
          font-size: 0.6875rem;
          font-weight: 500;
          color: var(--text-secondary);
          background: var(--bg-elevated);
          border: 1px solid var(--border-subtle);
          border-radius: 999px;
          padding: 2px 9px;
          white-space: nowrap;
          transition: background-color var(--transition-slow),
            color var(--transition-slow), border-color var(--transition-slow);
        }

        /* ── Dropdowns ── */
        .vs-selects {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
        }

        .vs-field {
          display: flex;
          flex-direction: column;
          gap: 5px;
        }

        .vs-field--full {
          grid-column: 1 / -1;
        }

        .vs-label {
          font-size: 0.75rem;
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
