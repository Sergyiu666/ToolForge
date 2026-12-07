/** Romanian values in percent and RON. null always means TODO, never zero. */
export type RomanianRateSet = {
  effectiveFrom: string | null;
  lastVerified: string | null;
  vat: { standard: number | null; reduced: readonly number[] | null; zero: number | null };
  cas: number | null;
  cass: number | null;
  incomeTax: number | null;
  personalDeduction: number | null;
  minimumWage: number | null;
};

export const romanianRateSets: readonly RomanianRateSet[] = [
  {
    // TODO: establish the legal effective date; do not treat this as a dated statutory set.
    effectiveFrom: null,
    // TODO: verify against an official source and record its verification date.
    lastVerified: null,
    vat: {
      standard: 21, // Existing calculator default only; not newly verified.
      reduced: null, // TODO: verified reduced VAT rates.
      zero: null, // TODO: verified zero-rate rules/value.
    },
    cas: null, // TODO: verified CAS percentage.
    cass: null, // TODO: verified CASS percentage.
    incomeTax: null, // TODO: verified income tax percentage.
    personalDeduction: null, // TODO: verified deduction value/schedule in RON.
    minimumWage: null, // TODO: verified minimum wage in RON.
  },
];

function validDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

/** Latest effective set on/before date; unknown dates never establish legal applicability. */
export function getRomanianRates(date: string, sets: readonly RomanianRateSet[] = romanianRateSets): RomanianRateSet | undefined {
  if (!validDate(date)) return undefined;
  return sets.reduce<RomanianRateSet | undefined>((selected, set) => {
    if (!set.effectiveFrom || !validDate(set.effectiveFrom) || set.effectiveFrom > date) return selected;
    return !selected?.effectiveFrom || set.effectiveFrom > selected.effectiveFrom ? set : selected;
  }, undefined);
}

/** Preserve the manual calculator's legacy default until verified dated sets are supplied. */
export function getInitialVatRate(date: string): string {
  const matched = getRomanianRates(date);
  const rate = matched ? matched.vat.standard : romanianRateSets.find(set => set.effectiveFrom === null)?.vat.standard;
  return rate == null ? "" : String(rate);
}

/** Standard full-month, full-time payroll only; bounded to verified 2026 periods. */
export const PAYROLL_SOURCE = "https://static.anaf.ro/static/10/Anaf/legislatie/Cod_fiscal_norme_2023.htm";
export const MINIMUM_WAGE_SOURCE = "https://static.anaf.ro/static/3/Ploiesti/20260513160206_comunicat%20ajfp%20arges%20-%20salariul%20minim%20site.pdf";
export const EXEMPTION_SOURCE = "https://static.anaf.ro/static/3/Ploiesti/20260123091053_comunicat%20ajfp%20arges%20-%20sume%20neimpozitate%20site%20.pdf";
export const LABOUR_SOURCE = "https://legislatie.just.ro/Public/DetaliiDocumentAfis/128647";
export const PAYROLL_VERIFIED = "2026-12-05";

export const payrollRules = {
  cas: 25, cass: 10, incomeTax: 10, cam: 2.25,
  deductionCeilingAboveMinimum: 2000,
  deductionBandWidth: 50, deductionBandReduction: 0.5,
  deductionPercentByDependents: [20, 25, 30, 35, 45] as readonly number[],
  youthDeductionPercent: 15, schoolChildDeduction: 100,
  // Annual caps per category (EUR, converted at a user-entered rate): voluntary pension and voluntary health insurance.
  voluntaryPensionAnnualEur: 400, healthInsuranceAnnualEur: 400,
  // Meal tickets: CASS and income tax apply; CAS and CAM do not.
  mealTicketCass: 10,
};
export const workPayRules = {
  overtimeMinimumPremium: 75, nightMinimumPremium: 25,
  overtimeTimeOffDays: 90, nightReducedHoursPerDay: 1,
  minimumNightHoursPerShift: 3,
};
export const payrollPeriods = [
  { effectiveFrom: "2026-01-01", effectiveTo: "2026-06-30", minimumWage: 4050, exemptAmount: 300, exemptGrossCeiling: 4300 },
  { effectiveFrom: "2026-07-01", effectiveTo: "2026-12-31", minimumWage: 4325, exemptAmount: 200, exemptGrossCeiling: 4600 },
] as const;
export function getPayrollPeriod(date: string) {
  if (!validDate(date)) return undefined;
  return payrollPeriods.find(period => date >= period.effectiveFrom && date <= period.effectiveTo);
}