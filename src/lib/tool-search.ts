import { categories } from '@/lib/tools';

const normalize = (value: string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

/** Stable destination deduplication keeps ERP aliases out of search results. */
export const searchableGroups = categories.map(category => ({
  ...category,
  tools: category.tools.filter((tool, index, tools) => tool.href && tools.findIndex(other => other.href === tool.href) === index),
}));

export function searchScore(value: string, query: string): number {
  const text = normalize(value);
  return normalize(query).trim().split(/\s+/).every(word => text.includes(word)) ? 1 : 0;
}