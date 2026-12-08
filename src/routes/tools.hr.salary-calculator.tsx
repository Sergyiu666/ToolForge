import { createFileRoute } from '@tanstack/react-router';
import { useState } from 'react';
import { Download, Wallet } from 'lucide-react';
import { Field, Stat, ToolPage, meta, num } from '@/components/ToolPage';
import { useI18n } from '@/components/LanguageProvider';
import { Button } from '@/components/ui/button';
import { Breakdown, Toggle, ron } from '@/components/payroll/Controls';
import { EXEMPTION_SOURCE, MINIMUM_WAGE_SOURCE, PAYROLL_SOURCE, PAYROLL_VERIFIED, getPayrollPeriod, payrollRules } from '@/config/rates';
import { salaryEstimate } from '@/lib/payroll';

export const Route = createFileRoute('/tools/hr/salary-calculator')({
  head: () => meta('Gross to Net Salary — Toolforge', 'Estimate Romanian 2026 take-home salary, personal deductions, employee contributions and total employer cost.'),
  component: Page,
});
const optionalAmount = (value: string) => value.trim() ? num(value) : 0;
function Page() {
  const { t } = useI18n();
  const [month, setMonth] = useState('2026-12');
  const [base, setBase] = useState(''); const [bonus, setBonus] = useState('0');
  const [main, setMain] = useState(true); const [confirmed, setConfirmed] = useState(false);
  const [dependents, setDependents] = useState('0'); const [youth, setYouth] = useState(false);
  const [children, setChildren] = useState('0'); const [other, setOther] = useState('0');
  const [meals, setMeals] = useState('0'); const [mealValue, setMealValue] = useState('0');
  const [pillar3, setPillar3] = useState('0'); const [health, setHealth] = useState('0'); const [union, setUnion] = useState('0'); const [eur, setEur] = useState('');
  const [pensionUsed, setPensionUsed] = useState('0'); const [healthUsed, setHealthUsed] = useState('0');
  const period = getPayrollPeriod(`${month}-01`);
  const result = base ? salaryEstimate({ date: `${month}-01`, baseSalary: num(base), bonuses: optionalAmount(bonus), mainJob: main, minimumExemptionConfirmed: confirmed,
    dependents: optionalAmount(dependents), youthEligible: youth, schoolChildren: optionalAmount(children), otherDeductions: optionalAmount(other),
    mealTickets: optionalAmount(meals), mealTicketValue: optionalAmount(mealValue), pillar3: optionalAmount(pillar3), healthInsurance: optionalAmount(health), unionDues: optionalAmount(union), eurRate: optionalAmount(eur), pillar3UsedEur: optionalAmount(pensionUsed), healthUsedEur: optionalAmount(healthUsed) }) : null;
  const r = result && !('error' in result) ? result : null;
  const rows: [string, number][] = r ? [ ['Total gross salary', r.gross], ['Tax-free minimum-wage amount', r.exempt], ['Contribution base', r.contributionBase],
    ['CAS (25%)', r.cas], ['CASS (10%)', r.cass], ['Basic personal deduction', r.basicDeduction], ['Youth deduction', r.youthDeduction],
    ['School-child deduction', r.childDeduction], ['Applied personal deduction', r.personalDeduction], ['Meal tickets value', r.mealValue], ['CASS on meal tickets (10%)', r.mealCass], ['Pillar III pension deduction', r.pillar3Deduction], ['Health insurance deduction', r.healthDeduction], ['Union dues deduction', r.unionDeduction], ['Total other applied deductions', r.otherDeduction],
    ['Income tax base', r.taxBase], ['Income tax (10%)', r.incomeTax], ['Take-home salary', r.net], ['Total net incl. meal tickets', r.totalNet], ['Employer CAM (2.25%)', r.cam], ['Total employer cost', r.employerCost] ] : [];
  function exportCsv() {
    if (!r) return;
    const csv = '\uFEFF' + [['Item', 'RON'], ...rows.map(([label, value]) => [t(label), String(value)])].map(row => row.map(cell => `"${cell.replaceAll('"', '""')}"`).join(';')).join('\r\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })); const a = document.createElement('a'); a.href = url; a.download = `salary-${month}.csv`; document.body.appendChild(a); a.click(); a.remove(); window.setTimeout(() => URL.revokeObjectURL(url), 30000);
  }
  return <ToolPage category="hr" categoryName="HR" title="Gross to Net Salary" intro="Standard full-time employment · Full month · RON">
    <div className="mb-6 flex items-center gap-2 border-b pb-4 text-sm text-muted-foreground"><Wallet className="size-5 text-primary" />{t('Payroll 2026')}<span className="ml-auto">CAS {payrollRules.cas}% · CASS {payrollRules.cass}%</span></div>
    <div className="grid gap-4 sm:grid-cols-2">
      <Field label="Payroll month" type="month" value={month} onChange={setMonth} />
      <Field label="Contractual base salary (RON)" value={base} onChange={setBase} placeholder={period ? String(period.minimumWage) : '—'} />
      <Field label="Taxable cash bonuses (RON)" value={bonus} onChange={setBonus} />
      <Field label="Eligible dependents" value={dependents} onChange={setDependents} />
    </div>
    {period && <p className="mt-3 text-sm text-muted-foreground">{t('Monthly minimum wage')}: {ron(period.minimumWage)} · {t('Deduction income ceiling')}: {ron(period.minimumWage + payrollRules.deductionCeilingAboveMinimum)}</p>}
    {!period && <p role="alert" className="mt-4 text-sm text-destructive">{t('Verified salary rules cover January–December 2026 only.')}</p>}
    <div className="mt-6 space-y-4 border-y py-5">
      <Toggle label="This is my primary employment" checked={main} onChange={setMain} />
      {main && <>
        <Toggle label="Minimum-wage exemption: full month at the statutory minimum, with no disqualifying salary reduction" checked={confirmed} onChange={setConfirmed} />
        <Toggle label="Eligible for the youth deduction (up to age 26)" checked={youth} onChange={setYouth} />
      </>}
    </div>
    {main && <div className="mt-5 grid gap-4 sm:grid-cols-2"><Field label="Eligible school children (up to age 18)" value={children} onChange={setChildren} /><Field label="Other legally eligible income-tax deductions (RON)" value={other} onChange={setOther} />
      <Field label="Pillar III pension contribution / month (RON)" value={pillar3} onChange={setPillar3} /><Field label="Voluntary health insurance / month (RON)" value={health} onChange={setHealth} />
      <Field label="Trade union dues / month (RON)" value={union} onChange={setUnion} /><Field label="EUR/RON rate for deduction caps" value={eur} onChange={setEur} />
      <Field label="Pension allowance used earlier this year (EUR)" value={pensionUsed} onChange={setPensionUsed} /><Field label="Health allowance used earlier this year (EUR)" value={healthUsed} onChange={setHealthUsed} /></div>}
    <div className="mt-5 grid gap-4 sm:grid-cols-2"><Field label="Meal tickets this month" value={meals} onChange={setMeals} /><Field label="Meal ticket value (RON)" value={mealValue} onChange={setMealValue} /></div>
    <p className="mt-3 text-xs leading-relaxed text-muted-foreground">{t('School-child deduction is claimed by one parent at one employer. Pension and health insurance are capped at 400 EUR a year each; other deductions must already meet their legal caps. Meal tickets carry CASS and income tax, not CAS or CAM.')}</p>
    <p className="mt-3 text-xs leading-relaxed text-muted-foreground">{t('Use the month-end BNR EUR rate and prior deductions from all employers. Enter only legally granted meal tickets within the applicable face-value limit and worked days. Voucher taxes are withheld from cash; the full voucher value remains on the card. Pension, health and union payments are assumed paid separately, not withheld from the displayed net salary. Do not repeat them in other deductions.')}</p>
    {result && 'error' in result && <p role="alert" className="mt-5 text-sm text-destructive">{t(result.error)}</p>}
    <section aria-label={t('Salary results')} aria-live="polite" className="mt-7">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4"><Stat label="Take-home salary" value={r ? ron(r.net) : '—'} /><Stat label="Total net incl. meal tickets" value={r ? ron(r.totalNet) : '—'} /><Stat label="Total employer cost" value={r ? ron(r.employerCost) : '—'} /><Stat label="Total taxes & contributions" value={r ? ron(r.totalTaxes) : '—'} /></div>
      {r && <><Breakdown rows={rows} /><div className="mt-4 flex justify-end"><Button variant="outline" onClick={exportCsv}><Download />{t('Export CSV')}</Button></div></>}
    </section>
    <div className="mt-6 space-y-3 border-t pt-4 text-xs leading-relaxed text-muted-foreground">
      <p>{t('Estimate only: taxes and contributions rounded to whole RON; deductions to cents. Excludes part-time contribution floors, partial months, other benefits in kind and special exemptions.')}</p>
      <p>{t('Official sources')} · <a href={PAYROLL_SOURCE} target="_blank" rel="noreferrer" className="text-primary">{t('Fiscal Code: Articles 77, 78, 138, 156 and 220³')}</a> · <a href={MINIMUM_WAGE_SOURCE} target="_blank" rel="noreferrer" className="text-primary">{t('2026 minimum wage')}</a> · <a href={EXEMPTION_SOURCE} target="_blank" rel="noreferrer" className="text-primary">{t('Minimum-wage exemption')}</a> · {t('Verified')}: {PAYROLL_VERIFIED}</p>
    </div>
  </ToolPage>;
}
