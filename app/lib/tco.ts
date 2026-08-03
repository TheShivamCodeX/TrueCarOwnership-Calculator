// Shared types for the TCO Calculator

export interface VehicleInputs {
  // Group A: Vehicle & Acquisition
  vehicleVariant: string;
  exShowroomPrice: number;
  rtoPercentage: number;
  downPayment: number;
  loanTenureMonths: number;
  interestRate: number;

  // Group B: Running Costs
  monthlyKm: number;
  mileageKmL: number;
  fuelPricePerL: number;

  // Group C: Fixed Annual Costs
  annualInsurance: number;
  annualMaintenance: number;
}

export interface YearlyBreakdown {
  year: number;
  depreciation: number;
  fuel: number;
  interest: number;
  insurance: number;
  maintenance: number;
  registration: number;
}

export interface TCOResult {
  totalCost: number;
  costPerMonth: number;
  costPerKm: number;
  depreciation: number;
  fuel: number;
  interest: number;
  insurance: number;
  maintenance: number;
  registration: number;
  yearlyBreakdown: YearlyBreakdown[];
  loanAmount: number;
  emi: number;
  onRoadPrice: number;
}

// Depreciation rates per year (% of initial on-road price lost per year)
export const DEPRECIATION_RATES = [0.20, 0.15, 0.12, 0.10, 0.08];

export function calculateTCO(inputs: VehicleInputs): TCOResult {
  const rtoAmount = (inputs.exShowroomPrice * inputs.rtoPercentage) / 100;
  const registrationCost = rtoAmount + 5000; // RTO + hypothecation + other fees
  const onRoadPrice = inputs.exShowroomPrice + rtoAmount + 5000;

  const loanAmount = Math.max(0, onRoadPrice - inputs.downPayment);
  const monthlyRate = inputs.interestRate / 100 / 12;
  const tenureMonths = inputs.loanTenureMonths;

  // EMI calculation
  let emi = 0;
  let totalInterest = 0;
  if (loanAmount > 0 && monthlyRate > 0) {
    emi =
      (loanAmount * monthlyRate * Math.pow(1 + monthlyRate, tenureMonths)) /
      (Math.pow(1 + monthlyRate, tenureMonths) - 1);
    totalInterest = Math.max(0, emi * tenureMonths - loanAmount);
  }

  // Annual fuel cost
  const annualFuelCost =
    (inputs.monthlyKm * 12 * inputs.fuelPricePerL) / inputs.mileageKmL;

  // Build yearly breakdown (5 years)
  const yearlyBreakdown: YearlyBreakdown[] = [];
  let accumulatedDepreciation = 0;
  let remainingLoanBalance = loanAmount;
  const yearsOfLoan = Math.ceil(tenureMonths / 12);

  for (let year = 1; year <= 5; year++) {
    const deprRate = DEPRECIATION_RATES[year - 1];
    const yearDepreciation = onRoadPrice * deprRate;
    accumulatedDepreciation += yearDepreciation;

    // Calculate interest portion for this year
    let yearInterest = 0;
    if (year <= yearsOfLoan && loanAmount > 0) {
      const monthsThisYear = year < yearsOfLoan ? 12 : tenureMonths % 12 || 12;
      for (let m = 0; m < monthsThisYear; m++) {
        const interestPortion = remainingLoanBalance * monthlyRate;
        const principalPortion = emi - interestPortion;
        yearInterest += interestPortion;
        remainingLoanBalance = Math.max(0, remainingLoanBalance - principalPortion);
      }
    }

    // Maintenance increases with age
    const maintenanceMultiplier = 1 + (year - 1) * 0.15; // +15% per year
    const yearMaintenance = inputs.annualMaintenance * maintenanceMultiplier;

    // Insurance decreases with age (IDV reduces)
    const insuranceMultiplier = 1 - (year - 1) * 0.05; // -5% per year
    const yearInsurance = inputs.annualInsurance * Math.max(0.6, insuranceMultiplier);

    yearlyBreakdown.push({
      year,
      depreciation: Math.round(yearDepreciation),
      fuel: Math.round(annualFuelCost),
      interest: Math.round(yearInterest),
      insurance: Math.round(yearInsurance),
      maintenance: Math.round(yearMaintenance),
      registration: year === 1 ? Math.round(registrationCost) : 0,
    });
  }

  // Sum totals
  const totalDepreciation = yearlyBreakdown.reduce((s, y) => s + y.depreciation, 0);
  const totalFuel = yearlyBreakdown.reduce((s, y) => s + y.fuel, 0);
  const totalInterestCalc = yearlyBreakdown.reduce((s, y) => s + y.interest, 0);
  const totalInsurance = yearlyBreakdown.reduce((s, y) => s + y.insurance, 0);
  const totalMaintenance = yearlyBreakdown.reduce((s, y) => s + y.maintenance, 0);

  const totalCost =
    totalDepreciation +
    totalFuel +
    totalInterestCalc +
    totalInsurance +
    totalMaintenance +
    registrationCost;

  const totalKm = inputs.monthlyKm * 60; // 60 months

  return {
    totalCost: Math.round(totalCost),
    costPerMonth: Math.round(totalCost / 60),
    costPerKm: totalKm > 0 ? Math.round((totalCost / totalKm) * 100) / 100 : 0,
    depreciation: Math.round(totalDepreciation),
    fuel: Math.round(totalFuel),
    interest: Math.round(totalInterestCalc),
    insurance: Math.round(totalInsurance),
    maintenance: Math.round(totalMaintenance),
    registration: Math.round(registrationCost),
    yearlyBreakdown,
    loanAmount: Math.round(loanAmount),
    emi: Math.round(emi),
    onRoadPrice: Math.round(onRoadPrice),
  };
}

export function formatINR(value: number): string {
  if (value >= 10000000) {
    return `₹${(value / 10000000).toFixed(2)} Cr`;
  }
  if (value >= 100000) {
    return `₹${(value / 100000).toFixed(2)} L`;
  }
  return `₹${value.toLocaleString("en-IN")}`;
}

export function formatINRShort(value: number): string {
  if (value >= 10000000) {
    return `₹${(value / 10000000).toFixed(1)}Cr`;
  }
  if (value >= 100000) {
    return `₹${(value / 100000).toFixed(1)}L`;
  }
  return `₹${value.toLocaleString("en-IN")}`;
}
