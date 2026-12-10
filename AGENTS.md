<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->
- Tool catalog lives in src/lib/tools.ts; each category renders at /tools/$category (single data source keeps nav and pages in sync).
- Planned tools carry a phase number and no live destination; the legal module stays empty until individual tools are approved, avoiding misleading links.
- DisplayProvider keeps the optional homepage card style across navigation; read browser preferences after hydration so classic remains the SSR default.
- Upcoming tool translations live in upcoming-translations.ts and extend the shared dictionary to keep roadmap listings bilingual.
- Shared category dropdowns and home cards read the tool catalog; homepage filters and counts use unique live destinations with typed router links so navigation cannot diverge from the catalog.
- Romanian tax defaults live only in src/config/rates.ts; date selection excludes unknown effective dates, while the manual VAT calculator may explicitly retain the unverified legacy default to preserve existing behavior.
- Company lookup uses public read-only server functions for official registries, processes bounded batches, and keeps imported lists and results in page state to avoid storing user files unnecessarily.
- Postal enrichment must match county, locality, street and number ranges against official candidates; unresolved or ambiguous addresses remain flagged rather than guessed.
- Spreadsheet parsing and exports load SheetJS only in browser event handlers; exported registry strings are sanitized to prevent formula injection.
- Payment due-date arithmetic lives in a client-safe tested helper using UTC calendar days and user-entered contractual rates; it never assumes statutory penalty rates.
- VIES validation is independent of ANAF VAT status and historical ANAF dates; combined lookups process five IDs per invocation so one ANAF call plus five VIES calls stays within the outbound connection budget.
- Romanian holiday presets are bounded to verified calendar years, support Orthodox and Western Christian dates, and deduplicate overlaps with user-entered holidays to avoid double-counting.
- Invoice review uses client-side UBL parsing and event-loaded SheetJS, with explicit local saves and a validated session handoff from the AI reader, so local intake works independently of external gateways.
- Invoice allocations require approved valid account codes and 100% splits; export preserves cent totals and uses editable IFS staging column mappings rather than assuming an installation-specific posting format.
- The bundled OMFP account catalog is a dated consolidated reference with source attribution; imported account lists replace it only after confirmation so organizational codes remain authoritative.
- Company due diligence reads only public official sources (ANAF fiscal + bilant, portal.just.ro); administrator names are user-supplied because ANAF/ONRC do not expose them free, and person name matches are labeled potential.
- UI localization uses a shared React language context and explicit translation dictionary; storage is read after hydration to preserve SSR consistency, and imported data plus ERP column identifiers remain unchanged.
- Payroll and work-pay arithmetic lives in the client-safe tested payroll helper; statutory defaults and bounded verified periods stay in the shared rates configuration so unknown dates never inherit tax rules.
- Phase-specific payroll translations extend the shared dictionary separately so new tools can be bilingual without coupling delivery to the deferred cross-module localization sweep.
- Global tool search derives unique live destinations from the shared catalog and indexes both language labels, keeping navigation consistent with module pages.
- Salary benefit deductions use remaining annual EUR allowances and a user-entered month-end rate, not monthly twelfths; meal vouchers affect deduction income and cash withholding separately from their card value.

- Phase 9 sales calculations live in the client-safe tested sales-phase9 helper; cash-cycle inputs use one consistent period and notice penalties use only user-entered contractual rates.
- Client credit risk reuses public companyProfileFn/courtCasesFn with useServerFn and useMutation; missing or stale evidence blocks scores, court name matches require manual review, and illustrative policy scores never auto-approve credit.
- Notice drafts remain in page state, clear when source inputs change, and download as editable text; the tool never sends notices or claims proof of legal service.
- Phase 9 translations extend the shared dictionary in sales-phase9-translations.ts so these tools remain bilingual without expanding the deferred cross-module review.
