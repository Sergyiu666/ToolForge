import { createFileRoute } from '@tanstack/react-router';
import { useState } from 'react';
import { Field, Stat, ToolPage, fmt, meta } from '@/components/ToolPage';
import { useI18n } from '@/components/LanguageProvider';
import { Phase9Export } from '@/components/Phase9Export';
import { cashCycle, salesNumber as num } from '@/lib/sales-phase9';
export const Route = createFileRoute('/tools/sales/cash-cycle')({ head: () => meta('DSO & Cash Conversion Cycle — Toolforge', 'Estimate collection, inventory and payment days and model working capital released by faster collections.'), component: Page });
function Page() {
  const { t } = useI18n();
  const [values, setValues] = useState({ days: '365', sales: '', cost: '', purchases: '', receivables: '', inventory: '', payables: '', targetDso: '' });
  const fields: [keyof typeof values, string][] = [['days', 'Period length (days)'], ['sales', 'Net credit sales'], ['cost', 'Cost of goods sold'], ['purchases', 'Net credit purchases'], ['receivables', 'Average trade receivables'], ['inventory', 'Average inventory'], ['payables', 'Average trade payables'], ['targetDso', 'Target collection days']];
  const r = cashCycle({ days: num(values.days), sales: num(values.sales), cost: num(values.cost), purchases: num(values.purchases), receivables: num(values.receivables), inventory: num(values.inventory), payables: num(values.payables), targetDso: num(values.targetDso) });
  const rows: [string, number][] = r ? [['DSO · Collection days', r.dso], ['DIO · Inventory days', r.dio], ['DPO · Payment days', r.dpo], ['Cash conversion cycle', r.ccc], ['Target cash cycle', r.targetCcc], ['Working capital released', r.released]] : [];
  return <ToolPage category="sales" categoryName="Sales" title="DSO & Cash Conversion Cycle" intro="Understand the cash tied up between paying suppliers and collecting from customers.">
    <p className="mb-5 text-sm text-muted-foreground">{t('Use the same period and currency throughout. Enter average opening/closing balances; keep sales, purchases and balances on a consistent VAT basis.')}</p>
    <div className="grid gap-4 sm:grid-cols-2">{fields.map(([key, label]) => <Field key={key} label={label} value={values[key]} onChange={v => setValues(s => ({ ...s, [key]: v }))} />)}</div>
    {!r && <p role="status" className="mt-5 text-sm text-muted-foreground">{t('Complete all fields. Days must be 1–366; sales, cost and purchases must be positive; balances and target days cannot be negative.')}</p>}
    <section aria-label={t('Cash cycle results')} aria-live="polite" className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{rows.map(([label, value]) => <Stat key={label} label={label} value={fmt(Number(value))} />)}</section>
    {r && <div className="mt-5 space-y-4"><p className="rounded-xl border p-4 text-sm">{t(r.released >= 0 ? 'Positive released capital means less cash tied up in receivables. This is a balance-sheet scenario, not additional profit.' : 'A negative release means the target would tie up more cash, not free it.')}</p><Phase9Export filename="cash-cycle.csv" csv text={[[t('Item'), t('Value')], ...rows.map(([label, value]) => [t(label), value.toFixed(2)])].map(row => row.map(cell => '"' + cell.replaceAll('"', '""') + '"').join(';')).join('\r\n')} /></div>}
    <details className="mt-6 border-t pt-4 text-sm text-muted-foreground"><summary className="cursor-pointer">{t('Calculation method')}</summary><p className="mt-3">{t('DSO = average receivables / credit sales × days. DIO = average inventory / cost of goods sold × days. DPO = average payables / credit purchases × days. Cash cycle = DSO + DIO − DPO. Released capital = (DSO − target DSO) × sales / days.')}</p></details>
  </ToolPage>;
}
