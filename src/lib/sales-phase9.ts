import { paymentDue } from './payment';
import { netResult, type FinancialYear } from './insights';
import type { Language } from './language';

export const salesNumber = (value: string) => value.trim() ? Number(value.trim().replace(',', '.')) : NaN;

export function cashCycle(o: { days: number; sales: number; cost: number; purchases: number; receivables: number; inventory: number; payables: number; targetDso: number }) {
  if (!Object.values(o).every(Number.isFinite) || !Number.isInteger(o.days) || o.days < 1 || o.days > 366 || o.sales <= 0 || o.cost <= 0 || o.purchases <= 0 || [o.receivables, o.inventory, o.payables, o.targetDso].some(v => v < 0)) return null;
  const dso = o.receivables / o.sales * o.days, dio = o.inventory / o.cost * o.days, dpo = o.payables / o.purchases * o.days;
  const released = (dso - o.targetDso) * o.sales / o.days;
  const result = { dso, dio, dpo, ccc: dso + dio - dpo, targetCcc: o.targetDso + dio - dpo, released };
  return Object.values(result).every(Number.isFinite) ? result : null;
}

/** Illustrative internal policy, not a credit rating or a probability of default. Unknown evidence never scores as safe. */
export function creditRisk(o: { fiscal: string; financial: FinancialYear | null; checkedYear: number; overduePct: number; low: number; high: number }) {
  if (!Number.isInteger(o.checkedYear) || ![o.overduePct, o.low, o.high].every(Number.isFinite) || o.overduePct < 0 || o.overduePct > 100 || o.low < 0 || o.high > 100 || o.low >= o.high) return null;
  const fiscal = /^activ$/i.test(o.fiscal.trim()) ? 0 : /^inactiv$/i.test(o.fiscal.trim()) ? 25 : null;
  const f = o.financial, profit = f ? netResult(f) : null;
  if (fiscal === null || !f || f.year < o.checkedYear - 2 || f.year >= o.checkedYear || f.equity === null || !Number.isFinite(f.equity) || profit === null || !Number.isFinite(profit)) return { incomplete: true as const };
  const factors = { fiscal, equity: f.equity <= 0 ? 25 : 0, loss: profit < 0 ? 25 : 0, payment: o.overduePct / 100 * 25 };
  const score = Object.values(factors).reduce((a, b) => a + b, 0);
  return { incomplete: false as const, score, factors, band: score < o.low ? 'Lower risk' : score < o.high ? 'Review required' : 'Higher risk' };
}

export type NoticeInvoice = { reference: string; due: string; amount: number; dailyRate: number };
export type NoticeInput = { creditor: string; debtor: string; contract: string; account: string; currency: string; asOf: string; deadline: string; invoices: NoticeInvoice[] };
function date(value: string) { return /^\d{4}-\d{2}-\d{2}$/.test(value) && Number.isFinite(Date.parse(value + 'T00:00:00Z')) && new Date(value + 'T00:00:00Z').toISOString().slice(0, 10) === value; }
export function noticeLedger(o: NoticeInput) {
  if (![o.creditor, o.debtor, o.contract, o.account].every(v => v.trim()) || !/^[A-Z]{3}$/.test(o.currency) || !date(o.asOf) || !date(o.deadline) || o.deadline <= o.asOf || !o.invoices.length || o.invoices.length > 100) return null;
  const rows = [];
  for (const invoice of o.invoices) {
    const r = paymentDue(invoice.due, 0, o.asOf, invoice.amount, invoice.dailyRate);
    if (!invoice.reference.trim() || !r || r.overdue <= 0 || invoice.amount <= 0) return null;
    rows.push({ ...invoice, days: r.overdue, penalty: Math.round(r.penalty * 100) / 100, principal: Math.round(invoice.amount * 100) / 100 });
  }
  const principal = Math.round(rows.reduce((s, r) => s + r.principal, 0) * 100) / 100;
  const penalty = Math.round(rows.reduce((s, r) => s + r.penalty, 0) * 100) / 100;
  return Number.isFinite(principal + penalty) ? { rows, principal, penalty, total: Math.round((principal + penalty) * 100) / 100 } : null;
}
export function noticeText(o: NoticeInput, language: Language) {
  const r = noticeLedger(o); if (!r) return null;
  const ro = language === 'ro', money = (v: number) => `${v.toFixed(2)} ${o.currency}`;
  return [ro ? 'PROIECT — NOTIFICARE DE PUNERE ÎN ÎNTÂRZIERE / SOLICITARE DE PLATĂ' : 'DRAFT — FORMAL PAYMENT DEMAND / NOTICE OF DEFAULT',
    `${ro ? 'Data' : 'Date'}: ${o.asOf}`, `${ro ? 'De la' : 'From'}: ${o.creditor}`, `${ro ? 'Către' : 'To'}: ${o.debtor}`, `${ro ? 'Contract / temei contractual' : 'Contract / contractual basis'}: ${o.contract}`, '',
    ro ? 'Vă solicităm plata soldurilor restante de mai jos, conform documentelor și clauzelor contractuale indicate.' : 'We request payment of the outstanding balances below under the referenced documents and contractual provisions.',
    ...r.rows.map(row => `${row.reference} | ${ro ? 'scadență' : 'due'} ${row.due} | ${money(row.principal)} | ${row.days} ${ro ? 'zile întârziere' : 'days overdue'} | ${row.dailyRate}%/${ro ? 'zi' : 'day'} | ${ro ? 'penalități contractuale' : 'contractual penalties'} ${money(row.penalty)}`), '',
    `${ro ? 'Principal restant' : 'Outstanding principal'}: ${money(r.principal)}`, `${ro ? 'Penalități contractuale până la' : 'Contractual penalties through'} ${o.asOf}: ${money(r.penalty)}`, `${ro ? 'Total solicitat' : 'Total requested'}: ${money(r.total)}`, '',
    ro ? `Vă solicităm executarea obligației până la ${o.deadline}, prin plata în contul ${o.account}. Termenul trebuie revizuit în raport cu data comunicării, natura obligației și împrejurările concrete.` : `Please perform the payment obligation by ${o.deadline} to account ${o.account}. Review this deadline against the delivery date, nature of the obligation and actual circumstances.`,
    ro ? 'Dacă plata a fost efectuată sau contestați sumele, vă rugăm să transmiteți documentele justificative.' : 'If payment has already been made or the amounts are disputed, please provide supporting documents.', '',
    ro ? 'Reprezentant / semnătură: ____________________' : 'Representative / signature: ____________________', '',
    ro ? 'Proiect pentru verificare juridică. Nu constituie dovada comunicării și nu confirmă îndeplinirea unei proceduri judiciare speciale. Verificați contractul, penalitățile, termenul și mijlocul de comunicare înainte de transmitere.' : 'Draft for legal review. This is not proof of delivery and does not establish compliance with a special court procedure. Verify the contract, penalties, deadline and delivery method before sending.'
  ].join('\n');
}
