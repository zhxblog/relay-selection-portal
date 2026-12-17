import React, { useState } from 'react';
import {
  RotateCcw,
  Menu,
  Maximize2,
  Minimize2,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  PanelLeft,
  Lock,
  GitBranch,
  SearchCheck,
} from 'lucide-react';
import {
  ALL_BRANDS,
  ALL_CERTIFICATIONS,
  ALL_COIL_VOLTAGES,
  ALL_CONTACT_CONFIGS,
  ALL_MOUNT_TYPES,
} from '../../data/products';
import { useSystemConfig } from '../../context/SystemConfigContext';
import { useCommerce } from '../../context/CommerceContext';
import { FilterFieldConfig } from '../../types';
import {
  clearDownstreamFilters,
  getCascadeMetaForField,
  getUpstreamFilteredProducts,
  isCascadeSelectionComplete,
} from '../../utils/filterCascade';
import { findCategoryNode, resolveDisplayCategories } from '../../data/categories';

const FIELD_HELP: Record<string, string> = {
  coilVoltage: '继电器线圈激励工作电压',
  contactConfig: '触点常开/常闭及转换组数配置',
  brand: '按继电器原厂品牌筛选',
  mountType: 'PCB焊接、SMD贴片、面板或插座安装',
  ratedCurrent: '触点允许长期通过的最大负载电流',
  price: '按参考单价范围筛选',
  certifications: '国际与国内安规认证标准',
};

export const FilterPanel: React.FC = () => {
  const { config } = useSystemConfig();
  const {
    products,
    filteredProducts,
    filters,
    setFilters,
    resetFilters,
    activeFilterCount,
    filterLayout,
    setFilterLayout,
    filterDisplayMode,
    setFilterDisplayMode,
    cascadeManualUnlocked,
    setCascadeManualUnlocked,
  } = useCommerce();

  const [showMoreTop, setShowMoreTop] = useState(false);

  const cascadeCfg = config.deepConfig.filterCascade;
  const activeCascadeChains = cascadeCfg.enabled
    ? cascadeCfg.chains.filter((c) => c.enabled && c.fieldKeys.length >= 2)
    : [];
  const cascadeComplete = isCascadeSelectionComplete(cascadeCfg, filters);

  // Order enabled fields so cascade chain members appear in their exact 1->2->3->4 order
  const baseEnabledFields = [...config.deepConfig.filterFields]
    .filter((f) => f.enabled)
    .sort((a, b) => a.order - b.order);

  const enabledFields = (() => {
    if (activeCascadeChains.length === 0) return baseEnabledFields;
    const primaryChain = activeCascadeChains[0];
    const chainFields = primaryChain.fieldKeys
      .map((k): FilterFieldConfig | undefined => {
        if (k === 'series') {
          return {
            id: 'ff-cascade-series',
            key: 'series',
            label: '所属分类',
            type: 'radio',
            enabled: true,
            order: 0,
          };
        }
        return baseEnabledFields.find((f) => f.key === k);
      })
      .filter((f): f is FilterFieldConfig => Boolean(f));
    const others = baseEnabledFields.filter((f) => !primaryChain.fieldKeys.includes(f.key));
    return [...chainFields, ...others];
  })();

  const getFieldLabel = (key: FilterFieldConfig['key']) =>
    key === 'series'
      ? '所属分类'
      : config.deepConfig.filterFields.find((f) => f.key === key)?.label ?? key;

  const toggleArrayFilter = (
    key: 'coilVoltages' | 'contactConfigs' | 'brands' | 'mountTypes' | 'certifications',
    value: string,
    downstreamKeys: FilterFieldConfig['key'][] = []
  ) => {
    setFilters((prev) => {
      const list = prev[key];
      const next = list.includes(value) ? list.filter((x) => x !== value) : [...list, value];
      const updated = { ...prev, [key]: next };
      return clearDownstreamFilters(updated, downstreamKeys);
    });
    if (downstreamKeys.length > 0) {
      setCascadeManualUnlocked(false);
    }
  };

  const countByPool = (
    pool: typeof products,
    predicate: (p: (typeof products)[number]) => boolean
  ) => pool.filter(predicate).length;

  const renderField = (field: FilterFieldConfig) => {
    if (field.key === 'ratedCurrent') {
      const maxCur = config.businessParams.currentRangeMax;
      return (
        <div key={field.id} className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium leading-none text-gray-800 flex items-center gap-1.5">
              {field.label}
              <span title={FIELD_HELP[field.key]} className="inline-flex">
                <HelpCircle className="w-3.5 h-3.5 text-gray-400" />
              </span>
            </span>
            <span className="text-sm font-medium text-blue-600">
              {filters.currentRange[0]} - {filters.currentRange[1]} A
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <input
              type="number"
              min={0}
              max={filters.currentRange[1]}
              value={filters.currentRange[0]}
              onChange={(e) =>
                setFilters((prev) => ({
                  ...prev,
                  currentRange: [Math.max(0, Number(e.target.value) || 0), prev.currentRange[1]],
                }))
              }
              className="w-full px-2.5 py-1.5 text-sm border border-gray-200 rounded-md"
            />
            <input
              type="number"
              min={filters.currentRange[0]}
              max={maxCur}
              value={filters.currentRange[1]}
              onChange={(e) =>
                setFilters((prev) => ({
                  ...prev,
                  currentRange: [prev.currentRange[0], Math.min(maxCur, Number(e.target.value) || maxCur)],
                }))
              }
              className="w-full px-2.5 py-1.5 text-sm border border-gray-200 rounded-md"
            />
          </div>
          <input
            type="range"
            min={0}
            max={maxCur}
            value={filters.currentRange[1]}
            onChange={(e) =>
              setFilters((prev) => ({
                ...prev,
                currentRange: [prev.currentRange[0], Math.max(prev.currentRange[0], Number(e.target.value))],
              }))
            }
            className="w-full accent-blue-600 cursor-pointer"
          />
        </div>
      );
    }

    if (field.key === 'price') {
      const maxPrice = config.businessParams.priceRangeMax;
      return (
        <div key={field.id} className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium leading-none text-gray-800 flex items-center gap-1.5">
              {field.label}
              <span title={FIELD_HELP[field.key]} className="inline-flex">
                <HelpCircle className="w-3.5 h-3.5 text-gray-400" />
              </span>
            </span>
            <span className="text-sm font-medium text-blue-600">
              ¥{filters.priceRange[0]} - ¥{filters.priceRange[1]}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <input
              type="number"
              min={0}
              max={filters.priceRange[1]}
              value={filters.priceRange[0]}
              onChange={(e) =>
                setFilters((prev) => ({
                  ...prev,
                  priceRange: [Math.max(0, Number(e.target.value) || 0), prev.priceRange[1]],
                }))
              }
              className="w-full px-2.5 py-1.5 text-sm border border-gray-200 rounded-md"
            />
            <input
              type="number"
              min={filters.priceRange[0]}
              max={maxPrice}
              value={filters.priceRange[1]}
              onChange={(e) =>
                setFilters((prev) => ({
                  ...prev,
                  priceRange: [prev.priceRange[0], Math.min(maxPrice, Number(e.target.value) || maxPrice)],
                }))
              }
              className="w-full px-2.5 py-1.5 text-sm border border-gray-200 rounded-md"
            />
          </div>
          <input
            type="range"
            min={0}
            max={maxPrice}
            step={10}
            value={filters.priceRange[1]}
            onChange={(e) =>
              setFilters((prev) => ({
                ...prev,
                priceRange: [prev.priceRange[0], Math.max(prev.priceRange[0], Number(e.target.value))],
              }))
            }
            className="w-full accent-blue-600 cursor-pointer"
          />
        </div>
      );
    }

    const cascadeMeta = getCascadeMetaForField(cascadeCfg, field.key, filters);
    const isLockedChild = Boolean(cascadeMeta && cascadeMeta.levelIndex > 0 && !cascadeMeta.parentSelected);
    const downstreamKeys = cascadeMeta?.downstreamKeys ?? [];

    // If childBehavior === 'hidden' and parent is not yet selected, hide this downstream field
    if (isLockedChild && cascadeCfg.childBehavior === 'hidden') {
      return null;
    }

    // Compute options & counts strictly from upstream-filtered products when inside a cascade chain
    const optionPool = cascadeMeta
      ? getUpstreamFilteredProducts(products, cascadeMeta.upstreamKeys, filters)
      : products;

    // Special handling for Category / Series ('series') inside an arbitrary N-level cascade chain
    if (field.key === 'series') {
      const enabledSeriesIds = config.series.filter((s) => s.enabled).map((s) => s.id);
      const boundTreeIds = cascadeMeta?.chain.categoryTreeIds;
      const boundSeriesPool =
        boundTreeIds && boundTreeIds.length > 0
          ? Array.from(
              new Set(
                boundTreeIds.flatMap((id) => {
                  const node = findCategoryNode(id);
                  return node ? node.seriesIds : [];
                })
              )
            )
          : enabledSeriesIds;
      const allowedSeriesIds = enabledSeriesIds.filter((id) => boundSeriesPool.includes(id));
      const resolvedCats = resolveDisplayCategories(
        config.deepConfig.categoryDisplay,
        allowedSeriesIds
      );
      const selectedCatId = filters.seriesId !== 'all' ? filters.seriesId : '';
      const catOptions = resolvedCats.map((c) => ({
        id: c.id,
        label: c.level === 1 && c.parentName && config.deepConfig.categoryDisplay.scope === 'parent-and-children'
          ? `└ ${c.name}`
          : c.name,
        count: optionPool.filter((p) => c.seriesIds.includes(p.seriesId)).length,
      }));
      const displayCatOptions =
        cascadeMeta && cascadeMeta.levelIndex > 0 && cascadeCfg.unmatchedOptionBehavior === 'hide'
          ? catOptions.filter((o) => o.count > 0 || o.id === selectedCatId)
          : catOptions;

      const selectCategoryOption = (catId: string) => {
        const nextId = selectedCatId === catId ? 'all' : catId;
        setFilters((prev) =>
          clearDownstreamFilters({ ...prev, seriesId: nextId }, downstreamKeys)
        );
        if (downstreamKeys.length > 0) setCascadeManualUnlocked(false);
      };

      const levelTag = cascadeMeta ? (
        <span className="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 text-[10px] font-semibold">
          {cascadeMeta.levelIndex + 1}级·分类
        </span>
      ) : null;

      if (isLockedChild && cascadeMeta?.parentKey) {
        const parentLabel = getFieldLabel(cascadeMeta.parentKey);
        return (
          <div key={field.id} className="space-y-2">
            <div className="flex items-center gap-1.5 text-sm font-medium leading-none text-gray-400">
              {levelTag}
              <span>{field.label}</span>
            </div>
            <div className="px-3 py-2.5 rounded-lg border border-dashed border-gray-200 bg-gray-50/80 text-xs text-gray-400 flex items-center gap-2">
              <Lock className="w-3.5 h-3.5 flex-shrink-0" />
              <span>请先选择上级「{parentLabel}」后反查分类</span>
            </div>
          </div>
        );
      }

      if (filterDisplayMode === 'compact') {
        return (
          <div key={field.id} className="space-y-2">
            <label className="text-sm font-medium leading-none text-gray-800 flex items-center gap-1.5">
              {levelTag}
              {field.label}
            </label>
            <select
              value={selectedCatId}
              onChange={(e) => {
                const v = e.target.value || 'all';
                setFilters((prev) =>
                  clearDownstreamFilters({ ...prev, seriesId: v }, downstreamKeys)
                );
                if (downstreamKeys.length > 0) setCascadeManualUnlocked(false);
              }}
              className="w-full h-9 px-3 text-sm border border-gray-200 rounded-lg bg-white focus:border-blue-500 outline-none"
            >
              <option value="">全部 {field.label}</option>
              {displayCatOptions.map((opt) => (
                <option key={opt.id} value={opt.id} disabled={opt.count === 0}>
                  {opt.label} ({opt.count})
                </option>
              ))}
            </select>
          </div>
        );
      }

      return (
        <div key={field.id} className="space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium leading-none text-gray-800 flex items-center gap-1.5">
              {levelTag}
              {field.label}
            </span>
            {selectedCatId && (
              <button
                onClick={() => {
                  setFilters((prev) =>
                    clearDownstreamFilters({ ...prev, seriesId: 'all' }, downstreamKeys)
                  );
                  if (downstreamKeys.length > 0) setCascadeManualUnlocked(false);
                }}
                className="text-xs text-blue-600 hover:underline"
              >
                清空
              </button>
            )}
          </div>
          {displayCatOptions.length === 0 ? (
            <div className="text-xs text-gray-400 px-2 py-1.5">当前条件下暂无匹配分类</div>
          ) : (
            <div className="space-y-1">
              {displayCatOptions.map((opt) => {
                const checked = selectedCatId === opt.id;
                const disabled = opt.count === 0 && !checked;
                return (
                  <label
                    key={opt.id}
                    className={`flex items-center justify-between px-2 py-1.5 rounded-md text-sm leading-5 transition-colors ${
                      disabled
                        ? 'opacity-40 cursor-not-allowed'
                        : checked
                        ? 'text-emerald-700 font-medium cursor-pointer bg-emerald-50/50'
                        : 'hover:bg-gray-50 text-gray-700 cursor-pointer'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        disabled={disabled}
                        checked={checked}
                        onChange={() => selectCategoryOption(opt.id)}
                        className="w-4 h-4 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500"
                      />
                      <span>{opt.label}</span>
                    </span>
                    <span
                      className={`min-w-[20px] h-5 text-center px-1.5 py-0.5 rounded text-xs leading-4 font-medium ${
                        opt.count > 0
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-gray-100 text-gray-400'
                      }`}
                    >
                      {opt.count}
                    </span>
                  </label>
                );
              })}
            </div>
          )}
        </div>
      );
    }

    let options: { value: string; count: number }[] = [];
    let selected: string[] = [];
    let filterKey: 'coilVoltages' | 'contactConfigs' | 'brands' | 'mountTypes' | 'certifications' = 'brands';

    if (field.key === 'coilVoltage') {
      filterKey = 'coilVoltages';
      selected = filters.coilVoltages;
      options = ALL_COIL_VOLTAGES.map((v) => ({
        value: v,
        count: countByPool(optionPool, (p) => p.coilVoltage === v),
      }));
    } else if (field.key === 'contactConfig') {
      filterKey = 'contactConfigs';
      selected = filters.contactConfigs;
      options = ALL_CONTACT_CONFIGS.map((v) => ({
        value: v,
        count: countByPool(optionPool, (p) => p.contactConfig === v),
      }));
    } else if (field.key === 'brand') {
      filterKey = 'brands';
      selected = filters.brands;
      options = ALL_BRANDS.map((v) => ({
        value: v,
        count: countByPool(optionPool, (p) => p.brand === v),
      }));
    } else if (field.key === 'mountType') {
      filterKey = 'mountTypes';
      selected = filters.mountTypes;
      options = ALL_MOUNT_TYPES.map((v) => ({
        value: v,
        count: countByPool(optionPool, (p) => p.mountType === v),
      }));
    } else if (field.key === 'certifications') {
      filterKey = 'certifications';
      selected = filters.certifications;
      options = ALL_CERTIFICATIONS.map((v) => ({
        value: v,
        count: countByPool(optionPool, (p) => p.certifications.includes(v)),
      }));
    }

    // Control unmatched cascade values: hide vs grey-out (configured in backend filterCascade.unmatchedOptionBehavior)
    const displayOptions =
      cascadeMeta && cascadeMeta.levelIndex > 0
        ? cascadeCfg.unmatchedOptionBehavior === 'hide'
          ? options.filter((o) => o.count > 0 || selected.includes(o.value))
          : options
        : options;

    const levelBadge = cascadeMeta ? (
      <span className="px-1.5 py-0.5 rounded bg-blue-50 text-[#2563eb] text-[10px] font-semibold">
        {cascadeMeta.levelIndex + 1}级
      </span>
    ) : null;

    // Locked downstream state (childBehavior === 'disabled')
    if (isLockedChild && cascadeMeta?.parentKey) {
      const parentLabel = getFieldLabel(cascadeMeta.parentKey);
      return (
        <div key={field.id} className="space-y-2">
          <div className="flex items-center gap-1.5 text-sm font-medium leading-none text-gray-400">
            {levelBadge}
            <span>{field.label}</span>
          </div>
          <div className="px-3 py-2.5 rounded-lg border border-dashed border-gray-200 bg-gray-50/80 text-xs text-gray-400 flex items-center gap-2">
            <Lock className="w-3.5 h-3.5 flex-shrink-0" />
            <span>请先选择上级「{parentLabel}」</span>
          </div>
        </div>
      );
    }

    if (filterDisplayMode === 'compact') {
      return (
        <div key={field.id} className="space-y-2">
          <label className="text-sm font-medium leading-none text-gray-800 flex items-center gap-1.5">
            {levelBadge}
            {field.label}
            <span title={FIELD_HELP[field.key]} className="inline-flex">
              <HelpCircle className="w-3.5 h-3.5 text-gray-400" />
            </span>
          </label>
          <select
            value={selected[0] ?? ''}
            onChange={(e) => {
              const v = e.target.value;
              setFilters((prev) =>
                clearDownstreamFilters({ ...prev, [filterKey]: v ? [v] : [] }, downstreamKeys)
              );
              if (downstreamKeys.length > 0) setCascadeManualUnlocked(false);
            }}
            className="w-full h-9 px-3 text-sm border border-gray-200 rounded-lg bg-white focus:border-blue-500 outline-none"
          >
            <option value="">全部 {field.label}</option>
            {displayOptions.map((opt) => (
              <option key={opt.value} value={opt.value} disabled={opt.count === 0}>
                {opt.value} ({opt.count})
              </option>
            ))}
          </select>
        </div>
      );
    }

    return (
      <div key={field.id} className="space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium leading-none text-gray-800 flex items-center gap-1.5">
            {levelBadge}
            {field.label}
            <span title={FIELD_HELP[field.key]} className="inline-flex">
              <HelpCircle className="w-3.5 h-3.5 text-gray-400" />
            </span>
          </span>
          {selected.length > 0 && (
            <button
              onClick={() => {
                setFilters((prev) =>
                  clearDownstreamFilters({ ...prev, [filterKey]: [] }, downstreamKeys)
                );
                if (downstreamKeys.length > 0) setCascadeManualUnlocked(false);
              }}
              className="text-xs text-blue-600 hover:underline"
            >
              清空
            </button>
          )}
        </div>
        <div className="space-y-1">
          {displayOptions.map((opt) => {
            const checked = selected.includes(opt.value);
            const disabled = opt.count === 0 && !checked;
            return (
              <label
                key={opt.value}
                className={`flex items-center justify-between px-2 py-1.5 rounded-md text-sm leading-5 transition-colors ${
                  disabled
                    ? 'opacity-40 cursor-not-allowed'
                    : checked
                    ? 'text-blue-700 font-medium cursor-pointer bg-blue-50/40'
                    : 'hover:bg-gray-50 text-gray-700 cursor-pointer'
                }`}
              >
                <span className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    disabled={disabled}
                    checked={checked}
                    onChange={() => toggleArrayFilter(filterKey, opt.value, downstreamKeys)}
                    className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span>{opt.value}</span>
                </span>
                <span
                  className={`min-w-[20px] h-5 text-center px-1.5 py-0.5 rounded text-xs leading-4 font-medium ${
                    opt.count > 0
                      ? 'bg-blue-50 text-blue-600'
                      : 'bg-gray-100 text-gray-400'
                  }`}
                >
                  {opt.count}
                </span>
              </label>
            );
          })}
        </div>
      </div>
    );
  };

  const canSwitchLayout =
    config.layout.enabledFilterLayouts.includes('sidebar') &&
    config.layout.enabledFilterLayouts.includes('top');

  const topVisibleFields = showMoreTop ? enabledFields : enabledFields.slice(0, 6);

  if (filterLayout === 'top') {
    return (
      <div className="bg-white rounded-[14px] border border-gray-200 p-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-5 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-semibold leading-7 text-gray-900">按产品参数筛选</h2>
            {activeCascadeChains.length > 0 && (
        <div className="mb-4 px-3 py-2.5 rounded-lg bg-blue-50/70 border border-blue-200/80 space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-[#1d4ed8]">
            <span className="inline-flex items-center gap-1.5">
              <GitBranch className="w-3.5 h-3.5" />
              <span>已启用多级级联筛选</span>
            </span>
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-white text-[#2563eb]">
              {activeCascadeChains[0].fieldKeys.length} 级联动
            </span>
          </div>
          {cascadeCfg.queryTrigger === 'on-complete' && !cascadeComplete && !cascadeManualUnlocked && (
            <button
              type="button"
              onClick={() => setCascadeManualUnlocked(true)}
              className="w-full py-1.5 rounded-md bg-[#2563eb] hover:bg-blue-700 text-white text-xs font-medium inline-flex items-center justify-center gap-1"
            >
              <SearchCheck className="w-3.5 h-3.5" />
              立即查询当前匹配 ({filteredProducts.length})
            </button>
          )}
        </div>
      )}

      {activeFilterCount > 0 && (
              <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-blue-100 text-blue-700">
                已选 {activeFilterCount} 项
              </span>
            )}
          </div>
          <div className="flex items-center gap-1.5">
            {canSwitchLayout && (
              <button
                onClick={() => setFilterLayout('sidebar')}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm border border-gray-200 text-gray-600 hover:bg-gray-50"
              >
                <PanelLeft className="w-4 h-4" /> 侧边筛选
              </button>
            )}
            <button
              onClick={() => setFilterDisplayMode('expanded')}
              title="展开模式"
              className={`w-7 h-7 rounded-md flex items-center justify-center ${
                filterDisplayMode === 'expanded'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-500 hover:bg-gray-100'
              }`}
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setFilterDisplayMode('compact')}
              title="紧凑模式"
              className={`w-7 h-7 rounded-md flex items-center justify-center ${
                filterDisplayMode === 'compact'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-500 hover:bg-gray-100'
              }`}
            >
              <Minimize2 className="w-3.5 h-3.5" />
            </button>
            {activeCascadeChains.length > 0 && (
        <div className="mb-4 px-3 py-2.5 rounded-lg bg-blue-50/70 border border-blue-200/80 space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-[#1d4ed8]">
            <span className="inline-flex items-center gap-1.5">
              <GitBranch className="w-3.5 h-3.5" />
              <span>已启用多级级联筛选</span>
            </span>
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-white text-[#2563eb]">
              {activeCascadeChains[0].fieldKeys.length} 级联动
            </span>
          </div>
          {cascadeCfg.queryTrigger === 'on-complete' && !cascadeComplete && !cascadeManualUnlocked && (
            <button
              type="button"
              onClick={() => setCascadeManualUnlocked(true)}
              className="w-full py-1.5 rounded-md bg-[#2563eb] hover:bg-blue-700 text-white text-xs font-medium inline-flex items-center justify-center gap-1"
            >
              <SearchCheck className="w-3.5 h-3.5" />
              立即查询当前匹配 ({filteredProducts.length})
            </button>
          )}
        </div>
      )}

      {activeFilterCount > 0 && (
              <button
                onClick={resetFilters}
                className="flex items-center gap-1 px-2.5 py-1 rounded-md text-sm text-red-600 hover:bg-red-50"
              >
                <RotateCcw className="w-3.5 h-3.5" /> 重置
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-5">
          {topVisibleFields.map(renderField)}
        </div>

        {enabledFields.length > 6 && (
          <div className="mt-4 pt-3 border-t border-gray-100 text-center">
            <button
              onClick={() => setShowMoreTop((v) => !v)}
              className="inline-flex items-center gap-1 text-sm text-blue-600 hover:underline font-medium"
            >
              {showMoreTop ? (
                <>
                  收起更多 <ChevronUp className="w-4 h-4" />
                </>
              ) : (
                <>
                  展开更多 ({enabledFields.length - 6}) <ChevronDown className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <aside className="w-full lg:w-80 flex-shrink-0 bg-white rounded-[14px] border border-gray-200 p-6 shadow-xs h-fit lg:sticky lg:top-24">
      <div className="flex items-center justify-between pb-4 mb-6 border-b border-gray-100">
        <h2 className="text-lg font-semibold leading-7 text-gray-900">按产品参数筛选</h2>
        <div className="flex items-center gap-1">
          {canSwitchLayout && (
            <button
              onClick={() => setFilterLayout('top')}
              title="切换为顶部筛选"
              className="w-7 h-7 rounded-md text-gray-500 hover:bg-gray-100 flex items-center justify-center transition-colors"
            >
              <Menu className="w-4 h-4" />
            </button>
          )}
          <div className="flex items-center bg-gray-100 p-0.5 rounded-lg">
            <button
              onClick={() => setFilterDisplayMode('expanded')}
              title="展开模式 - 显示所有选项"
              className={`w-7 h-7 rounded-md flex items-center justify-center transition-colors ${
                filterDisplayMode === 'expanded'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-gray-500 hover:text-gray-800'
              }`}
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setFilterDisplayMode('compact')}
              title="紧凑模式 - 使用下拉列表"
              className={`w-7 h-7 rounded-md flex items-center justify-center transition-colors ${
                filterDisplayMode === 'compact'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-gray-500 hover:text-gray-800'
              }`}
            >
              <Minimize2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {activeCascadeChains.length > 0 && (
        <div className="mb-4 px-3 py-2.5 rounded-lg bg-blue-50/70 border border-blue-200/80 space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-[#1d4ed8]">
            <span className="inline-flex items-center gap-1.5">
              <GitBranch className="w-3.5 h-3.5" />
              <span>已启用多级级联筛选</span>
            </span>
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-white text-[#2563eb]">
              {activeCascadeChains[0].fieldKeys.length} 级联动
            </span>
          </div>
          {cascadeCfg.queryTrigger === 'on-complete' && !cascadeComplete && !cascadeManualUnlocked && (
            <button
              type="button"
              onClick={() => setCascadeManualUnlocked(true)}
              className="w-full py-1.5 rounded-md bg-[#2563eb] hover:bg-blue-700 text-white text-xs font-medium inline-flex items-center justify-center gap-1"
            >
              <SearchCheck className="w-3.5 h-3.5" />
              立即查询当前匹配 ({filteredProducts.length})
            </button>
          )}
        </div>
      )}

      {activeFilterCount > 0 && (
        <button
          onClick={resetFilters}
          className="w-full mb-5 py-2 rounded-lg text-sm font-medium text-red-600 bg-red-50 hover:bg-red-100 flex items-center justify-center gap-1.5"
        >
          <RotateCcw className="w-4 h-4" /> 重置全部筛选 ({activeFilterCount})
        </button>
      )}

      <div className="space-y-6 divide-y divide-gray-100">
        {enabledFields.map((f, idx) => (
          <div key={f.id} className={idx > 0 ? 'pt-5' : ''}>
            {renderField(f)}
          </div>
        ))}
      </div>
    </aside>
  );
};
