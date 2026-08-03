"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import TCOCalculator, { ActiveTab } from "../../components/TCOCalculator";

function CalculatorContent() {
  const searchParams = useSearchParams();
  const [activeTab, setActiveTab] = useState<ActiveTab>("calculator");

  useEffect(() => {
    const tab = searchParams.get("tab");
    if (tab === "compare") setActiveTab("compare");
  }, [searchParams]);

  return (
    <>
      <Navbar
        showTabs={true}
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />
      <TCOCalculator activeTab={activeTab} />
      <Footer />
    </>
  );
}

export default function CalculatorPage() {
  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        background: "var(--bg-base)",
      }}
    >
      <Suspense
        fallback={
          <div
            style={{
              minHeight: "100vh",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: "var(--bg-base)",
              flexDirection: "column",
              gap: 16,
            }}
          >
            <div
              style={{
                width: 40,
                height: 40,
                borderRadius: "50%",
                border: "3px solid rgba(124,58,237,0.2)",
                borderTopColor: "#7c3aed",
                animation: "spin 0.8s linear infinite",
              }}
            />
          </div>
        }
      >
        <CalculatorContent />
      </Suspense>
    </div>
  );
}
