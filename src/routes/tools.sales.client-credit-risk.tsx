import { createFileRoute, Link } from '@tanstack/react-router';
import { useServerFn } from '@tanstack/react-start';
import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { Field, Stat, ToolPage, fmt, meta } from '@/components/ToolPage';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/components/LanguageProvider';
import { validCui } from '@/lib/company';
import { companyProfileFn, courtCasesFn } from '@/lib/insights.functions';
import { netResult } from '@/lib/insights';
import { creditRisk, salesNumber as num } from '@/lib/sales-phase9';
export const Route = createFileRoute('/tools/sales/client-credit-risk')({ head: () => meta('Client Credit Risk — Toolforge', 'Review official Romanian company financials and court evidence alongside your own payment history using a transparent internal risk policy.'), component: Page });
function Page() {
  const { t } = useI18n();
  const profileFn = useServerFn(companyProfileFn), casesFn = useServerFn(courtCasesFn);
  const [cui, setCui] = useState(''), [queried, setQueried] = useState('');
  const [overdue, setOverdue] = useState(''), [low, setLow] = useState('25'), [high, setHigh] = useState('50');
  const mutation = useMutation({ mutationFn: async (id: string) => {
    const profile = await profileFn({ data: { cui: id } });
    if (!profile.company || profile.company.status !== 'found') throw new Error('Company not found or ANAF unavailable.');
    const courts = await casesFn({ data: { name: profile.company.name } });
    return { profile, courts };
  }});
  const id = cui.replace(/^RO/i, '').replace(/\s/g, '');
  const data = id === queried ? mutation.data : undefined;
  const c = data?.profile.company;
  const latest = data?.profile.years[0] ?? null;
  const checkedYear = Number(c?.checkedAt.slice(0, 4));
  const r = c ? creditRisk({ fiscal: c.fiscal, financial: latest, checkedYear, overduePct: num(overdue), low: num(low), high: num(high) }) : null;
  return <ToolPage category="sales" categoryName="Sales" title="Client Credit Risk" intro="Official company evidence plus the payment history only your business knows.">
    <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] items-end"><Field label="Romanian company CUI" value={cui} onChange={setCui} /><Button className="h-12" disabled={mutation.isPending || !validCui(id)} onClick={() => { setQueried(id); mutation.mutate(id); }}>{t(mutation.isPending ? 'Checking official sources…' : 'Check official sources')}</Button></div>
    {mutation.isPending && <p role="status" className="mt-4 text-sm">{t('Checking ANAF and the courts portal. Public sources may be slow or unavailable.')}</p>}
    {mutation.isError && <p role="alert" className="mt-4 text-destructive">{t('Official lookup failed. Retry; unavailable evidence is not a clean result.')}</p>}
    {c && <section className="mt-6 space-y-4"><h2 className="font-display text-2xl font-semibold">{c.name}</h2><p className="text-sm text-muted-foreground">CUI {c.cui} · {t('Checked')}: {c.checkedAt}</p><div className="grid gap-3 sm:grid-cols-3"><Stat label="Fiscal status" value={c.fiscal || t('Unknown')} /><Stat label="Statement year" value={latest ? String(latest.year) : '—'} /><Stat label="Equity" value={latest?.equity == null ? '—' : fmt(latest.equity)} /><Stat label="Net result" value={latest && netResult(latest) !== null ? fmt(netResult(latest)!) : '—'} /><Stat label="Published debts" value={latest?.debts == null ? '—' : fmt(latest.debts)} /><Stat label="Published cash" value={latest?.cash == null ? '—' : fmt(latest.cash)} /></div>
      {data && data.profile.failed.length > 0 && <p className="text-sm text-destructive">{t('Incomplete financial lookup for years')}: {data.profile.failed.join(', ')}</p>}
      <div className="rounded-xl border p-4 text-sm"><h3 className="font-semibold">{t('Court evidence · manual review')}</h3>{data?.courts.error ? <p role="status" className="mt-2 text-destructive">{t('Court lookup unavailable. Do not assume there are no cases.')}</p> : <p className="mt-2">{t('Potential company-name matches')}: {data?.courts.total ?? '—'}</p>}<p className="mt-2 text-muted-foreground">{t('A court case is not proof of default. Check the party role, identity and outcome; court matches do not automatically change the score.')}</p>
      {data?.courts.cases.slice(0, 10).map(k => <div key={k.number + k.court} className="mt-3 border-t pt-2 break-words"><strong>{k.number}</strong> · {k.date} · {k.court}<p>{k.subject} · {k.role} · {k.party}</p></div>)}<Link className="mt-3 inline-block text-primary underline" to="/tools/sales/company-insights">{t('Open full company due diligence')}</Link></div>
    </section>}
    <div className="mt-7 grid gap-4 sm:grid-cols-3"><Field label="Overdue share of your receivables (%)" value={overdue} onChange={setOverdue} /><Field label="Review threshold (score)" value={low} onChange={setLow} /><Field label="High-risk threshold (score)" value={high} onChange={setHigh} /></div>
    <p className="mt-3 text-sm text-muted-foreground">{t('Enter overdue / total customer receivables × 100. Enter 0 only if you have confirmed no overdue balance. No payment history means no score.')}</p>
    <section aria-label={t('Risk assessment')} aria-live="polite" className="mt-6 rounded-xl bg-secondary p-5">{!r ? <p>{t('Look up a company and enter valid payment history and ordered thresholds between 0 and 100.')}</p> : r.incomplete ? <p>{t('Insufficient evidence. Fiscal status, equity and net result must be known; financial statements cannot be older than two calendar years.')}</p> : <><div className="font-display text-3xl font-semibold">{fmt(r.score)} / 100 · {t(r.band)}</div><p className="mt-2 text-sm">{t('Higher scores mean more warning signals, not a probability of default.')}</p><div className="mt-4 grid gap-3 sm:grid-cols-2">{Object.entries(r.factors).map(([key, value]) => <Stat key={key} label={{ fiscal: 'Inactive fiscal status', equity: 'Non-positive equity', loss: 'Net loss', payment: 'Overdue payment history' }[key] ?? key} value={`${fmt(value)} / 25`} />)}</div></>}</section>
    <details open className="mt-6 border-t pt-4 text-sm text-muted-foreground"><summary className="cursor-pointer">{t('Illustrative internal policy · not a credit rating')}</summary><p className="mt-3">{t('Four equal 25-point factors: inactive ANAF status, non-positive equity, net loss, and overdue receivables share × 25. Default review/high thresholds are 25/50; adjust them to your policy. Missing evidence blocks a score. No automatic credit limit or approval is issued. Review court evidence separately before granting credit.')}</p></details>
    <p className="mt-4 text-xs text-muted-foreground">{t('Sources: ANAF fiscal registry and published financial statements; portal.just.ro court matches. Historical statements are not current liquidity. Read-only checks; nothing is saved.')}</p>
  </ToolPage>;
}
