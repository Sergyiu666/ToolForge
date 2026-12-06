import { useI18n } from "@/components/LanguageProvider";
import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteShell } from "@/components/SiteShell";
import { categories } from "@/lib/tools";
import { useState } from "react";
import { ArrowDownLeft, ArrowUpRight, Building2, Calculator, FileCheck2, Layers3, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Toolforge — Free Finance, HR & Sales Tools" },
      { name: "description", content: "A growing collection of free online tools for finance, HR, sales and everyday work." },
      { property: "og:title", content: "Toolforge — Free Finance, HR & Sales Tools" },
      { property: "og:description", content: "A growing collection of free online tools for finance, HR, sales and everyday work." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const { t } = useI18n();
  const [filter, setFilter] = useState("all");
  const liveCount = new Set(categories.flatMap((category) => category.tools.filter((tool) => tool.live && tool.href).map((tool) => tool.href))).size;
  const visibleCategories = categories.filter((category) => filter === "all" || category.slug === filter);
  const spotlights = visibleCategories.flatMap((category) => {
    const destination = category.slug === "hr" ? "/tools/hr/salary-calculator" : category.slug === "finance" ? "/tools/finance/company-lookup" : "/tools/sales/company-insights";
    const tool = category.tools.find((item) => item.href === destination);
    return tool?.href ? [{ category, tool, href: tool.href }] : [];
  }).sort((a, b) => Number(b.category.slug === "hr") - Number(a.category.slug === "hr"));
  return (
    <SiteShell>
      <div className="mx-auto max-w-6xl px-5 pb-20 sm:px-6">
        <section className="flex flex-wrap items-end justify-between gap-6 pb-9 pt-10 sm:pt-14">
          <div>
            <p className="mb-3 flex items-center gap-2 text-xs font-medium uppercase text-muted-foreground"><Layers3 className="size-4 text-primary" aria-hidden="true" />{t("Finance & Accounting · HR · Sales")}</p>
            <h1 className="font-display text-5xl font-bold sm:text-6xl">Tool<span className="text-gradient">forge</span><span className="text-primary">.</span></h1>
          </div>
          <div className="flex items-center gap-4 border-l border-border pl-4">
            <span className="font-display text-4xl font-medium tabular-nums">{liveCount.toString().padStart(2, "0")}</span>
            <p className="text-sm text-muted-foreground">{t("Available tools")}<br /><span className="text-foreground">{t("All categories")}</span></p>
          </div>
        </section>

        <div role="group" aria-label={t("Tool categories")} className="mb-6 flex flex-wrap gap-2 border-t border-border pt-5">
          {[{ slug: "all", name: "All categories" }, ...categories].map((category) => (
            <Button key={category.slug} variant={filter === category.slug ? "secondary" : "ghost"} aria-pressed={filter === category.slug} onClick={() => setFilter(category.slug)} className="h-auto min-h-9 whitespace-normal py-2">
              {t(category.name)}
            </Button>
          ))}
        </div>

        <section aria-label={t("Featured tools")} className="grid gap-4 lg:grid-cols-3">
          {spotlights.map(({ category, tool, href }) => {
            const salary = category.slug === "hr";
            const Icon = salary ? Wallet : category.slug === "finance" ? Building2 : FileCheck2;
            return (
              <Link key={href} to={href} className={`group relative flex min-w-0 flex-col overflow-hidden rounded-lg border border-border bg-card p-6 transition-colors hover:border-primary/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${salary && filter === "all" ? "lg:col-span-2 lg:row-span-2 lg:p-8" : "min-h-56"}`}>
                <div className="mb-6 flex items-center justify-between gap-3">
                  <span className={`flex items-center gap-2 text-xs font-medium uppercase ${salary ? "text-chart-3" : category.slug === "sales" ? "text-primary-glow" : "text-primary"}`}><Icon className="size-4" aria-hidden="true" />{t(category.name)}</span>
                  <ArrowUpRight className="size-5 shrink-0 text-muted-foreground transition-transform motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5" aria-hidden="true" />
                </div>
                <h2 className={`max-w-lg font-display font-semibold ${salary ? "text-3xl sm:text-4xl" : "text-xl"}`}>{t(tool.name)}</h2>
                <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">{t(tool.description)}</p>
                {salary && (
                  <div aria-hidden="true" className="my-8 flex h-36 items-end gap-3 border-b border-border pb-4 sm:h-44 sm:gap-5">
                    <div className="h-1/3 flex-1 rounded-t bg-chart-3/15" />
                    <div className="h-1/2 flex-1 rounded-t bg-chart-3/25" />
                    <div className="h-2/3 flex-1 rounded-t bg-chart-3/40" />
                    <div className="h-3/4 flex-1 rounded-t bg-chart-3/60" />
                    <div className="h-full flex-1 rounded-t bg-chart-3/90" />
                    <ArrowDownLeft className="mb-2 size-8 shrink-0 text-chart-3" />
                  </div>
                )}
                <span className="mt-auto flex items-center gap-2 pt-5 text-sm font-medium">{t("Open tool")}<ArrowUpRight className="size-4" aria-hidden="true" /></span>
              </Link>
            );
          })}
        </section>

        <section aria-label={t("Tool categories")} className="mt-12">
          <div className="mb-6 flex items-center gap-3"><Calculator className="size-4 text-muted-foreground" aria-hidden="true" /><h2 className="font-display text-xl font-semibold">{t("All tools")}</h2><div className="h-px flex-1 bg-border" /></div>
          <div className="grid gap-9 md:grid-cols-3">
            {visibleCategories.map((category) => (
              <div key={category.slug} className="min-w-0">
                <Link to="/tools/$category" params={{ category: category.slug }} className="mb-3 flex items-center justify-between gap-3 font-display text-lg font-semibold hover:text-primary"><span>{t(category.name)}</span><ArrowUpRight className="size-4 shrink-0" aria-hidden="true" /></Link>
                <div className="divide-y divide-border">
                  {category.tools.filter((tool, index, tools) => tool.live && tool.href && tools.findIndex((item) => item.href === tool.href) === index).map((tool) => tool.href ? (
                    <Link key={tool.href} to={tool.href} className="group flex min-h-14 items-center justify-between gap-3 py-3 text-sm text-muted-foreground transition-colors hover:text-foreground"><span>{t(tool.name)}</span><ArrowUpRight className="size-4 shrink-0 text-muted-foreground group-hover:text-primary" aria-hidden="true" /></Link>
                  ) : null)}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </SiteShell>
  );
}
