import { useId } from 'react';
import { useI18n } from '@/components/LanguageProvider';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { fmt } from '@/components/ToolPage';
export function Choice({ label, value, onChange, options }: { label: string; value: string; onChange: (value: string) => void; options: readonly { value: string; label: string }[] }) {
  const id = useId(); const { t } = useI18n();
  return <div><label htmlFor={id} className="text-sm text-muted-foreground">{t(label)}</label><Select value={value} onValueChange={onChange}><SelectTrigger id={id} className="mt-2 h-12"><SelectValue /></SelectTrigger><SelectContent>{options.map(option => <SelectItem key={option.value} value={option.value}>{t(option.label)}</SelectItem>)}</SelectContent></Select></div>;
}
export function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (checked: boolean) => void }) {
  const id = useId(); const { t } = useI18n();
  return <div className="flex items-start gap-3"><Switch id={id} className="mt-0.5 shrink-0" checked={checked} onCheckedChange={onChange} /><label htmlFor={id} className="text-sm leading-relaxed">{t(label)}</label></div>;
}
export function Breakdown({ rows }: { rows: readonly [string, number][] }) {
  const { t, language } = useI18n();
  return <dl className="mt-6 divide-y border-y">{rows.map(([label, value]) => <div key={label} className="flex flex-wrap justify-between gap-2 py-3 text-sm"><dt className="text-muted-foreground">{t(label)}</dt><dd className="font-mono tabular-nums">{value.toLocaleString(language === 'ro' ? 'ro-RO' : 'en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} RON</dd></div>)}</dl>;
}
export const ron = (value: number) => `${fmt(value)} RON`;
