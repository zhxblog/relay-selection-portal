import React, { useState } from 'react';
import {
  Factory,
  Zap,
  Car,
  Building2,
  HeartPulse,
  Home,
  Sun,
  TrainFront,
  Wifi,
  ShieldCheck,
  LayoutGrid,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { useSystemConfig } from '../../context/SystemConfigContext';
import { useCommerce } from '../../context/CommerceContext';

const ICON_MAP: Record<string, React.FC<{ className?: string }>> = {
  factory: Factory,
  zap: Zap,
  car: Car,
  building: Building2,
  'heart-pulse': HeartPulse,
  home: Home,
  sun: Sun,
  train: TrainFront,
  wifi: Wifi,
  'shield-check': ShieldCheck,
};

export const IndustrySelector: React.FC = () => {
  const { config } = useSystemConfig();
  const { products, filters, setFilters, setActiveMainView } = useCommerce();
  const [collapsed, setCollapsed] = useState(true);

  const enabledIndustries = config.industries.filter((i) => i.enabled);
  const mode = config.layout.industryDisplayMode;

  const activeGradient = `linear-gradient(135deg, ${config.style.industryGradient[0]}, ${config.style.industryGradient[1]}, ${config.style.industryGradient[2]})`;

  const selectIndustry = (id: string) => {
    setFilters((prev) => ({ ...prev, industryId: id }));
    setActiveMainView('catalog');
  };

  const countFor = (id: string) =>
    id === 'all' ? products.length : products.filter((p) => p.industries.includes(id)).length;

  const currentIndustryName =
    filters.industryId === 'all'
      ? null
      : enabledIndustries.find((i) => i.id === filters.industryId)?.name;

  return (
    <section className="rounded-[14px] border border-blue-100/90 bg-gradient-to-r from-blue-50/60 via-indigo-50/40 to-blue-50/50 p-4 transition-all">
      <div
        onClick={() => setCollapsed((v) => !v)}
        className="flex items-center justify-between cursor-pointer select-none"
      >
        <div className="flex items-center gap-3">
          <span className="text-xl leading-7" aria-hidden="true">🏢</span>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-semibold leading-6 text-gray-900">
                {config.copy.industrySectionTitle}
              </h2>
              {currentIndustryName && (
                <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-blue-600 text-white">
                  已选：{currentIndustryName}
                </span>
              )}
            </div>
            <p className="text-xs leading-4 text-gray-500 mt-0.5">
              {config.copy.industrySectionSubtitle}
            </p>
          </div>
        </div>
        <button
          type="button"
          className="flex items-center gap-1 text-sm font-medium text-gray-600 hover:text-blue-600 px-2.5 py-1 rounded-md"
        >
          <span>{collapsed ? '展开' : '收起'}</span>
          {collapsed ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
        </button>
      </div>

      {!collapsed && (
        <div className="mt-4 pt-4 border-t border-blue-100/70">
          {mode === 'dropdown' ? (
            <select
              value={filters.industryId}
              onChange={(e) => selectIndustry(e.target.value)}
              className="w-full max-w-md border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white focus:border-blue-500 outline-none"
            >
              <option value="all">全部行业 ({products.length}个产品)</option>
              {enabledIndustries.map((ind) => (
                <option key={ind.id} value={ind.id}>
                  {ind.name} - {ind.subtitle} ({countFor(ind.id)}个产品)
                </option>
              ))}
            </select>
          ) : mode === 'tabs' ? (
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => selectIndustry('all')}
                className={`px-4 py-2 rounded-full text-sm font-medium border transition-all ${
                  filters.industryId === 'all'
                    ? 'text-white shadow-sm'
                    : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
                }`}
                style={
                  filters.industryId === 'all'
                    ? { background: activeGradient, borderColor: config.style.industryBorderColor }
                    : undefined
                }
              >
                全部行业 ({products.length})
              </button>
              {enabledIndustries.map((ind) => {
                const active = filters.industryId === ind.id;
                return (
                  <button
                    key={ind.id}
                    onClick={() => selectIndustry(ind.id)}
                    className={`px-4 py-2 rounded-full text-sm font-medium border transition-all ${
                      active
                        ? 'text-white shadow-sm'
                        : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
                    }`}
                    style={
                      active
                        ? { background: activeGradient, borderColor: config.style.industryBorderColor }
                        : undefined
                    }
                  >
                    {ind.name} ({countFor(ind.id)})
                  </button>
                );
              })}
            </div>
          ) : (
            <div
              className={
                mode === 'horizontal-scroll'
                  ? 'flex gap-3 overflow-x-auto pb-2'
                  : mode === 'compact-grid'
                  ? 'grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3'
                  : 'grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3'
              }
            >
              <button
                onClick={() => selectIndustry('all')}
                className={`text-left rounded-[12px] border transition-all flex-shrink-0 ${
                  mode === 'horizontal-scroll' ? 'w-48' : ''
                } ${mode === 'compact-grid' ? 'p-3' : 'p-4'} ${
                  filters.industryId === 'all'
                    ? 'text-white shadow-md'
                    : 'bg-white border-gray-200 hover:border-blue-300'
                }`}
                style={
                  filters.industryId === 'all'
                    ? { background: activeGradient, borderColor: config.style.industryBorderColor }
                    : undefined
                }
              >
                <div className="flex items-center justify-between mb-2">
                  <LayoutGrid
                    className={`w-5 h-5 ${
                      filters.industryId === 'all' ? 'text-white' : 'text-blue-600'
                    }`}
                  />
                  <span
                    className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                      filters.industryId === 'all'
                        ? 'bg-white/20 text-white'
                        : 'bg-gray-100 text-gray-600'
                    }`}
                  >
                    全部产品
                  </span>
                </div>
                <div className="font-semibold text-sm">全部行业</div>
                {mode !== 'compact-grid' && (
                  <div
                    className={`text-xs mt-1 line-clamp-1 ${
                      filters.industryId === 'all' ? 'text-blue-100' : 'text-gray-500'
                    }`}
                  >
                    查看所有行业应用
                  </div>
                )}
              </button>

              {enabledIndustries.map((ind) => {
                const active = filters.industryId === ind.id;
                const Icon = ICON_MAP[ind.icon] ?? Factory;
                const count = countFor(ind.id);
                return (
                  <button
                    key={ind.id}
                    onClick={() => selectIndustry(ind.id)}
                    className={`text-left rounded-[12px] border transition-all flex-shrink-0 ${
                      mode === 'horizontal-scroll' ? 'w-48' : ''
                    } ${mode === 'compact-grid' ? 'p-3' : 'p-4'} ${
                      active
                        ? 'text-white shadow-md'
                        : 'bg-white border-gray-200 hover:border-blue-300'
                    }`}
                    style={
                      active
                        ? { background: activeGradient, borderColor: config.style.industryBorderColor }
                        : undefined
                    }
                  >
                    <div className="flex items-center justify-between mb-2">
                      <Icon className={`w-5 h-5 ${active ? 'text-white' : 'text-blue-600'}`} />
                      <span
                        className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                          active ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-600'
                        }`}
                      >
                        {count}个产品
                      </span>
                    </div>
                    <div className="font-semibold text-sm">{ind.name}</div>
                    {mode !== 'compact-grid' && (
                      <div
                        className={`text-xs mt-1 line-clamp-1 ${
                          active ? 'text-blue-100' : 'text-gray-500'
                        }`}
                      >
                        {ind.subtitle}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </section>
  );
};
