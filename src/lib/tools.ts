export type ToolHref =
  | "/tools/finance/company-lookup"
  | "/tools/finance/vat-calculator"
  | "/tools/finance/loan-calculator"
  | "/tools/sales/payment-due-date"
  | "/tools/finance/invoice-review"
  | "/tools/finance/currency-converter"
  | "/tools/hr/working-days"
  | "/tools/hr/vacation-tracker"
  | "/tools/hr/salary-calculator"
  | "/tools/hr/overtime-calculator"
  | "/tools/sales/margin-markup"
  | "/tools/sales/discount-calculator"
  | "/tools/sales/commission-calculator"
  | "/tools/sales/company-insights"
  | "/tools/sales/cash-cycle"
  | "/tools/sales/client-credit-risk"
  | "/tools/sales/payment-notice";
export type Tool = { name: string; description: string; live?: boolean; href?: ToolHref; phase?: number };
export type Category = {
  slug: string;
  name: string;
  tagline: string;
  icon: string;
  tools: Tool[];
};

export const categories: Category[] = [
  {
    slug: "finance",
    name: "Finance & Accounting",
    tagline: "Calculators, currency rates, invoices and tax helpers.",
    icon: "₿",
    tools: [
      { name: "Loan Calculator", description: "Monthly payments and amortization schedules.", live: true, href: "/tools/finance/loan-calculator" },
      { name: "BNR Currency Converter", description: "Convert using official BNR exchange rates.", live: true, href: "/tools/finance/currency-converter" },
      { name: "ANAF Company Lookup", description: "Bulk CUIs and EU VAT numbers, ANAF details and VIES validation.", live: true, href: "/tools/finance/company-lookup" },
      { name: "Gross / Net / VAT Calculator", description: "Any VAT rate, plus AI invoice reading.", live: true, href: "/tools/finance/vat-calculator" },
      { name: "Invoice Review & Assignments", description: "Review invoice lines and assign accounts, cost and profit centers.", live: true, href: "/tools/finance/invoice-review" },
      { name: "Export Profiles (ERP / IFS)", description: "Configurable export layouts for your accounting software.", live: true, href: "/tools/finance/invoice-review" },
      { name: "PFA vs SRL / Dividend vs Salary", description: "Compare business forms and ways to pay yourself." },
      { name: "e-Factura CIUS Validator", description: "Preview UBL XML invoices and check Romanian CIUS requirements.", phase: 10 },
      { name: "RO e-Transport UIT Checker", description: "Check transport declarations and UIT obligations.", phase: 10 },
      { name: "AFM Packaging Waste Contributions", description: "Estimate packaging obligations and environmental fund contributions.", phase: 10 },
      { name: "Fixed Asset Depreciation", description: "Plan depreciation schedules for fixed assets.", phase: 11 },
      { name: "Corporate Property Tax", description: "Estimate company building taxes using applicable local rules.", phase: 11 },
    ],
  },
  {
    slug: "hr",
    name: "HR",
    tagline: "Salary, time-off and hiring utilities.",
    icon: "◎",
    tools: [
      { name: "Gross to Net Salary", description: "Estimate take-home pay after taxes.", live: true, href: "/tools/hr/salary-calculator" },
      { name: "Vacation Day Tracker", description: "Leave used and remaining, excluding Romanian holidays.", live: true, href: "/tools/hr/vacation-tracker" },
      { name: "Working Days Counter", description: "Business days with Romanian public holidays (2024–2027).", live: true, href: "/tools/hr/working-days" },
      { name: "Overtime & Night Work Pay", description: "Extra pay for overtime and night hours.", live: true, href: "/tools/hr/overtime-calculator" },
      { name: "Medical Leave & FNUASS Recovery", description: "Estimate medical leave pay and the recoverable fund share.", phase: 13 },
      { name: "Parental Leave & Allowance", description: "Estimate childcare leave eligibility and allowance.", phase: 13 },
      { name: "Paternity Leave", description: "Check paternity leave duration and childcare-course extensions.", phase: 13 },
      { name: "Notice Period & Vacation Payoff", description: "Plan notice dates and settlement for unused annual leave.", phase: 14 },
      { name: "Unpaid Leave & Absence Impact", description: "Review the effect of absences on annual leave entitlement.", phase: 14 },
      { name: "Special Event Paid Leave", description: "Review paid leave for family and special events.", phase: 14 },
      { name: "Vocational Training Leave", description: "Check leave entitlement for professional training.", phase: 14 },
      { name: "Shift Work & Rest Checker", description: "Review shift patterns and statutory rest intervals.", phase: 15 },
      { name: "Weekend & Public Holiday Surcharges", description: "Compare time off and contractual or statutory work supplements.", phase: 15 },
      { name: "Flexible Working Hours", description: "Review flexible schedules and core attendance hours.", phase: 15 },
      { name: "Standby & On-Call Pay", description: "Estimate contractual standby pay and call-out work.", phase: 15 },
      { name: "Probation Period", description: "Calculate probation dates and review termination steps.", phase: 16 },
      { name: "Resignation Notice", description: "Calculate resignation notice dates and suspension effects.", phase: 16 },
      { name: "REGES Statutory Deadlines", description: "Review employment register reporting deadlines.", phase: 16 },
      { name: "Disciplinary Inquiry Timeline", description: "Plan procedural milestones for disciplinary inquiries.", phase: 17 },
      { name: "Dismissal & Severance Schedule", description: "Plan dismissal steps and applicable severance assumptions.", phase: 17 },
      { name: "Salary Garnishments", description: "Review net salary withholding limits for one or multiple debts.", phase: 18 },
      { name: "Disabled Persons Social Fund", description: "Estimate disability employment obligations and contribution options.", phase: 18 },
      { name: "Meal Tickets & Benefits Optimizer", description: "Review meal tickets and benefits against non-taxable limits.", phase: 18 },
      { name: "Hazardous Conditions Surcharge", description: "Estimate contractual supplements for working conditions.", phase: 19 },
      { name: "Pillar III Employer Contributions", description: "Track employer pension contributions and annual allowances.", phase: 19 },
      { name: "Voluntary Health Insurance Benefits", description: "Review employer health benefits and annual allowances.", phase: 19 },
      { name: "Student Summer Employment Subsidy", description: "Estimate support for hiring students during school holidays.", phase: 19 },
    ],
  },
  {
    slug: "sales",
    name: "Sales",
    tagline: "Pricing, margins, forecasts and company lookups.",
    icon: "↗",
    tools: [
      { name: "Margin & Markup", description: "Convert between margin, markup and price.", live: true, href: "/tools/sales/margin-markup" },
      { name: "Payment Due Date & Late Penalties", description: "Due dates and contractual penalties with partial payments.", live: true, href: "/tools/sales/payment-due-date" },
      { name: "Discount Calculator", description: "Stacked discounts and final prices.", live: true, href: "/tools/sales/discount-calculator" },
      { name: "Company Due Diligence", description: "Fiscal status, 5-year financials, court cases and a CRM brief.", live: true, href: "/tools/sales/company-insights" },
      { name: "DSO & Cash Conversion Cycle", description: "Collection days, inventory days and working-capital scenarios.", live: true, href: "/tools/sales/cash-cycle" },
      { name: "Client Credit Risk", description: "Official company evidence and your customer payment history.", live: true, href: "/tools/sales/client-credit-risk" },
      { name: "Put-in-Default Notice", description: "Overdue invoices, contractual penalties and an editable payment demand.", live: true, href: "/tools/sales/payment-notice" },
      { name: "Commission Calculator", description: "Tiered commission payouts.", live: true, href: "/tools/sales/commission-calculator" },
      { name: "Multi-Currency Quote Builder", description: "Prepare multi-line quotes using official BNR exchange rates.", phase: 12 },
      { name: "Break-Even & Target Margin", description: "Model break-even volume and target profit.", phase: 12 },
    ],
  },
  {
    slug: "legal",
    name: "Legal & Corporate Affairs",
    tagline: "A planned module for legal and corporate affairs. Individual tools are not yet selected.",
    icon: "§",
    tools: [],
  },
];

export const getCategory = (slug: string) => categories.find((c) => c.slug === slug);
