import { describe, expect, it } from "vitest";
import { categories, getCategory } from "./tools";

describe("tool catalog scope", () => {
  it("contains the three current modules and the approved legal module", () => {
    expect(categories.map(category => category.name)).toEqual(["Finance & Accounting", "HR", "Sales", "Legal & Corporate Affairs"]);
    expect(getCategory("utilities")).toBeUndefined();
  });
  it("every live tool has a destination", () => {
    const live = categories.flatMap(category => category.tools).filter(tool => tool.live);
    expect(live).toHaveLength(18);
    expect(live.every(tool => tool.href)).toBe(true);
    expect(categories.map(category => category.tools.length)).toEqual([12, 27, 10, 0]);
  });
  it('keeps all 30 approved future tools unavailable until implemented', () => {
    const planned = categories.flatMap(category => category.tools).filter(tool => tool.phase);
    expect(planned).toHaveLength(30);
    expect(planned.every(tool => !tool.live && !tool.href)).toBe(true);
    expect(new Set(planned.map(tool => tool.phase))).toEqual(new Set([10, 11, 12, 13, 14, 15, 16, 17, 18, 19]));
    expect(getCategory('legal')?.tools).toEqual([]);
  });
  it('places late penalties in Sales, not Finance', () => {
    expect(getCategory('sales')?.tools.find(t => t.href === '/tools/sales/payment-due-date')?.live).toBe(true);
    expect(getCategory('finance')?.tools.some(t => t.name === 'Payment Due Date & Late Penalties')).toBe(false);
  });
  it('makes all Phase 9 tools live in Sales', () => {
    const tools = getCategory('sales')?.tools.filter(tool => ['/tools/sales/cash-cycle', '/tools/sales/client-credit-risk', '/tools/sales/payment-notice'].includes(tool.href ?? ''));
    expect(tools).toHaveLength(3); expect(tools?.every(tool => tool.live)).toBe(true);
  });
  it('makes both Phase 6 calculators available in HR', () => {
    const tools = getCategory('hr')?.tools.filter(tool => tool.href === '/tools/hr/salary-calculator' || tool.href === '/tools/hr/overtime-calculator');
    expect(tools).toHaveLength(2);
    expect(tools?.every(tool => tool.live)).toBe(true);
  });
});