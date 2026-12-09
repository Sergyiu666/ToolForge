import { Button } from '@/components/ui/button';
import { useI18n } from '@/components/LanguageProvider';
export function Phase9Export({ filename, text, csv = false }: { filename: string; text: string; csv?: boolean }) {
  const { t } = useI18n();
  return <Button variant="outline" onClick={() => {
    const url = URL.createObjectURL(new Blob([csv ? '\uFEFF' + text : text], { type: csv ? 'text/csv;charset=utf-8' : 'text/plain;charset=utf-8' }));
    const a = document.createElement('a'); a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove(); window.setTimeout(() => URL.revokeObjectURL(url), 30000);
  }}>{t(csv ? 'Export CSV' : 'Download draft (.txt)')}</Button>;
}
