import { useEffect, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Languages, Search } from "lucide-react";
import { searchableGroups, searchScore } from "@/lib/tool-search";
import { useI18n } from "@/components/LanguageProvider";
import { Button } from "@/components/ui/button";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandSeparator } from "@/components/ui/command";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";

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
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-w-[min(36rem,calc(100vw-2rem))] overflow-hidden rounded-xl border-primary/30 bg-popover/95 p-0 shadow-2xl backdrop-blur-xl">
      <DialogTitle className="sr-only">{t("Search tools")}</DialogTitle>
      <DialogDescription className="sr-only">{t("Search by name. Use arrow keys and Enter to open a tool.")}</DialogDescription>
      <Command filter={searchScore}>
      <CommandInput placeholder={t("Search tools…")} aria-label={t("Search tools")} />
      <CommandList className="max-h-[min(60vh,28rem)]">
        <CommandEmpty>{t("No tools found.")}</CommandEmpty>
        {searchableGroups.map((c) => {
          return c.tools.length ? <CommandGroup key={c.slug} heading={t(c.name)}>
            {c.tools.map((tool) => (
              <CommandItem key={tool.name} value={`${t(tool.name)} ${tool.name} ${t(tool.description)} ${c.name} ${t(c.name)}`} onSelect={() => { setOpen(false); if (tool.href) void navigate({ to: tool.href }); }}>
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
      <div className="border-t border-border px-4 py-2 text-xs text-muted-foreground">{t("↑ ↓ Navigate · Enter Open · Esc Close")}</div>
      </Command>
      </DialogContent>
    </Dialog>
  </>;
}
