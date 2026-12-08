import { getPayrollPeriod, payrollRules, workPayRules } from "@/config/rates";

export type SalaryInput = {
  date: string; baseSalary: number; bonuses: number; mainJob: boolean;
  minimumExemptionConfirmed: boolean; dependents: number; youthEligible: boolean;
  schoolChildren: number; otherDeductions: number;
  mealTickets?: number; mealTicketValue?: number; pillar3?: number; healthInsurance?: number; unionDues?: number; eurRate?: number;
  pillar3UsedEur?: number; healthUsedEur?: number;
};
export const money = (value: number) => Math.round((value + Number.EPSILON) * 100) / 100;
const nonnegative = (value: number) => Number.isFinite(value) && value >= 0;

export function salaryEstimate(input: SalaryInput) {
  const period = getPayrollPeriod(input.date);
  if (!period) return { error: "Verified salary rules cover January–December 2026 only." } as const;
  if (![input.baseSalary, input.bonuses, input.dependents, input.schoolChildren, input.otherDeductions].every(nonnegative)
    || !Number.isInteger(input.dependents) || !Number.isInteger(input.schoolChildren)) {
    return { error: "Enter valid non-negative amounts and whole counts." } as const;
  }
  const extras = [input.mealTickets ?? 0, input.mealTicketValue ?? 0, input.pillar3 ?? 0, input.healthInsurance ?? 0, input.unionDues ?? 0, input.eurRate ?? 0, input.pillar3UsedEur ?? 0, input.healthUsedEur ?? 0];
  if (!extras.every(nonnegative) || !Number.isInteger(input.mealTickets ?? 0)) return { error: "Enter valid non-negative amounts and whole counts." } as const;
  if (((input.pillar3 ?? 0) > 0 || (input.healthInsurance ?? 0) > 0) && !((input.eurRate ?? 0) > 0)) return { error: "Enter the EUR/RON rate to cap pension and health insurance deductions." } as const;
  if ((input.mealTickets ?? 0) > 0 && !((input.mealTicketValue ?? 0) > 0)) return { error: "Enter a positive meal ticket value." } as const;
  if (input.baseSalary < period.minimumWage) return { error: "Base salary is below the full-time minimum for this month." } as const;
  const gross = money(input.baseSalary + input.bonuses);
  const mealValue = money((input.mealTickets ?? 0) * (input.mealTicketValue ?? 0));
  const deductionGross = money(gross + mealValue);
  const exempt = input.mainJob && input.minimumExemptionConfirmed && input.baseSalary === period.minimumWage
    && gross <= period.exemptGrossCeiling ? period.exemptAmount : 0;
  const contributionBase = money(gross - exempt);
  const cas = Math.round(contributionBase * payrollRules.cas / 100);
  const cass = Math.round(contributionBase * payrollRules.cass / 100);
  const cam = Math.round(contributionBase * payrollRules.cam / 100);
  const withinCeiling = deductionGross <= period.minimumWage + payrollRules.deductionCeilingAboveMinimum;
  const initialPercent = payrollRules.deductionPercentByDependents[Math.min(input.dependents, 4)] ?? 0;
  const band = Math.max(0, Math.ceil((deductionGross - period.minimumWage) / payrollRules.deductionBandWidth));
  const basicDeduction = input.mainJob && withinCeiling ? money(period.minimumWage * Math.max(0, initialPercent - band * payrollRules.deductionBandReduction) / 100) : 0;
  const youthDeduction = input.mainJob && withinCeiling && input.youthEligible ? money(period.minimumWage * payrollRules.youthDeductionPercent / 100) : 0;
  const childDeduction = input.mainJob ? input.schoolChildren * payrollRules.schoolChildDeduction : 0;
  const mealCass = Math.round((contributionBase + mealValue) * payrollRules.mealTicketCass / 100) - cass;
  const remainingCap = (cap: number, used: number) => money(Math.max(0, cap - used) * (input.eurRate ?? 0));
  const pillar3Deduction = input.mainJob ? Math.min(input.pillar3 ?? 0, remainingCap(payrollRules.voluntaryPensionAnnualEur, input.pillar3UsedEur ?? 0)) : 0;
  const healthDeduction = input.mainJob ? Math.min(input.healthInsurance ?? 0, remainingCap(payrollRules.healthInsuranceAnnualEur, input.healthUsedEur ?? 0)) : 0;
  const unionDeduction = input.mainJob ? (input.unionDues ?? 0) : 0;
  const availableTaxBase = Math.max(0, money(contributionBase - cas - cass + mealValue - mealCass));
  const personalDeduction = Math.min(availableTaxBase, money(basicDeduction + youthDeduction + childDeduction));
  const otherDeduction = input.mainJob ? Math.min(Math.max(0, availableTaxBase - personalDeduction), money(input.otherDeductions + pillar3Deduction + healthDeduction + unionDeduction)) : 0;
  const taxBase = Math.max(0, money(availableTaxBase - personalDeduction - otherDeduction));
  const incomeTax = Math.round(taxBase * payrollRules.incomeTax / 100);
  return { gross, exempt, contributionBase, cas, cass, cam, basicDeduction, youthDeduction, childDeduction,
    personalDeduction, otherDeduction, pillar3Deduction, healthDeduction, unionDeduction, mealValue, mealCass,
    taxBase, incomeTax, net: money(gross - cas - cass - mealCass - incomeTax), totalNet: money(gross - cas - cass - mealCass - incomeTax + mealValue),
    employerCost: money(gross + cam + mealValue), totalTaxes: money(cas + cass + mealCass + incomeTax + cam) };
}

export type WorkPayInput = {
  baseSalary: number; normalHours: number; overtimeHours: number; overtimePremium: number;
  overtimeMode: "cash" | "time-off"; nightHours: number; nightPremium: number;
  nightMode: "premium" | "reduced"; nightEligible: boolean; qualifyingNightDays: number;
};
export function workPayEstimate(input: WorkPayInput) {
  if (![input.baseSalary, input.normalHours, input.overtimeHours, input.overtimePremium, input.nightHours, input.nightPremium, input.qualifyingNightDays].every(nonnegative)
    || input.baseSalary <= 0 || input.normalHours <= 0 || !Number.isInteger(input.qualifyingNightDays)) {
    return { error: "Enter valid non-negative amounts and whole counts." } as const;
  }
  if (input.overtimeMode === "cash" && input.overtimePremium < workPayRules.overtimeMinimumPremium)
    return { error: "Paid overtime premium must be at least 75%." } as const;
  if (input.nightMode === "premium" && input.nightEligible && input.nightPremium < workPayRules.nightMinimumPremium)
    return { error: "Night premium must be at least 25%." } as const;
  if (input.nightHours > input.normalHours + input.overtimeHours
    || input.qualifyingNightDays * workPayRules.minimumNightHoursPerShift > input.nightHours)
    return { error: "Night hours or qualifying shifts exceed the hours entered." } as const;
  const hourlyRate = input.baseSalary / input.normalHours;
  const overtimeBase = input.overtimeMode === "cash" ? money(hourlyRate * input.overtimeHours) : 0;
  const overtimeSupplement = input.overtimeMode === "cash" ? money(hourlyRate * input.overtimeHours * input.overtimePremium / 100) : 0;
  const nightSupplement = input.nightEligible && input.nightMode === "premium" ? money(hourlyRate * input.nightHours * input.nightPremium / 100) : 0;
  const extraGross = money(overtimeBase + overtimeSupplement + nightSupplement);
  return { hourlyRate: money(hourlyRate), overtimeBase, overtimeSupplement, nightSupplement, extraGross,
    totalGross: money(input.baseSalary + extraGross), timeOffHours: input.overtimeMode === "time-off" ? input.overtimeHours : 0,
    reducedNightHours: input.nightEligible && input.nightMode === "reduced" ? input.qualifyingNightDays * workPayRules.nightReducedHoursPerDay : 0 };
}