import { useEffect, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Languages, Search } from "lucide-react";
import { categories } from "@/lib/tools";
import { useI18n } from "@/components/LanguageProvider";
import { Button } from "@/components/ui/button";
import { CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandSeparator } from "@/components/ui/command";

export function CommandPalette() {
  const { t, language, setLanguage } = useI18n();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      const typing = !!el && (el.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName));
      if ((e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing)) { e.preventDefault(); setOpen((o) => !o); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  return <>
    <Button variant="outline" size="sm" onClick={() => setOpen(true)} aria-label={t("Search tools")} className="gap-2 text-muted-foreground">
      <Search /><span className="hidden sm:inline">{t("Search tools…")}</span><kbd className="hidden rounded border border-border px-1.5 text-[10px] sm:inline">Ctrl K</kbd>
    </Button>
    <CommandDialog open={open} onOpenChange={setOpen}>
      <CommandInput placeholder={t("Search tools…")} />
      <CommandList>
        <CommandEmpty>{t("No tools found.")}</CommandEmpty>
        {categories.map((c) => {
          const live = c.tools.filter((tool) => tool.href);
          const seen = new Set<string>();
          return live.length ? <CommandGroup key={c.slug} heading={t(c.name)}>
            {live.filter((tool) => !seen.has(tool.href ?? "") && seen.add(tool.href ?? "")).map((tool) => (
              <CommandItem key={tool.name} value={`${t(tool.name)} ${tool.name} ${t(tool.description)}`} onSelect={() => { setOpen(false); if (tool.href) void navigate({ to: tool.href }); }}>
                <div className="min-w-0"><div className="truncate">{t(tool.name)}</div><div className="truncate text-xs text-muted-foreground">{t(tool.description)}</div></div>
              </CommandItem>
            ))}
          </CommandGroup> : null;
        })}
        <CommandSeparator />
        <CommandGroup heading={t("Language")}>
          <CommandItem value="language limba english romana" onSelect={() => { setLanguage(language === "ro" ? "en" : "ro"); setOpen(false); }}>
            <Languages />{language === "ro" ? t("Switch to English") : t("Switch to Romanian")}
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  </>;
}
