"use client";

import React, { useState } from "react";
import { TCOResult, VehicleInputs, formatINR } from "../lib/tco";

interface ExportPDFButtonProps {
  result: TCOResult;
  inputs: VehicleInputs;
  brand: string;
  model: string;
  variant: string;
}

export default function ExportPDFButton({
  result,
  inputs,
  brand,
  model,
  variant,
}: ExportPDFButtonProps) {
  const [loading, setLoading] = useState(false);

  const generatePDF = async () => {
    setLoading(true);
    try {
      // Dynamic import to avoid SSR issues
      const jsPDFModule = await import("jspdf");
      const jsPDF = jsPDFModule.default;
      const doc = new jsPDF("p", "mm", "a4");

      const W = 210;
      const margin = 15;
      const contentW = W - margin * 2;

      // ─── Colours ─────────────────────────────────────────────────────────
      const purple    = [124, 58, 237] as const;
      const darkBg    = [15, 15, 26] as const;
      const cardBg    = [22, 22, 39] as const;
      const white     = [255, 255, 255] as const;
      const offWhite  = [230, 230, 255] as const;
      const muted     = [140, 140, 170] as const;
      const teal      = [6, 182, 212] as const;
      const green     = [16, 185, 129] as const;
      const amber     = [245, 158, 11] as const;
      const violet    = [168, 85, 247] as const;
      const red       = [239, 68, 68] as const;

      const setRGB = (rgb: readonly [number, number, number], alpha = false) => {
        if (alpha) doc.setDrawColor(rgb[0], rgb[1], rgb[2]);
        else doc.setFillColor(rgb[0], rgb[1], rgb[2]);
        doc.setTextColor(rgb[0], rgb[1], rgb[2]);
      };

      let y = 0;

      // ─────────────────────────────────────────────────────────────────────
      // PAGE 1
      // ─────────────────────────────────────────────────────────────────────

      // Header gradient band
      doc.setFillColor(purple[0], purple[1], purple[2]);
      doc.rect(0, 0, W, 42, "F");

      // Decorative accent stripe
      doc.setFillColor(teal[0], teal[1], teal[2]);
      doc.rect(0, 38, W, 4, "F");

      // TCO Report title
      doc.setFontSize(22);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(white[0], white[1], white[2]);
      doc.text("Vehicle TCO Report", margin, 18);

      doc.setFontSize(9.5);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(offWhite[0], offWhite[1], offWhite[2]);
      doc.text("Total Cost of Ownership — 5-Year Analysis  |  India Market", margin, 27);

      // Date
      const now = new Date();
      doc.setFontSize(8);
      doc.setTextColor(offWhite[0], offWhite[1], offWhite[2]);
      doc.text(
        `Generated: ${now.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}`,
        W - margin,
        27,
        { align: "right" }
      );

      y = 52;

      // ── Vehicle Identity Block ───────────────────────────────────────────
      doc.setFillColor(darkBg[0], darkBg[1], darkBg[2]);
      doc.roundedRect(margin, y, contentW, 28, 3, 3, "F");

      doc.setFontSize(16);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(white[0], white[1], white[2]);
      doc.text(`${brand} ${model}`, margin + 8, y + 11);

      doc.setFontSize(9);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(muted[0], muted[1], muted[2]);
      doc.text(variant, margin + 8, y + 19);

      doc.setFontSize(9);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(violet[0], violet[1], violet[2]);
      doc.text(`Ex-showroom: ${formatINR(inputs.exShowroomPrice)}`, W - margin - 8, y + 11, { align: "right" });
      doc.setTextColor(teal[0], teal[1], teal[2]);
      doc.text(`On-road: ${formatINR(result.onRoadPrice)}`, W - margin - 8, y + 19, { align: "right" });

      y += 36;

      // ── 3 Headline Metric Cards ───────────────────────────────────────────
      const cardW = (contentW - 8) / 3;
      const cards = [
        { label: "Total 5-Year Cost", value: formatINR(result.totalCost), color: purple },
        { label: "Effective Monthly Cost", value: formatINR(result.costPerMonth), color: teal },
        { label: "Cost Per Kilometre", value: `\u20b9${result.costPerKm.toFixed(2)}/km`, color: green },
      ] as const;

      cards.forEach((card, i) => {
        const cx = margin + i * (cardW + 4);
        doc.setFillColor(cardBg[0], cardBg[1], cardBg[2]);
        doc.roundedRect(cx, y, cardW, 22, 3, 3, "F");

        // Accent top border
        doc.setFillColor(card.color[0], card.color[1], card.color[2]);
        doc.rect(cx, y, cardW, 2, "F");

        doc.setFontSize(7);
        doc.setFont("helvetica", "normal");
        doc.setTextColor(muted[0], muted[1], muted[2]);
        doc.text(card.label.toUpperCase(), cx + cardW / 2, y + 8, { align: "center" });

        doc.setFontSize(12);
        doc.setFont("helvetica", "bold");
        doc.setTextColor(card.color[0], card.color[1], card.color[2]);
        doc.text(card.value, cx + cardW / 2, y + 16, { align: "center" });
      });

      y += 30;

      // ── Cost Breakdown Table ──────────────────────────────────────────────
      doc.setFontSize(11);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(white[0], white[1], white[2]);
      doc.text("5-Year Cost Breakdown", margin, y);
      y += 6;

      const tableRows = [
        { label: "Depreciation",      value: result.depreciation,   color: purple,    pct: (result.depreciation / result.totalCost) * 100 },
        { label: "Fuel Cost",         value: result.fuel,           color: teal,      pct: (result.fuel / result.totalCost) * 100 },
        { label: "Loan Interest",     value: result.interest,       color: amber,     pct: (result.interest / result.totalCost) * 100 },
        { label: "Insurance",         value: result.insurance,      color: green,     pct: (result.insurance / result.totalCost) * 100 },
        { label: "Maintenance",       value: result.maintenance,    color: violet,    pct: (result.maintenance / result.totalCost) * 100 },
        { label: "Registration/RTO",  value: result.registration,   color: red,       pct: (result.registration / result.totalCost) * 100 },
      ];

      // Table header row
      doc.setFillColor(purple[0], purple[1], purple[2]);
      doc.rect(margin, y, contentW, 7, "F");
      doc.setFontSize(7.5);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(white[0], white[1], white[2]);
      doc.text("Cost Category", margin + 3, y + 5);
      doc.text("Amount (5 Yr)", margin + contentW * 0.52, y + 5, { align: "right" });
      doc.text("% Share", W - margin - 3, y + 5, { align: "right" });
      y += 7;

      tableRows.forEach((row, idx) => {
        const rowH = 9;
        if (idx % 2 === 0) {
          doc.setFillColor(cardBg[0], cardBg[1], cardBg[2]);
          doc.rect(margin, y, contentW, rowH, "F");
        }

        // Color dot
        doc.setFillColor(row.color[0], row.color[1], row.color[2]);
        doc.circle(margin + 4, y + rowH / 2, 2, "F");

        doc.setFontSize(8);
        doc.setFont("helvetica", "normal");
        doc.setTextColor(offWhite[0], offWhite[1], offWhite[2]);
        doc.text(row.label, margin + 9, y + 6);

        doc.setFont("helvetica", "bold");
        doc.setTextColor(row.color[0], row.color[1], row.color[2]);
        doc.text(formatINR(row.value), margin + contentW * 0.52, y + 6, { align: "right" });

        // Bar
        const barMaxW = 35;
        const barW = (row.pct / 100) * barMaxW;
        doc.setFillColor(60, 60, 90);
        doc.rect(W - margin - barMaxW - 18, y + 2.5, barMaxW, 4, "F");
        doc.setFillColor(row.color[0], row.color[1], row.color[2]);
        doc.rect(W - margin - barMaxW - 18, y + 2.5, barW, 4, "F");

        doc.setFont("helvetica", "normal");
        doc.setTextColor(muted[0], muted[1], muted[2]);
        doc.text(`${row.pct.toFixed(1)}%`, W - margin - 3, y + 6, { align: "right" });

        y += rowH;
      });

      // Total row
      doc.setFillColor(purple[0] * 0.3, purple[1] * 0.3, purple[2] * 0.3);
      doc.rect(margin, y, contentW, 10, "F");
      doc.setFillColor(purple[0], purple[1], purple[2]);
      doc.rect(margin, y, 2, 10, "F");
      doc.setFontSize(9);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(white[0], white[1], white[2]);
      doc.text("GRAND TOTAL (5 Years)", margin + 6, y + 7);
      doc.setTextColor(violet[0], violet[1], violet[2]);
      doc.text(formatINR(result.totalCost), margin + contentW * 0.52, y + 7, { align: "right" });
      y += 18;

      // ── Financing Summary ────────────────────────────────────────────────
      doc.setFontSize(11);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(white[0], white[1], white[2]);
      doc.text("Financing Summary", margin, y);
      y += 6;

      const finRows = [
        ["Loan Amount",    formatINR(result.loanAmount)],
        ["Down Payment",   formatINR(inputs.downPayment)],
        ["Monthly EMI",    formatINR(result.emi)],
        ["Loan Tenure",    `${inputs.loanTenureMonths} months (${(inputs.loanTenureMonths / 12).toFixed(1)} yrs)`],
        ["Interest Rate",  `${inputs.interestRate}% p.a.`],
        ["Total Interest Paid", formatINR(result.interest)],
      ];

      doc.setFillColor(darkBg[0], darkBg[1], darkBg[2]);
      doc.roundedRect(margin, y, contentW, finRows.length * 8 + 4, 3, 3, "F");

      finRows.forEach(([label, val], i) => {
        const rowY = y + 6 + i * 8;
        if (i < finRows.length - 1) {
          doc.setDrawColor(50, 50, 75);
          doc.setLineWidth(0.3);
          doc.line(margin + 4, rowY + 2, W - margin - 4, rowY + 2);
        }
        doc.setFontSize(8);
        doc.setFont("helvetica", "normal");
        doc.setTextColor(muted[0], muted[1], muted[2]);
        doc.text(label, margin + 6, rowY);
        doc.setFont("helvetica", "bold");
        doc.setTextColor(offWhite[0], offWhite[1], offWhite[2]);
        doc.text(val, W - margin - 6, rowY, { align: "right" });
      });

      y += finRows.length * 8 + 12;

      // ─────────────────────────────────────────────────────────────────────
      // PAGE 2 — Year-by-Year Breakdown
      // ─────────────────────────────────────────────────────────────────────
      doc.addPage();
      y = 0;

      // Page 2 header
      doc.setFillColor(purple[0], purple[1], purple[2]);
      doc.rect(0, 0, W, 28, "F");
      doc.setFontSize(14);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(white[0], white[1], white[2]);
      doc.text(`${brand} ${model} — Year-by-Year Cost Analysis`, margin, 18);

      y = 36;

      // Year-by-year table header
      const cols = ["Year", "Depreciation", "Fuel", "Interest", "Insurance", "Maintenance", "Reg.", "Year Total"];
      const colWidths = [14, 30, 25, 22, 24, 28, 16, 28];
      let cx2 = margin;

      doc.setFillColor(purple[0], purple[1], purple[2]);
      doc.rect(margin, y, contentW, 8, "F");

      cols.forEach((col, i) => {
        doc.setFontSize(6.5);
        doc.setFont("helvetica", "bold");
        doc.setTextColor(white[0], white[1], white[2]);
        doc.text(col, cx2 + colWidths[i] / 2, y + 5.5, { align: "center" });
        cx2 += colWidths[i];
      });
      y += 8;

      const segColors = [purple, teal, amber, green, violet, red, muted];

      result.yearlyBreakdown.forEach((yr, rowIdx) => {
        const rowH = 10;
        if (rowIdx % 2 === 0) {
          doc.setFillColor(cardBg[0], cardBg[1], cardBg[2]);
          doc.rect(margin, y, contentW, rowH, "F");
        }

        const yearTotal = yr.depreciation + yr.fuel + yr.interest + yr.insurance + yr.maintenance + yr.registration;
        const vals = [
          `Year ${yr.year}`,
          formatINR(yr.depreciation),
          formatINR(yr.fuel),
          formatINR(yr.interest),
          formatINR(yr.insurance),
          formatINR(yr.maintenance),
          formatINR(yr.registration),
          formatINR(yearTotal),
        ];

        cx2 = margin;
        vals.forEach((val, ci) => {
          const colColor = ci === 0 ? offWhite : ci === vals.length - 1 ? violet : segColors[ci - 1];
          doc.setFontSize(7.5);
          doc.setFont("helvetica", ci === vals.length - 1 ? "bold" : "normal");
          doc.setTextColor(colColor[0], colColor[1], colColor[2]);
          doc.text(val, cx2 + colWidths[ci] / 2, y + 6.5, { align: "center" });
          cx2 += colWidths[ci];
        });

        y += rowH;
      });

      // Grand total row
      const grandTotal =
        result.depreciation + result.fuel + result.interest + result.insurance + result.maintenance + result.registration;
      const grandTotals = ["TOTAL", formatINR(result.depreciation), formatINR(result.fuel), formatINR(result.interest), formatINR(result.insurance), formatINR(result.maintenance), "—", formatINR(grandTotal)];

      doc.setFillColor(Math.floor(purple[0] * 0.25), Math.floor(purple[1] * 0.25), Math.floor(purple[2] * 0.25));
      doc.rect(margin, y, contentW, 10, "F");
      doc.setFillColor(purple[0], purple[1], purple[2]);
      doc.rect(margin, y, 2, 10, "F");

      cx2 = margin;
      grandTotals.forEach((val, ci) => {
        doc.setFontSize(7.5);
        doc.setFont("helvetica", "bold");
        doc.setTextColor(ci === grandTotals.length - 1 ? violet[0] : white[0], ci === grandTotals.length - 1 ? violet[1] : white[1], ci === grandTotals.length - 1 ? violet[2] : white[2]);
        doc.text(val, cx2 + colWidths[ci] / 2, y + 6.5, { align: "center" });
        cx2 += colWidths[ci];
      });
      y += 18;

      // ── Usage Parameters ─────────────────────────────────────────────────
      doc.setFontSize(11);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(white[0], white[1], white[2]);
      doc.text("Usage Parameters", margin, y);
      y += 6;

      const usageRows = [
        ["Monthly Distance", `${inputs.monthlyKm.toLocaleString("en-IN")} km`],
        ["Annual Distance", `${(inputs.monthlyKm * 12).toLocaleString("en-IN")} km`],
        ["5-Year Distance", `${(inputs.monthlyKm * 60).toLocaleString("en-IN")} km`],
        ["Mileage (ARAI)", `${inputs.mileageKmL} km/L`],
        ["Fuel Price", `\u20b9${inputs.fuelPricePerL.toFixed(1)}/L`],
        ["RTO / State Tax", `${inputs.rtoPercentage}%`],
        ["Annual Insurance", formatINR(inputs.annualInsurance)],
        ["Annual Maintenance", formatINR(inputs.annualMaintenance)],
      ];

      const halfCols = Math.ceil(usageRows.length / 2);
      const paramColW = (contentW - 8) / 2;

      usageRows.forEach(([label, val], i) => {
        const col = i < halfCols ? 0 : 1;
        const row = i < halfCols ? i : i - halfCols;
        const px = margin + col * (paramColW + 8);
        const py = y + row * 9;

        if (i === 0 || i === halfCols) {
          doc.setFillColor(darkBg[0], darkBg[1], darkBg[2]);
          doc.roundedRect(px, py, paramColW, halfCols * 9 + 4, 3, 3, "F");
        }

        doc.setFontSize(7.5);
        doc.setFont("helvetica", "normal");
        doc.setTextColor(muted[0], muted[1], muted[2]);
        doc.text(label, px + 5, py + 7);
        doc.setFont("helvetica", "bold");
        doc.setTextColor(offWhite[0], offWhite[1], offWhite[2]);
        doc.text(val, px + paramColW - 5, py + 7, { align: "right" });
      });

      y += halfCols * 9 + 14;

      // ── Disclaimer ────────────────────────────────────────────────────────
      const discY = 280;
      doc.setDrawColor(purple[0], purple[1], purple[2]);
      doc.setLineWidth(0.3);
      doc.line(margin, discY, W - margin, discY);

      doc.setFontSize(7);
      doc.setFont("helvetica", "italic");
      doc.setTextColor(muted[0], muted[1], muted[2]);
      doc.text(
        "Disclaimer: This report is for informational purposes only. Costs are estimates based on standard Indian market depreciation rates,",
        margin,
        discY + 4
      );
      doc.text(
        "ARAI mileage figures, and typical financing conditions. Actual costs may vary based on driving habits, market conditions, and location.",
        margin,
        discY + 8
      );
      doc.text(
        `TCO Calculator — India  |  tcocalculator.in  |  Generated on ${now.toLocaleDateString("en-IN")}`,
        W / 2,
        discY + 14,
        { align: "center" }
      );

      // ── Page numbers ──────────────────────────────────────────────────────
      const totalPages = 2;
      for (let p = 1; p <= totalPages; p++) {
        doc.setPage(p);
        doc.setFontSize(7.5);
        doc.setFont("helvetica", "normal");
        doc.setTextColor(muted[0], muted[1], muted[2]);
        doc.text(`Page ${p} of ${totalPages}`, W - margin, 290, { align: "right" });
      }

      // Save
      const fileName = `TCO_${brand}_${model}_${variant.replace(/\s+/g, "_").replace(/[^a-zA-Z0-9_]/g, "")}.pdf`;
      doc.save(fileName);
    } catch (err) {
      console.error("PDF generation failed:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      id="export-pdf-btn"
      onClick={generatePDF}
      disabled={loading}
      className="pdf-btn"
      aria-label="Export TCO report as PDF"
      title="Download a 2-page PDF report with all TCO data"
    >
      {loading ? (
        <>
          <span className="pdf-spinner" />
          Generating...
        </>
      ) : (
        <>
          <span className="pdf-icon">📄</span>
          Export PDF
        </>
      )}

      <style jsx>{`
        .pdf-btn {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 10px 20px;
          border-radius: 10px;
          border: 1px solid rgba(124, 58, 237, 0.4);
          background: linear-gradient(
            135deg,
            rgba(124, 58, 237, 0.15),
            rgba(168, 85, 247, 0.08)
          );
          color: #a78bfa;
          font-size: 0.875rem;
          font-weight: 700;
          cursor: pointer;
          transition: all 150ms cubic-bezier(0.4, 0, 0.2, 1);
          white-space: nowrap;
        }

        .pdf-btn:hover:not(:disabled) {
          background: linear-gradient(
            135deg,
            rgba(124, 58, 237, 0.25),
            rgba(168, 85, 247, 0.15)
          );
          border-color: rgba(124, 58, 237, 0.65);
          box-shadow: 0 0 20px rgba(124, 58, 237, 0.25);
          transform: translateY(-1px);
        }

        .pdf-btn:active:not(:disabled) {
          transform: translateY(0);
        }

        .pdf-btn:disabled {
          opacity: 0.7;
          cursor: wait;
        }

        .pdf-icon {
          font-size: 1rem;
          line-height: 1;
        }

        .pdf-spinner {
          width: 14px;
          height: 14px;
          border: 2px solid rgba(167, 139, 250, 0.3);
          border-top-color: #a78bfa;
          border-radius: 50%;
          animation: spin 0.7s linear infinite;
          display: inline-block;
          flex-shrink: 0;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        [data-theme="light"] .pdf-btn {
          border-color: rgba(124, 58, 237, 0.35);
          color: #6d28d9;
        }
      `}</style>
    </button>
  );
}
