import {
  FilterCascadeChain,
  FilterCascadeRuleConfig,
  FilterFieldConfig,
  FilterState,
  RelayProduct,
} from '../types';
import { findCategoryNode } from '../data/categories';

export type DiscreteFilterStateKey =
  | 'coilVoltages'
  | 'contactConfigs'
  | 'brands'
  | 'mountTypes'
  | 'certifications';

export const FIELD_KEY_TO_STATE_KEY: Partial<Record<FilterFieldConfig['key'], DiscreteFilterStateKey>> = {
  coilVoltage: 'coilVoltages',
  contactConfig: 'contactConfigs',
  brand: 'brands',
  mountType: 'mountTypes',
  certifications: 'certifications',
};

export function getSelectedForField(
  filters: FilterState,
  fieldKey: FilterFieldConfig['key']
): string[] {
  if (fieldKey === 'series') {
    return filters.seriesId && filters.seriesId !== 'all' ? [filters.seriesId] : [];
  }
  const stateKey = FIELD_KEY_TO_STATE_KEY[fieldKey];
  return stateKey ? filters[stateKey] : [];
}

export function productMatchesFieldValue(
  p: RelayProduct,
  fieldKey: FilterFieldConfig['key'],
  selectedValues: string[]
): boolean {
  if (selectedValues.length === 0) return true;
  switch (fieldKey) {
    case 'series': {
      return selectedValues.some((val) => {
        const node = findCategoryNode(val);
        return node ? node.seriesIds.includes(p.seriesId) : p.seriesId === val;
      });
    }
    case 'coilVoltage':
      return selectedValues.includes(p.coilVoltage);
    case 'contactConfig':
      return selectedValues.includes(p.contactConfig);
    case 'brand':
      return selectedValues.includes(p.brand);
    case 'mountType':
      return selectedValues.includes(p.mountType);
    case 'certifications':
      return selectedValues.every((c) => p.certifications.includes(c));
    default:
      return true;
  }
}

export interface CascadeFieldMeta {
  chain: FilterCascadeChain;
  levelIndex: number; // 0-based
  parentKey: FilterFieldConfig['key'] | null;
  parentSelected: boolean;
  downstreamKeys: FilterFieldConfig['key'][];
  upstreamKeys: FilterFieldConfig['key'][];
}

export function getCascadeMetaForField(
  cascade: FilterCascadeRuleConfig,
  fieldKey: FilterFieldConfig['key'],
  filters: FilterState
): CascadeFieldMeta | null {
  if (!cascade.enabled) return null;
  const activeChain = cascade.chains.find(
    (c) => c.enabled && c.fieldKeys.includes(fieldKey)
  );
  if (!activeChain) return null;

  const levelIndex = activeChain.fieldKeys.indexOf(fieldKey);
  const upstreamKeys = activeChain.fieldKeys.slice(0, levelIndex);
  const downstreamKeys = activeChain.fieldKeys.slice(levelIndex + 1);
  const parentKey = levelIndex > 0 ? activeChain.fieldKeys[levelIndex - 1] : null;
  const parentSelected = upstreamKeys.every((k) => getSelectedForField(filters, k).length > 0);

  return {
    chain: activeChain,
    levelIndex,
    parentKey,
    parentSelected,
    downstreamKeys,
    upstreamKeys,
  };
}

/**
 * Returns products filtered by all upstream keys in the cascade chain
 * so downstream option lists & reverse-aggregated categories reflect ONLY valid associated values.
 */
export function getUpstreamFilteredProducts(
  products: RelayProduct[],
  upstreamKeys: FilterFieldConfig['key'][],
  filters: FilterState
): RelayProduct[] {
  if (upstreamKeys.length === 0) return products;
  return products.filter((p) =>
    upstreamKeys.every((uk) => productMatchesFieldValue(p, uk, getSelectedForField(filters, uk)))
  );
}

/**
 * Clears all downstream filter state keys (including 'series') when an upstream level changes.
 */
export function clearDownstreamFilters(
  filters: FilterState,
  downstreamKeys: FilterFieldConfig['key'][]
): FilterState {
  if (downstreamKeys.length === 0) return filters;
  const next = { ...filters };
  for (const dk of downstreamKeys) {
    if (dk === 'series') {
      next.seriesId = 'all';
      continue;
    }
    const sk = FIELD_KEY_TO_STATE_KEY[dk];
    if (sk) {
      next[sk] = [];
    }
  }
  return next;
}

/**
 * Checks whether all active cascade chains have reached their final level.
 */
export function isCascadeSelectionComplete(
  cascade: FilterCascadeRuleConfig,
  filters: FilterState
): boolean {
  if (!cascade.enabled) return true;
  const activeChains = cascade.chains.filter((c) => c.enabled && c.fieldKeys.length >= 2);
  if (activeChains.length === 0) return true;
  return activeChains.every((chain) =>
    chain.fieldKeys.every((fk) => getSelectedForField(filters, fk).length > 0)
  );
}
