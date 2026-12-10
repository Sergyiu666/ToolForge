import { describe, expect, it } from 'vitest';
import { cashCycle, creditRisk, noticeLedger, noticeText, salesNumber, type NoticeInput } from './sales-phase9';
import type { FinancialYear } from './insights';
const cycle = { days: 360, sales: 360000, cost: 180000, purchases: 180000, receivables: 30000, inventory: 20000, payables: 15000, targetDso: 20 };
const financial: FinancialYear = { year: 2025, equity: 1000, netProfit: 100, netLoss: 0, turnover: null, revenue: null, expenses: null, employees: null, debts: null, cash: null };
const risk = { fiscal: 'Activ', financial, checkedYear: 2026, overduePct: 0, low: 25, high: 50 };
const notice: NoticeInput = { creditor: 'Creditor', debtor: 'Debtor', contract: 'Contract 1', account: 'Account 1', currency: 'RON', asOf: '2026-12-09', deadline: '2026-12-20', invoices: [{ reference: 'INV1', due: '2026-11-09', amount: 1000, dailyRate: 0.1 }] };
describe('Phase 9 cash cycle', () => {
  it('rejects partially numeric text and blank inputs while supporting decimal commas', () => { expect(salesNumber('12abc')).toBeNaN(); expect(salesNumber('')).toBeNaN(); expect(salesNumber('12,5')).toBe(12.5); });
  it('uses credit sales, cost and credit purchases with the same period', () => expect(cashCycle(cycle)).toEqual({ dso: 30, dio: 40, dpo: 30, ccc: 40, targetCcc: 30, released: 10000 }));
  it('supports negative cash cycles and negative scenario releases', () => expect(cashCycle({ ...cycle, payables: 50000, targetDso: 40 })).toMatchObject({ ccc: -30, released: -10000 }));
  it('rejects invalid denominators and fractional days', () => { expect(cashCycle({ ...cycle, purchases: 0 })).toBeNull(); expect(cashCycle({ ...cycle, days: 30.5 })).toBeNull(); expect(cashCycle({ ...cycle, sales: NaN })).toBeNull(); });
});
describe('Evidence-based illustrative risk policy', () => {
  it('combines official evidence with payment history', () => expect(creditRisk({ ...risk, overduePct: 100 })).toMatchObject({ score: 25, band: 'Review required' }));
  it('never treats missing or stale statements as safe', () => { expect(creditRisk({ ...risk, financial: null })).toEqual({ incomplete: true }); expect(creditRisk({ ...risk, financial: { ...financial, year: 2023 } })).toEqual({ incomplete: true }); expect(creditRisk({ ...risk, fiscal: '' })).toEqual({ incomplete: true }); });
  it('flags inactive fiscal status, nonpositive equity and loss', () => expect(creditRisk({ ...risk, fiscal: 'Inactiv', financial: { ...financial, equity: 0, netLoss: 200 } })).toMatchObject({ score: 75, band: 'Higher risk' }));
  it('rejects invalid payment history and policy boundaries', () => { expect(creditRisk({ ...risk, overduePct: 101 })).toBeNull(); expect(creditRisk({ ...risk, low: 60 })).toBeNull(); });
});
describe('Payment notice', () => {
  it('accrues simple contractual daily penalties in UTC calendar days', () => expect(noticeLedger(notice)).toMatchObject({ principal: 1000, penalty: 30, total: 1030, rows: [{ days: 30 }] }));
  it('totals multiple outstanding balances and zero-rate invoices', () => expect(noticeLedger({ ...notice, invoices: [...notice.invoices, { reference: 'INV2', due: '2026-12-01', amount: 100, dailyRate: 0 }] })).toMatchObject({ principal: 1100, penalty: 30, total: 1130 }));
  it('rejects future or invalid due dates and missing review deadline', () => { expect(noticeLedger({ ...notice, deadline: notice.asOf })).toBeNull(); expect(noticeLedger({ ...notice, invoices: [{ ...notice.invoices[0]!, due: '2026-12-10' }] })).toBeNull(); expect(noticeLedger({ ...notice, asOf: '2026-02-30' })).toBeNull(); });
  it('keeps unknown statutory rates out of the draft', () => { expect(noticeText(notice, 'en')).toContain('1030.00 RON'); expect(noticeText(notice, 'ro')).toContain('PROIECT'); expect(noticeText({ ...notice, invoices: [] }, 'en')).toBeNull(); });
});
