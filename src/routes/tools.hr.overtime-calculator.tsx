import { createFileRoute } from '@tanstack/react-router';
import { useState } from 'react';
import { Clock3 } from 'lucide-react';
import { Field, Stat, ToolPage, meta, num } from '@/components/ToolPage';
import { useI18n } from '@/components/LanguageProvider';
import { Breakdown, Choice, Toggle, ron } from '@/components/payroll/Controls';
import { LABOUR_SOURCE, PAYROLL_VERIFIED, workPayRules } from '@/config/rates';
import { workPayEstimate } from '@/lib/payroll';
export const Route = createFileRoute('/tools/hr/overtime-calculator')({
  head: () => meta('Overtime & Night Work Pay — Toolforge', 'Calculate Romanian overtime and night-work gross supplements, contractual premiums and paid time-off alternatives.'), component: Page,
});
const amount = (value: string) => value.trim() ? num(value) : 0;
function Page() {
  const { t } = useI18n();
  const [base, setBase] = useState(''); const [hours, setHours] = useState('');
  const [overtime, setOvertime] = useState('0'); const [otRate, setOtRate] = useState(String(workPayRules.overtimeMinimumPremium));
  const [otMode, setOtMode] = useState<'cash' | 'time-off'>('cash');
  const [night, setNight] = useState('0'); const [nightRate, setNightRate] = useState(String(workPayRules.nightMinimumPremium));
  const [nightMode, setNightMode] = useState<'premium' | 'reduced'>('premium'); const [eligible, setEligible] = useState(false); const [days, setDays] = useState('0');
  const result = base && hours ? workPayEstimate({ baseSalary: num(base), normalHours: num(hours), overtimeHours: amount(overtime), overtimePremium: num(otRate), overtimeMode: otMode,
    nightHours: amount(night), nightPremium: num(nightRate), nightMode, nightEligible: eligible, qualifyingNightDays: nightMode === 'reduced' ? amount(days) : 0 }) : null;
  const r = result && !('error' in result) ? result : null;
  return <ToolPage category="hr" categoryName="HR" title="Overtime & Night Work Pay" intro="Gross supplements · Contractual premiums · Paid time-off alternatives">
    <div className="mb-6 flex items-center gap-2 border-b pb-4 text-sm text-muted-foreground"><Clock3 className="size-5 text-primary" />{t('Labour Code: Articles 122–126')}</div>
    <div className="grid gap-4 sm:grid-cols-2"><Field label="Contractual base salary (RON)" value={base} onChange={setBase} /><Field label="Normal working hours this month" value={hours} onChange={setHours} /></div>
    <section className="mt-6 border-t pt-5"><h2 className="font-display mb-4 text-xl font-semibold">{t('Overtime')}</h2>
      <div className="grid gap-4 sm:grid-cols-2"><Field label="Overtime hours" value={overtime} onChange={setOvertime} /><Choice label="Overtime compensation" value={otMode} onChange={value => setOtMode(value === 'time-off' ? 'time-off' : 'cash')} options={[{ value: 'cash', label: 'Cash payment' }, { value: 'time-off', label: 'Paid time off' }]} />
      {otMode === 'cash' && <Field label="Contractual overtime premium (%)" value={otRate} onChange={setOtRate} />}</div>
      <p className="mt-3 text-xs leading-relaxed text-muted-foreground">{t('Paid time off is the legal first option within 90 calendar days. Cash payment includes the hourly base plus a negotiated premium of at least 75%; 200% is not an automatic statutory overtime rate.')}</p>
    </section>
    <section className="mt-6 border-t pt-5"><h2 className="font-display mb-4 text-xl font-semibold">{t('Night work (22:00–06:00)')}</h2>
      <div className="grid gap-4 sm:grid-cols-2"><Field label="Night hours" value={night} onChange={setNight} /><Choice label="Night-work compensation" value={nightMode} onChange={value => setNightMode(value === 'reduced' ? 'reduced' : 'premium')} options={[{ value: 'premium', label: 'Night premium' }, { value: 'reduced', label: 'Shorter paid shifts' }]} />
      {nightMode === 'premium' ? <Field label="Contractual night premium (%)" value={nightRate} onChange={setNightRate} /> : <Field label="Qualifying night shifts (at least 3 night hours)" value={days} onChange={setDays} />}</div>
      <div className="mt-4"><Toggle label="Night compensation eligibility confirmed: at least 3 night hours on each qualifying shift" checked={eligible} onChange={setEligible} /></div>
      <p className="mt-3 text-xs leading-relaxed text-muted-foreground">{t('Article 126: one hour shorter paid shifts, or at least a 25% night supplement when eligibility is met. Night hours may overlap overtime; regular base pay is not counted twice.')}</p>
    </section>
    {result && 'error' in result && <p role="alert" className="mt-5 text-sm text-destructive">{t(result.error)}</p>}
    <section aria-label={t('Work pay results')} aria-live="polite" className="mt-7">
      <div className="grid gap-3 sm:grid-cols-3"><Stat label="Hourly base rate" value={r ? ron(r.hourlyRate) : '—'} /><Stat label="Additional gross pay" value={r ? ron(r.extraGross) : '—'} /><Stat label="Total gross pay" value={r ? ron(r.totalGross) : '—'} /></div>
      {r && <><Breakdown rows={[[ 'Overtime base pay', r.overtimeBase ], [ 'Overtime premium pay', r.overtimeSupplement ], [ 'Night supplement', r.nightSupplement ]]} /><div className="mt-4 grid gap-3 sm:grid-cols-2"><Stat label="Paid time-off hours owed" value={String(r.timeOffHours)} /><Stat label="Paid night-shift reduction (hours)" value={String(r.reducedNightHours)} /></div></>}
    </section>
    <p className="mt-6 border-t pt-4 text-xs leading-relaxed text-muted-foreground">{t('Gross estimate, not net salary. Excludes holiday/weekend premiums and checks of weekly rest or maximum working time. Normal monthly hours come from the employment schedule.')}<br /><a href={LABOUR_SOURCE} target="_blank" rel="noreferrer" className="text-primary">{t('Labour Code: Articles 122–126')}</a> · {t('Verified')}: {PAYROLL_VERIFIED}</p>
  </ToolPage>;
}
