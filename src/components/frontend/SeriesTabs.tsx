import React from 'react';
import { useSystemConfig } from '../../context/SystemConfigContext';
import { useCommerce } from '../../context/CommerceContext';
import {
  RELAY_CATEGORY_TREE,
  ResolvedDisplayCategory,
  resolveDisplayCategories,
} from '../../data/categories';

export const SeriesTabs: React.FC = () => {
  const { config } = useSystemConfig();
  const { products, filters, setFilters, setActiveMainView } = useCommerce();

  const enabledSeriesIds = config.series.filter((s) => s.enabled).map((s) => s.id);
  const categoryDisplay = config.deepConfig.categoryDisplay;
  const resolvedCategories = resolveDisplayCategories(categoryDisplay, enabledSeriesIds);

  const mode = config.layout.seriesDisplayMode;
  const activeGradient = `linear-gradient(135deg, ${config.style.seriesGradient[0]}, ${config.style.seriesGradient[1]}, ${config.style.seriesGradient[2]})`;

  const selectSeries = (id: string) => {
    setFilters((prev) => ({ ...prev, seriesId: id }));
    setActiveMainView('catalog');
  };

  const countForSeriesIds = (seriesIds: string[] | 'all') =>
    seriesIds === 'all'
      ? products.length
      : products.filter((p) => seriesIds.includes(p.seriesId)).length;

  const allItems: (ResolvedDisplayCategory & { isAll?: boolean })[] = [
    {
      id: 'all',
      name: '全部系列',
      description: '查看所有继电器产品',
      icon: '📦',
      seriesIds: enabledSeriesIds,
      level: 0,
      isAll: true,
    },
    ...resolvedCategories,
  ];

  const activeItem = allItems.find((x) => x.id === filters.seriesId) ?? allItems[0];
  const isHierarchical =
    categoryDisplay.mode === 'custom' && categoryDisplay.scope === 'parent-and-children';

  return (
    <section className="rounded-[14px] border border-blue-100/90 bg-gradient-to-b from-blue-50/40 via-indigo-50/30 to-blue-50/50 p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-base">🏷️</span>
          <h2 className="text-base font-semibold leading-6 text-gray-900">
            {config.copy.seriesSectionTitle}
          </h2>
          <span className="text-xs leading-4 text-gray-500">
            {config.copy.seriesSectionSubtitle}
          </span>
        </div>

        {categoryDisplay.mode === 'custom' && (
          <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-white/90 border border-blue-100 text-blue-700 font-medium">
            {categoryDisplay.scope === 'selected-only'
              ? '按选中分类展示'
              : categoryDisplay.scope === 'children-only'
                ? '按子集分类展示'
                : '按父级+子集分类展示'}
          </span>
        )}
      </div>

      {/* 1. 下拉树型分类模式 */}
      {mode === 'dropdown-tree' ? (
        <select
          value={filters.seriesId}
          onChange={(e) => selectSeries(e.target.value)}
          className="w-full max-w-md border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white focus:border-blue-500 outline-none"
        >
          <option value="all">全部系列 ({countForSeriesIds('all')})</option>
          {categoryDisplay.mode === 'all'
            ? RELAY_CATEGORY_TREE.map((parent) => (
                <optgroup key={parent.id} label={`${parent.icon} ${parent.name}`}>
                  {(parent.children ?? [])
                    .filter((c) => enabledSeriesIds.some((id) => c.seriesIds.includes(id)))
                    .map((child) => (
                      <option key={child.id} value={child.id}>
                        └ {child.name} ({countForSeriesIds(child.seriesIds)})
                      </option>
                    ))}
                </optgroup>
              ))
            : resolvedCategories.map((s) => (
                <option key={s.id} value={s.id}>
                  {isHierarchical && s.level === 1 ? '　└ ' : ''}
                  {s.name} ({countForSeriesIds(s.seriesIds)})
                </option>
              ))}
        </select>
      ) : mode === 'segmented' ? (
        /* 2. 分段胶囊模式 */
        <div className="inline-flex flex-wrap bg-white p-1.5 rounded-[14px] border border-gray-200/80 shadow-xs gap-2">
          {allItems.map((s) => {
            const active = filters.seriesId === s.id;
            const count = countForSeriesIds(s.isAll ? 'all' : s.seriesIds);
            return (
              <button
                key={s.id}
                onClick={() => selectSeries(s.id)}
                className={`px-4 py-2 rounded-[10px] text-sm font-medium transition-all ${
                  active ? 'text-white shadow-sm' : 'text-gray-600 hover:text-gray-900'
                }`}
                style={active ? { background: activeGradient } : undefined}
              >
                {isHierarchical && !s.isAll && s.level === 1 ? '└ ' : ''}
                {s.name} ({count})
              </button>
            );
          })}
        </div>
      ) : mode === 'icon-grid' ? (
        /* 3. 图标网格模式 */
        <div
          role="tablist"
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3"
        >
          {allItems.map((s) => {
            const active = filters.seriesId === s.id;
            const count = countForSeriesIds(s.isAll ? 'all' : s.seriesIds);
            return (
              <button
                key={s.id}
                role="tab"
                aria-selected={active}
                onClick={() => selectSeries(s.id)}
                className={`flex items-start gap-3 p-3.5 rounded-xl border-2 text-left transition-all ${
                  active
                    ? 'text-white shadow-sm'
                    : 'bg-white border-gray-200/90 text-gray-800 hover:border-blue-300'
                }`}
                style={
                  active
                    ? { background: activeGradient, borderColor: config.style.seriesBorderColor }
                    : undefined
                }
              >
                <span
                  className={`w-10 h-10 rounded-lg flex items-center justify-center text-xl flex-shrink-0 ${
                    active ? 'bg-white/20' : 'bg-blue-50'
                  }`}
                >
                  {s.icon}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm font-semibold truncate">{s.name}</span>
                    {isHierarchical && !s.isAll && (
                      <span
                        className={`text-[10px] px-1.5 py-0.5 rounded ${
                          active
                            ? 'bg-white/20 text-white'
                            : s.level === 0
                              ? 'bg-blue-50 text-blue-700'
                              : 'bg-gray-100 text-gray-500'
                        }`}
                      >
                        {s.level === 0 ? '父级' : '子集'}
                      </span>
                    )}
                  </div>
                  <div
                    className={`text-[11px] mt-0.5 line-clamp-1 ${
                      active ? 'text-blue-100' : 'text-gray-400'
                    }`}
                  >
                    {s.description}
                  </div>
                  <div
                    className={`text-[11px] font-medium mt-1 ${
                      active ? 'text-white/90' : 'text-blue-600'
                    }`}
                  >
                    {count} 款型号
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      ) : (
        /* 4. 默认标签页模式 / 横向滚动模式 */
        <div
          role="tablist"
          className={
            mode === 'horizontal-scroll'
              ? 'flex gap-2 overflow-x-auto bg-white p-1.5 rounded-[14px] border border-gray-200/80 shadow-xs'
              : 'grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 bg-white p-1.5 rounded-[14px] border border-gray-200/80 shadow-xs'
          }
        >
          {allItems.map((s) => {
            const active = filters.seriesId === s.id;
            return (
              <button
                key={s.id}
                role="tab"
                aria-selected={active}
                onClick={() => selectSeries(s.id)}
                className={`flex flex-col items-center justify-center py-3 px-2 gap-1.5 rounded-[10px] border-2 transition-all flex-shrink-0 ${
                  mode === 'horizontal-scroll' ? 'min-w-[150px]' : ''
                } ${
                  active
                    ? 'text-white shadow-sm font-medium'
                    : 'border-transparent text-gray-700 hover:bg-gray-50 font-medium'
                }`}
                style={
                  active
                    ? { background: activeGradient, borderColor: config.style.seriesBorderColor }
                    : undefined
                }
              >
                <span className="text-xl leading-7">{s.icon}</span>
                <span className="text-xs leading-4 font-medium flex items-center gap-1">
                  {isHierarchical && !s.isAll && s.level === 1 && (
                    <span className={active ? 'text-white/75' : 'text-gray-400'}>└</span>
                  )}
                  <span>{s.name}</span>
                </span>
                {isHierarchical && !s.isAll && (
                  <span
                    className={`text-[10px] px-1.5 py-0.2 rounded ${
                      active
                        ? 'bg-white/20 text-white'
                        : s.level === 0
                          ? 'bg-blue-50 text-blue-600'
                          : 'bg-gray-100 text-gray-500'
                    }`}
                  >
                    {s.level === 0 ? '父级分类' : s.parentName ?? '子分类'}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Bottom Summary Strip (py-2.5 px-4 text-sm) */}
      <div className="bg-white/95 border border-blue-100 rounded-[10px] py-2.5 px-4 text-center text-sm leading-5 text-gray-600">
        <span className="mr-1.5">{activeItem.icon}</span>
        <strong className="text-blue-600 font-semibold">{activeItem.name}</strong>
        <span className="mx-2 text-gray-300">·</span>
        <span>{activeItem.description}</span>
      </div>
    </section>
  );
};
