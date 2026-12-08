import { describe, expect, it } from 'vitest';
import { getPayrollPeriod, payrollRules, workPayRules } from '@/config/rates';
import { salaryEstimate, workPayEstimate, type SalaryInput, type WorkPayInput } from './payroll';
const salary: SalaryInput = { date: '2026-12-01', baseSalary: 8000, bonuses: 0, mainJob: true, minimumExemptionConfirmed: false, dependents: 0, youthEligible: false, schoolChildren: 0, otherDeductions: 0 };
const work: WorkPayInput = { baseSalary: 8000, normalHours: 160, overtimeHours: 10, overtimePremium: 75, overtimeMode: 'cash', nightHours: 20, nightPremium: 25, nightMode: 'premium', nightEligible: true, qualifyingNightDays: 0 };
function result(overrides: Partial<SalaryInput> = {}) { const r = salaryEstimate({ ...salary, ...overrides }); if ('error' in r) throw Error(r.error); return r; }
function pay(overrides: Partial<WorkPayInput> = {}) { const r = workPayEstimate({ ...work, ...overrides }); if ('error' in r) throw Error(r.error); return r; }
describe('Phase 6 salary', () => {
  it('uses 25% CAS', () => expect(result().cas).toBe(2000));
  it('uses 10% CASS', () => expect(result().cass).toBe(800));
  it('uses 10% income tax after employee contributions', () => expect(result().incomeTax).toBe(520));
  it('charges 2.25% CAM only to the employer', () => { expect(result().cam).toBe(180); expect(result().net).toBe(4680); expect(result().employerCost).toBe(8180); });
  it('uses the 4050 minimum and 300 exemption through June', () => { const r = result({ date: '2026-06-30', baseSalary: 4050, minimumExemptionConfirmed: true }); expect(r.exempt).toBe(300); expect(r.basicDeduction).toBe(810); expect(r.net).toBe(2574); expect(r.cam).toBe(84); });
  it('uses the 4325 minimum and 200 exemption from July', () => { const r = result({ date: '2026-07-01', baseSalary: 4325, minimumExemptionConfirmed: true }); expect(r.exempt).toBe(200); expect(r.basicDeduction).toBe(865); expect(r.net).toBe(2699); });
  it('requires explicit minimum-wage exemption confirmation', () => expect(result({ baseSalary: 4325 }).exempt).toBe(0));
  it('caps the exemption at 4300 inclusive in the first half', () => { expect(result({ date: '2026-01-01', baseSalary: 4050, bonuses: 250, minimumExemptionConfirmed: true }).exempt).toBe(300); expect(result({ date: '2026-01-01', baseSalary: 4050, bonuses: 251, minimumExemptionConfirmed: true }).exempt).toBe(0); });
  it('caps the exemption at 4600 inclusive in the second half', () => { expect(result({ baseSalary: 4325, bonuses: 275, minimumExemptionConfirmed: true }).exempt).toBe(200); expect(result({ baseSalary: 4325, bonuses: 276, minimumExemptionConfirmed: true }).exempt).toBe(0); });
  it('requires the contractual base to equal the minimum', () => expect(result({ baseSalary: 4400, minimumExemptionConfirmed: true }).exempt).toBe(0));
  it('reduces deduction by 0.5 points for every 50 RON band', () => { expect(result({ baseSalary: 4375 }).basicDeduction).toBe(843.38); expect(result({ baseSalary: 4376 }).basicDeduction).toBe(821.75); });
  it('uses 45% for four or more dependents', () => { expect(result({ baseSalary: 4325, dependents: 4 }).basicDeduction).toBe(1946.25); expect(result({ baseSalary: 4325, dependents: 8 }).basicDeduction).toBe(1946.25); });
  it('retains dependent deduction at minimum+2000 and removes above it', () => { expect(result({ baseSalary: 6325, dependents: 1 }).basicDeduction).toBe(216.25); expect(result({ baseSalary: 6326, dependents: 1 }).basicDeduction).toBe(0); });
  it('applies the 15% youth deduction only up to minimum+2000', () => { expect(result({ baseSalary: 6325, youthEligible: true }).youthDeduction).toBe(648.75); expect(result({ baseSalary: 6326, youthEligible: true }).youthDeduction).toBe(0); });
  it('allows 100 per eligible school child regardless of income', () => expect(result({ schoolChildren: 2 }).childDeduction).toBe(200));
  it('removes personal deductions and exemption at a secondary job', () => { const r = result({ baseSalary: 4325, mainJob: false, minimumExemptionConfirmed: true, youthEligible: true, dependents: 4, schoolChildren: 2, otherDeductions: 100 }); expect(r.exempt).toBe(0); expect(r.personalDeduction).toBe(0); expect(r.otherDeduction).toBe(0); });
  it('never creates negative tax when deductions exceed taxable income', () => { const r = result({ otherDeductions: 100000 }); expect(r.taxBase).toBe(0); expect(r.incomeTax).toBe(0); });
  it('blocks unknown years, invalid dates and salaries below the full-time minimum', () => { expect(getPayrollPeriod('2027-01-01')).toBeUndefined(); expect(getPayrollPeriod('2026-02-30')).toBeUndefined(); expect(salaryEstimate({ ...salary, date: '2025-12-31' })).toHaveProperty('error'); expect(salaryEstimate({ ...salary, baseSalary: 4324 })).toHaveProperty('error'); });
  it('rejects invalid and fractional counts', () => { expect(salaryEstimate({ ...salary, bonuses: NaN })).toHaveProperty('error'); expect(salaryEstimate({ ...salary, dependents: 1.5 })).toHaveProperty('error'); });
});
describe('Phase 6 overtime and night work', () => {
  it('pays overtime base plus the minimum 75% premium, not 200% automatically', () => { expect(pay().overtimeBase).toBe(500); expect(pay().overtimeSupplement).toBe(375); });
  it('uses the contractual premium when higher than 75%', () => expect(pay({ overtimePremium: 100 }).overtimeSupplement).toBe(500));
  it('pays only a 25% night supplement without double-counting regular base', () => { expect(pay().nightSupplement).toBe(250); expect(pay().totalGross).toBe(9125); });
  it('tracks paid time-off instead of cash overtime', () => { const r = pay({ overtimeMode: 'time-off' }); expect(r.timeOffHours).toBe(10); expect(r.overtimeBase).toBe(0); expect(r.overtimeSupplement).toBe(0); expect(workPayRules.overtimeTimeOffDays).toBe(90); });
  it('supports one-hour shorter shifts instead of the night supplement', () => { const r = pay({ nightMode: 'reduced', qualifyingNightDays: 5 }); expect(r.reducedNightHours).toBe(5); expect(r.nightSupplement).toBe(0); });
  it('does not presume night-pay eligibility', () => expect(pay({ nightEligible: false }).nightSupplement).toBe(0));
  it('rejects cash premiums below the statutory minima', () => { expect(workPayEstimate({ ...work, overtimePremium: 74 })).toHaveProperty('error'); expect(workPayEstimate({ ...work, nightPremium: 24 })).toHaveProperty('error'); });
  it('rejects zero divisors, negative hours and impossible night totals', () => { expect(workPayEstimate({ ...work, normalHours: 0 })).toHaveProperty('error'); expect(workPayEstimate({ ...work, overtimeHours: -1 })).toHaveProperty('error'); expect(workPayEstimate({ ...work, nightHours: 171 })).toHaveProperty('error'); expect(workPayEstimate({ ...work, qualifyingNightDays: 7 })).toHaveProperty('error'); });
  it('keeps verified percentages centralized', () => { expect(payrollRules.cam).toBe(2.25); expect(workPayRules.minimumNightHoursPerShift).toBe(3); });
});
describe('Salary meal tickets and eligible deductions', () => {
  it('taxes meal tickets with CASS and income tax only', () => { const base = result(); const r = result({ mealTickets: 20, mealTicketValue: 40 }); expect(r.mealValue).toBe(800); expect(r.mealCass).toBe(80); expect(r.cas).toBe(base.cas); expect(r.cam).toBe(base.cam); expect(r.incomeTax - base.incomeTax).toBe(72); expect(r.totalNet).toBe(r.net + 800); });
  it('caps pension and health deductions at remaining annual allowances, not monthly twelfths', () => { const r = result({ pillar3: 1000, pillar3UsedEur: 350, healthInsurance: 50, eurRate: 5.1 }); expect(r.pillar3Deduction).toBe(255); expect(r.healthDeduction).toBe(50); expect(r.otherDeduction).toBe(305); });
  it('requires an EUR rate for capped deductions', () => { expect(salaryEstimate({ ...salary, pillar3: 100 })).toHaveProperty('error'); });
  it('allows an annual allowance in one month and stops at exhaustion', () => { expect(result({ pillar3: 3000, eurRate: 5 }).pillar3Deduction).toBe(2000); expect(result({ pillar3: 100, pillar3UsedEur: 400, eurRate: 5 }).pillar3Deduction).toBe(0); expect(result({ healthInsurance: 100, healthUsedEur: 500, eurRate: 5 }).healthDeduction).toBe(0); });
  it('includes meal tickets when checking personal deduction income', () => { const r = result({ baseSalary: 6325, dependents: 1, youthEligible: true, mealTickets: 1, mealTicketValue: 40 }); expect(r.basicDeduction).toBe(0); expect(r.youthDeduction).toBe(0); });
  it('includes vouchers in employer cost and leaves their full value on the card', () => { const r = result({ mealTickets: 20, mealTicketValue: 40 }); expect(r.employerCost).toBe(8980); expect(r.net).toBe(4528); expect(r.totalNet).toBe(5328); });
  it('uses no pension, health or union deductions at a secondary job', () => { const r = result({ mainJob: false, pillar3: 100, healthInsurance: 100, unionDues: 80, eurRate: 5 }); expect(r.otherDeduction).toBe(0); });
  it('deducts legally paid union dues, not a fabricated percentage cap', () => { expect(result({ unionDues: 100 }).unionDeduction).toBe(100); expect(result({ unionDues: 100 }).incomeTax).toBe(510); });
  it('rejects invalid meal counts, values and cap usage', () => { expect(salaryEstimate({ ...salary, mealTickets: 1.5 })).toHaveProperty('error'); expect(salaryEstimate({ ...salary, mealTickets: 1, mealTicketValue: 0 })).toHaveProperty('error'); expect(salaryEstimate({ ...salary, healthUsedEur: -1 })).toHaveProperty('error'); });
});
