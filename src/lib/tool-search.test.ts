import { describe, expect, it } from 'vitest';
import { searchableGroups, searchScore } from './tool-search';

describe('Global tool search', () => {
  it('finds Romanian names without diacritics', () => expect(searchScore('Vânzări Analiza companiilor', 'vanzari companii')).toBe(1));
  it('matches English names and rejects unrelated queries', () => { expect(searchScore('Salariu brut-net Gross to Net Salary', 'salary')).toBe(1); expect(searchScore('Analiza companiilor Company Insights', 'zzzzzz')).toBe(0); });
  it('only exposes unique live destinations', () => { const hrefs = searchableGroups.flatMap(group => group.tools.map(tool => tool.href)); expect(hrefs).toHaveLength(14); expect(hrefs).not.toContain(undefined); expect(new Set(hrefs).size).toBe(hrefs.length); });
});