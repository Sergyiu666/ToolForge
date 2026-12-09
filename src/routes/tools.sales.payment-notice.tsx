import { createFileRoute, Link } from '@tanstack/react-router';
import { useState } from 'react';
import { Field, Stat, ToolPage, fmt, meta } from '@/components/ToolPage';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/components/LanguageProvider';
import { Phase9Export } from '@/components/Phase9Export';
import { noticeLedger, noticeText, salesNumber as num } from '@/lib/sales-phase9';
export const Route = createFileRoute('/tools/sales/payment-notice')({ head: () => meta('Put-in-Default Notice — Toolforge', 'Prepare an editable payment demand with overdue invoices and user-entered contractual penalties, for legal review before delivery.'), component: Page });
function Page() {
  const { t, language } = useI18n();
  const [values, setValues] = useState({ creditor: '', debtor: '', contract: '', account: '', currency: 'RON', asOf: '', deadline: '' });
  const [invoices, setInvoices] = useState([{ reference: '', due: '', amount: '', dailyRate: '0' }]);
  const [draft, setDraft] = useState('');
  const fields: [keyof typeof values, string, string][] = [['creditor', 'Creditor name, CUI and address', 'text'], ['debtor', 'Debtor name, CUI and address', 'text'], ['contract', 'Contract reference and penalty clause', 'text'], ['account', 'Payment account / IBAN', 'text'], ['currency', 'Currency (3-letter code)', 'text'], ['asOf', 'Calculation / notice date', 'date'], ['deadline', 'Requested payment deadline', 'date']];
  const input = { ...values, invoices: invoices.map(i => ({ ...i, amount: num(i.amount), dailyRate: num(i.dailyRate) })) };
  const r = noticeLedger(input);
  function clear() { setDraft(''); }
  return <ToolPage category="sales" categoryName="Sales" title="Put-in-Default Notice" intro="Prepare a payment demand from outstanding balances, then review it before sending.">
    <p className="mb-5 rounded-xl border p-4 text-sm text-muted-foreground">{t('Drafting aid, not legal advice. Enter only remaining unpaid principal and the agreed daily penalty rate; 0 means no penalties. No statutory rate or automatic 15-day deadline is assumed.')}</p>
    <div className="grid gap-4 sm:grid-cols-2">{fields.map(([key, label, type]) => <Field key={key} label={label} type={type} value={values[key]} onChange={v => { setValues(s => ({ ...s, [key]: key === 'currency' ? v.toUpperCase() : v })); clear(); }} />)}</div>
    <h2 className="mt-7 font-display text-xl font-semibold">{t('Overdue invoices')}</h2>
    <div className="mt-4 space-y-4">{invoices.map((invoice, index) => <fieldset key={index} className="rounded-xl border p-4"><legend className="px-2 text-sm">{t('Invoice {0}', index + 1)}</legend><div className="grid gap-4 sm:grid-cols-2">{([['reference', 'Invoice reference', 'text'], ['due', 'Invoice due date', 'date'], ['amount', 'Remaining principal', 'text'], ['dailyRate', 'Contractual daily penalty (%)', 'text']] as const).map(([key, label, type]) => <Field key={key} label={label} type={type} value={invoice[key]} onChange={v => { setInvoices(s => s.map((item, i) => i === index ? { ...item, [key]: v } : item)); clear(); }} />)}</div>{invoices.length > 1 && <Button variant="ghost" className="mt-3" onClick={() => { setInvoices(s => s.filter((_, i) => i !== index)); clear(); }}>{t('Remove invoice')}</Button>}</fieldset>)}</div>
    <Button variant="outline" className="mt-4" disabled={invoices.length >= 100} onClick={() => { setInvoices(s => [...s, { reference: '', due: '', amount: '', dailyRate: '0' }]); clear(); }}>{t('Add invoice')}</Button>
    {!r && <p role="status" className="mt-4 text-sm text-muted-foreground">{t('Complete all details. Each invoice must be overdue with a positive unpaid balance. The requested deadline must follow the notice date; rates must be 0–100%.')}</p>}
    {r && <section aria-label={t('Notice totals')} aria-live="polite" className="mt-6 grid gap-3 sm:grid-cols-3"><Stat label="Outstanding principal" value={`${fmt(r.principal)} ${values.currency}`} /><Stat label="Contractual penalties" value={`${fmt(r.penalty)} ${values.currency}`} /><Stat label="Total requested" value={`${fmt(r.total)} ${values.currency}`} /></section>}
    <div className="mt-5 flex flex-wrap gap-3"><Button disabled={!r} onClick={() => setDraft(noticeText(input, language) ?? '')}>{t('Generate draft in current language')}</Button><Link to="/tools/sales/payment-due-date" className="self-center text-sm text-primary underline">{t('Use detailed partial-payment ledger')}</Link></div>
    {draft && <section className="mt-6 space-y-3"><label className="block text-sm">{t('Editable notice draft')}<textarea rows={22} value={draft} onChange={e => setDraft(e.target.value)} className="mt-2 w-full rounded-xl border bg-input/30 p-4 font-mono text-sm leading-relaxed" /></label><Phase9Export filename={`payment-notice-${values.asOf}.txt`} text={draft} /></section>}
    <details open className="mt-7 border-t pt-4 text-sm text-muted-foreground"><summary className="cursor-pointer">{t('Legal and calculation checklist')}</summary><p className="mt-3">{t('Penalties use simple interest: remaining principal × daily rate × calendar days after due date, rounded per invoice to cents. For historical partial payments or caps, use the detailed ledger; this draft assumes each entered balance was unchanged throughout the overdue period.')}</p><p className="mt-3">{t('Review Civil Code Article 1522, contract requirements and any special procedure with your adviser. Allow a reasonable execution period measured against actual delivery; use a method that proves communication. This tool neither sends the notice nor proves service.')}</p><a className="mt-3 inline-block text-primary underline" href="https://legislatie.just.ro/Public/DetaliiDocument/109884" target="_blank" rel="noreferrer">{t('Civil Code · official legislative portal')}</a></details>
  </ToolPage>;
}
