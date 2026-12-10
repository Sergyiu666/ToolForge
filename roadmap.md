# Toolforge roadmap

## Homepage refresh
- [x] Bento spotlight layout, category filters, catalog-backed quick links and Romanian/English labels; verify desktop and mobile.

## Current additions
- [x] Global command palette: catalog-backed bilingual search, keyboard shortcuts and mobile button; desktop/mobile browser verification.
- [x] Salary meal tickets and eligible deductions: remaining annual pension/health allowances, union dues, cash/card totals and translated CSV; 115 tests passing, English CSV readback and Romanian/English browser checks.

## Done
- Bulk CUI lookup (ANAF v9, CSV/XLSX import, postal review, exports)
- Navigation: Finance & Accounting, HR, Sales; shared rates file (src/config/rates.ts)
- VAT calculator (manual %, AI invoice reader)
- Loan, Margin & Markup, Discount, Commission, Working Days calculators
- "Soon" placeholders for remaining planned tools
- Loan Calculator: CSV/Excel amortization schedule export
- Payment due date & contractual daily late payment penalties

## Phase 1 (complete)
- Romanian public holiday presets (2024–2027), preserving custom holidays
- VIES check alongside ANAF, EU VAT input, export and end-to-end checks

## Phase 2 (complete)
- BNR currency converter (official rates, any date)
- Vacation day tracker

## Phase 3 (complete)
- Invoice review & IFS export; payment due date moved to Sales

## Phase 8 (complete)
- Sales Company Due Diligence: ANAF status, 5-year ANAF financials, portal.just.ro court cases, admin name search, CRM brief

## Phase 6 (complete)
- Gross-to-net salary: verified bounded 2026 periods, deductions, minimum-wage exemption, employee taxes, employer cost and CSV export
- Overtime/night pay: contractual premiums, paid time-off and shorter-shift alternatives, eligibility and input validation
- 28 payroll tests; full suite 103 tests passing; both tools checked through HR navigation on desktop and mobile, including Romanian/English, CSV readback and validation
- Only prerequisite translation-variable crashes were corrected to keep navigation/build working; the broader Phase 4 review remains deferred

## Phase 9 (complete)
- [x] DSO & Cash Conversion Cycle: validated calculations, scenario impact and CSV.
- [x] Client Credit Risk: official ANAF and court lookup plus user-entered payment history; transparent policy and unknown-data handling.
- [x] Put-in-Default Notice: multiple overdue invoices, contractual penalties, editable bilingual draft and text export.
- [x] Verified live ANAF/court lookup, cash-cycle CSV, editable EN/RO notice downloads, invalid-input handling, mobile pages and global search; 128 tests pass.

## Next (in order)
- Phase 4 (deferred): Complete language switch/localization and remaining errors during the later combined localization and multi-error review
- Phase 7: PFA vs SRL simulator
- Phase 8b: Audit & fix earlier phases
- [HOLD] PFA vs SRL (needs verified official rates)
