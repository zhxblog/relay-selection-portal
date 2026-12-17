import React, { useState } from 'react';
import {
  ChevronDown,
  LayoutGrid,
  List,
  Search,
  SlidersHorizontal,
  Sparkles,
  Heart,
  CheckCircle2,
  Star,
  Inbox,
  Check,
  Lightbulb,
  Eye,
  ArrowLeft,
  Monitor,
  Tablet,
  Smartphone,
  RotateCcw,
} from 'lucide-react';
import { SystemConfig } from '../../../types';
import { RELAY_PRODUCTS } from '../../../data/products';

interface Props {
  draft: SystemConfig;
  stepPreview?: boolean;
}

const SERIES_EMOJI: Record<string, string> = {
  all: '📦',
  power: '⚡',
  signal: '📡',
  ssr: '🔌',
  time: '⏱️',
  automotive: '🚗',
};

const PREVIEW_FILTERS = [
  { label: '线圈电压', options: ['5VDC', '12VDC', '24VDC'] },
  { label: '触点配置', options: ['SPST-NO', 'SPDT', 'DPDT'] },
  { label: '品牌', options: ['Omron', 'Hongfa', 'Panasonic'] },
];

const SHADOW_CLASSES = ['shadow-xs', 'shadow-none', 'shadow-sm', 'shadow-lg'];

const INDUSTRY_EMOJI_PREVIEW: Record<string, string> = {
  'industrial-automation': '🏭',
  'power-system': '⚡',
  automotive: '🚗',
  'smart-building': '🏢',
  medical: '🏥',
  'home-appliance': '🏠',
  'new-energy': '🔋',
  'rail-transit': '🚄',
  telecom: '📡',
  security: '🔒',
};

const WIZARD_STEPS_PREVIEW = [
  { num: 1, headerTitle: '步骤 1：行业场景', title: '应用场景', sub: '选择终端行业' },
  { num: 2, headerTitle: '步骤 2：工况参数', title: '工况参数', sub: '电压/电流/负载' },
  { num: 3, headerTitle: '步骤 3：性能要求', title: '性能要求', sub: '认证与品牌偏好' },
];

export const PortalPreviewPane: React.FC<Props> = ({ draft, stepPreview = false }) => {
  const [activeSeriesId, setActiveSeriesId] = useState('all');
  const [previewWizardStep, setPreviewWizardStep] = useState(1);
  const [simulateEmpty, setSimulateEmpty] = useState(false);
  const [viewport, setViewport] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [mobilePanelOpen, setMobilePanelOpen] = useState(false);

  const primary = draft.style.primaryColor || '#3b82f6';
  const isHero = draft.layout.headerMode === 'hero';
  const isTopFilter = draft.layout.defaultFilterLayout === 'top';
  const isCompactFilter = draft.layout.defaultFilterDisplayMode === 'compact';
  const viewMode = draft.layout.defaultViewMode;
  const isMobileVp = viewport === 'mobile';
  const isTabletVp = viewport === 'tablet';

  // Derive preview steps directly from draft.stepWizard.steps (config-driven!)
  const enabledWizardSteps = (draft.stepWizard.steps || []).filter((s) => s.enabled);
  const previewStepList =
    enabledWizardSteps.length > 0
      ? enabledWizardSteps.map((s, idx) => ({
          num: idx + 1,
          id: s.id,
          headerTitle: `步骤${idx + 1}：${s.title}`,
          title: s.title,
          sub: s.description,
          columns: (s.columns ?? (idx === 0 ? 3 : 2)) as 1 | 2 | 3,
          isResult: Boolean(s.isResult || s.id === 'step-result'),
        }))
      : WIZARD_STEPS_PREVIEW.map((s) => ({
          ...s,
          id: `fallback-${s.num}`,
          columns: (s.num === 1 ? 3 : 2) as 1 | 2 | 3,
          isResult: false,
        }));
  const safeWizardStep = Math.min(Math.max(previewWizardStep, 1), previewStepList.length);
  const currentPreviewStepObj = previewStepList[safeWizardStep - 1] ?? previewStepList[0];
  const isPreviewResultStep = Boolean(currentPreviewStepObj?.isResult);

  // Style visual details read directly from draft.style
  const shadowCls = SHADOW_CLASSES[draft.style.visualShadow] ?? 'shadow-xs';
  const parsedGap = parseInt(draft.style.visualGap || '14', 10);
  const safeGap = Number.isFinite(parsedGap) ? Math.min(Math.max(parsedGap, 6), 28) : 14;
  const parsedRadius = parseInt(draft.style.visualRadius || '12', 10);
  const safeRadius = Number.isFinite(parsedRadius)
    ? Math.min(Math.max(parsedRadius, 0), 24)
    : 12;
  const parsedTopOffset = parseInt(draft.style.headerTopOffset || '0', 10);
  const safeTopOffset = Number.isFinite(parsedTopOffset)
    ? Math.min(Math.max(parsedTopOffset, 0), 60)
    : 0;

  // Step layout config read directly from draft.stepWizard.layout
  const stepLayout = draft.stepWizard.layout;
  const exportCfg = draft.stepWizard.exportReport;

  const enabledSeries = draft.series.filter((s) => s.enabled);
  const seriesItems = [
    { id: 'all', name: '全部系列', description: '查看所有继电器产品' },
    ...enabledSeries,
  ];

  const filteredProducts =
    activeSeriesId === 'all'
      ? RELAY_PRODUCTS
      : RELAY_PRODUCTS.filter((p) => p.seriesId === activeSeriesId);

  const previewLimit = Math.min(Math.max(draft.layout.defaultPageSize || 6, 3), 9);
  const visibleProducts = filteredProducts.slice(0, previewLimit);

  const getProductImage = (idx: number) =>
    idx % 2 === 0 ? '/assets/relay-1.png' : '/assets/relay-2.png';

  const renderSeriesSelector = () => {
    const mode = draft.layout.seriesDisplayMode;
    if (mode === 'dropdown-tree') {
      return (
        <div className="flex items-center gap-2">
          <div className="inline-flex items-center justify-between gap-8 px-3 py-1.5 rounded-lg border border-gray-200 bg-white text-[11px] text-gray-700">
            <span>
              {SERIES_EMOJI[activeSeriesId] ?? '📦'}{' '}
              {seriesItems.find((s) => s.id === activeSeriesId)?.name ?? '全部系列'}（
              {filteredProducts.length}）
            </span>
            <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
          </div>
        </div>
      );
    }

    if (mode === 'horizontal-scroll') {
      return (
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
          {seriesItems.map((s) => {
            const active = s.id === activeSeriesId;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => setActiveSeriesId(s.id)}
                className="px-3 py-1.5 rounded-full border text-[11px] whitespace-nowrap transition-all flex items-center gap-1"
                style={
                  active
                    ? { backgroundColor: primary, borderColor: primary, color: '#fff', fontWeight: 600 }
                    : { backgroundColor: '#fff', borderColor: '#e5e7eb', color: '#4b5563' }
                }
              >
                <span>{SERIES_EMOJI[s.id] ?? '⚡'}</span>
                <span>{s.name}</span>
              </button>
            );
          })}
        </div>
      );
    }

    if (mode === 'icon-grid') {
      return (
        <div className="grid grid-cols-3 gap-2">
          {seriesItems.slice(0, 6).map((s) => {
            const active = s.id === activeSeriesId;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => setActiveSeriesId(s.id)}
                className="p-2 rounded-lg border text-left flex items-center gap-2 transition-all"
                style={
                  active
                    ? { backgroundColor: primary, borderColor: primary, color: '#fff' }
                    : { backgroundColor: '#fff', borderColor: '#e5e7eb', color: '#374151' }
                }
              >
                <span
                  className={`w-7 h-7 rounded-md flex items-center justify-center text-sm flex-shrink-0 ${
                    active ? 'bg-white/20' : 'bg-blue-50'
                  }`}
                >
                  {SERIES_EMOJI[s.id] ?? '⚡'}
                </span>
                <div className="min-w-0">
                  <div className="text-[11px] font-semibold truncate">{s.name}</div>
                  <div className={`text-[9px] truncate ${active ? 'text-white/80' : 'text-gray-400'}`}>
                    {s.description}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      );
    }

    return (
      <div className="grid grid-cols-6 gap-1.5 bg-white p-1 rounded-xl border border-gray-200/80">
        {seriesItems.slice(0, 6).map((s) => {
          const active = s.id === activeSeriesId;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => setActiveSeriesId(s.id)}
              className="flex flex-col items-center justify-center py-2 px-1 gap-1 rounded-lg transition-all"
              style={
                active
                  ? {
                      background: `linear-gradient(135deg, ${primary}, ${draft.style.seriesGradient[2]})`,
                      color: '#fff',
                    }
                  : { color: '#374151' }
              }
            >
              <span className="text-sm leading-none">{SERIES_EMOJI[s.id] ?? '⚡'}</span>
              <span className="text-[10px] font-medium truncate max-w-full">{s.name}</span>
            </button>
          );
        })}
      </div>
    );
  };

  const renderFilterBlock = () => {
    if (isTopFilter) {
      return (
        <div
          className={`bg-white border border-gray-200 p-2.5 flex flex-wrap items-center gap-3 ${shadowCls}`}
          style={{ borderRadius: `${safeRadius}px` }}
        >
          <div className="flex items-center gap-1 text-[11px] font-bold text-gray-800">
            <SlidersHorizontal className="w-3 h-3 text-gray-500" />
            <span>按产品参数筛选</span>
          </div>
          {PREVIEW_FILTERS.map((group, gIdx) => (
            <div key={group.label} className="flex items-center gap-1">
              <span className="text-[10px] text-gray-500">{group.label}:</span>
              {isCompactFilter ? (
                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded border border-gray-200 bg-gray-50 text-[10px] text-gray-600">
                  全部 <ChevronDown className="w-2.5 h-2.5 text-gray-400" />
                </span>
              ) : (
                <div className="flex items-center gap-1">
                  {group.options.map((opt, oIdx) => {
                    const selected = gIdx === 0 && oIdx === 1;
                    return (
                      <span
                        key={opt}
                        className="px-1.5 py-0.5 rounded border text-[10px]"
                        style={
                          selected
                            ? { borderColor: primary, color: primary, backgroundColor: `${primary}10` }
                            : { borderColor: '#e5e7eb', color: '#6b7280' }
                        }
                      >
                        {opt}
                      </span>
                    );
                  })}
                </div>
              )}
            </div>
          ))}
        </div>
      );
    }

    return (
      <div
        className={`w-[154px] flex-shrink-0 bg-white border border-gray-200 p-3 space-y-3 self-start ${shadowCls}`}
        style={{ borderRadius: `${safeRadius}px` }}
      >
        <div className="flex items-center justify-between pb-2 border-b border-gray-100">
          <span className="text-[11px] font-bold text-gray-800">按产品参数筛选</span>
          <span className="text-[10px] font-medium" style={{ color: primary }}>
            重置
          </span>
        </div>

        {PREVIEW_FILTERS.map((group, gIdx) => (
          <div key={group.label} className="space-y-1.5">
            <div className="text-[10px] font-semibold text-gray-700">{group.label}</div>
            {isCompactFilter ? (
              <div className="flex items-center justify-between px-2 py-1 rounded border border-gray-200 bg-gray-50 text-[10px] text-gray-500">
                <span>全部{group.label}</span>
                <ChevronDown className="w-3 h-3 text-gray-400" />
              </div>
            ) : (
              <div className="space-y-1">
                {group.options.map((opt, oIdx) => {
                  const selected = gIdx === 0 && oIdx === 1;
                  return (
                    <div
                      key={opt}
                      className="flex items-center justify-between text-[10px] text-gray-600"
                    >
                      <span className="flex items-center gap-1.5">
                        <span
                          className="w-3 h-3 rounded border flex items-center justify-center text-[8px] text-white"
                          style={
                            selected
                              ? { backgroundColor: primary, borderColor: primary }
                              : { borderColor: '#d1d5db' }
                          }
                        >
                          {selected ? '✓' : ''}
                        </span>
                        <span className={selected ? 'font-medium text-gray-900' : ''}>{opt}</span>
                      </span>
                      <span className="px-1 rounded bg-blue-50 text-[9px] text-blue-600">
                        {7 - oIdx * 2}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        ))}
      </div>
    );
  };

  const renderProducts = () => {
    if (viewMode === 'list') {
      return (
        <div className="space-y-2">
          {visibleProducts.slice(0, 5).map((p, idx) => (
            <div
              key={p.id}
              className={`bg-white border border-gray-200 p-2.5 flex items-center gap-3 ${shadowCls}`}
              style={{ borderRadius: `${safeRadius}px` }}
            >
              <div className="w-16 h-12 rounded-md bg-gray-50 border border-gray-100 p-1 flex items-center justify-center flex-shrink-0">
                <img src={getProductImage(idx)} alt={p.model} className="h-full object-contain" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-[12px] font-bold text-gray-900 truncate">{p.model}</span>
                  <span className="text-[10px] text-gray-400">{p.brand}</span>
                </div>
                <div className="text-[10px] text-gray-500 mt-0.5 truncate">
                  线圈 {p.coilVoltage} · 触点 {p.contactConfig} · 电流 {p.ratedCurrent}A · {p.mountType}
                </div>
              </div>
              <div className="text-right flex-shrink-0">
                <div className="text-[12px] font-bold" style={{ color: primary }}>
                  ¥{p.price}
                </div>
                <div className="text-[9px] text-emerald-600">库存有货</div>
              </div>
              <span
                className="px-2.5 py-1 rounded text-[10px] text-white font-medium flex-shrink-0"
                style={{ backgroundColor: primary }}
              >
                询价
              </span>
            </div>
          ))}
        </div>
      );
    }

    if (viewMode === 'table-standard' || viewMode === 'table-grouped') {
      return (
        <div
          className={`bg-white border border-gray-200 overflow-hidden ${shadowCls}`}
          style={{ borderRadius: `${safeRadius}px` }}
        >
          <table className="w-full text-left text-[10px]">
            <thead className="bg-gray-50 border-b border-gray-200 text-gray-500">
              <tr>
                <th className="py-2 px-2.5 font-medium">型号</th>
                <th className="py-2 px-2 font-medium">品牌</th>
                <th className="py-2 px-2 font-medium">线圈电压</th>
                <th className="py-2 px-2 font-medium">触点/电流</th>
                <th className="py-2 px-2 font-medium">参考价</th>
                <th className="py-2 px-2.5 font-medium text-right">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {visibleProducts.slice(0, 6).map((p) => (
                <tr key={p.id}>
                  <td className="py-2 px-2.5 font-bold text-gray-800">{p.model}</td>
                  <td className="py-2 px-2 text-gray-500">{p.brand}</td>
                  <td className="py-2 px-2 text-gray-600">{p.coilVoltage}</td>
                  <td className="py-2 px-2 text-gray-600">
                    {p.contactConfig} / {p.ratedCurrent}A
                  </td>
                  <td className="py-2 px-2 font-bold" style={{ color: primary }}>
                    ¥{p.price}
                  </td>
                  <td className="py-2 px-2.5 text-right">
                    <span
                      className="px-2 py-0.5 rounded border text-[9px] font-medium"
                      style={{ borderColor: `${primary}66`, color: primary }}
                    >
                      详情
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }

    const colsCls = viewMode === 'card' ? 'grid-cols-2' : 'grid-cols-3';
    return (
      <div className={`grid ${colsCls}`} style={{ gap: `${safeGap}px` }}>
        {visibleProducts.map((p, idx) => (
          <div
            key={p.id}
            className={`bg-white border border-gray-200/90 overflow-hidden flex flex-col justify-between ${shadowCls}`}
            style={{ borderRadius: `${safeRadius}px` }}
          >
            <div className="relative h-[92px] bg-[#f8fafc] border-b border-gray-100 flex items-center justify-center p-2">
              {p.recommended && (
                <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded-full bg-amber-500 text-white text-[9px] font-bold flex items-center gap-0.5">
                  <Star className="w-2.5 h-2.5 fill-white" /> 推荐
                </span>
              )}
              <span className="absolute bottom-1.5 right-1.5 w-5 h-5 rounded-full bg-white/90 border border-gray-200 flex items-center justify-center">
                <Heart
                  className={`w-2.5 h-2.5 ${
                    idx === 0 ? 'text-red-500 fill-red-500' : 'text-gray-400'
                  }`}
                />
              </span>
              <img src={getProductImage(idx)} alt={p.model} className="h-full object-contain" />
            </div>

            <div className="p-2.5 space-y-1.5">
              <div className="flex items-start justify-between gap-1">
                <div className="min-w-0">
                  <div className="text-[11px] font-bold text-gray-900 truncate">{p.model}</div>
                  <div className="text-[9px] text-gray-400">{p.brand}</div>
                </div>
                <div className="text-right flex-shrink-0">
                  <div className="text-[11px] font-bold" style={{ color: primary }}>
                    ¥{p.price}
                  </div>
                  <div className="text-[9px] text-emerald-600 flex items-center gap-0.5 justify-end">
                    <CheckCircle2 className="w-2.5 h-2.5" /> 有货
                  </div>
                </div>
              </div>

              <div className="space-y-0.5 pt-1 border-t border-gray-100 text-[9px] text-gray-500">
                <div className="flex justify-between">
                  <span>线圈电压:</span>
                  <span className="font-medium text-gray-800">{p.coilVoltage}</span>
                </div>
                <div className="flex justify-between">
                  <span>触点配置:</span>
                  <span className="font-medium text-gray-800">{p.contactConfig}</span>
                </div>
                <div className="flex justify-between">
                  <span>额定电流:</span>
                  <span className="font-medium text-gray-800">{p.ratedCurrent}A</span>
                </div>
              </div>
            </div>

            <div className="px-2.5 py-1.5 bg-gray-50/70 border-t border-gray-100 flex items-center justify-between gap-1.5">
              <span
                className="flex-1 text-center py-0.5 rounded text-[9px] text-white font-semibold"
                style={{ backgroundColor: primary }}
              >
                加入询价
              </span>
              <span className="px-2 py-0.5 rounded border border-gray-200 bg-white text-[9px] text-gray-600">
                对比
              </span>
              <span className="px-2 py-0.5 rounded border border-gray-200 bg-white text-[9px] text-gray-600">
                详情
              </span>
            </div>
          </div>
        ))}
      </div>
    );
  };

  // ================= STEP WIZARD LIVE PREVIEW RENDERERS =================
  const renderStepResultItems = (compactSidebar = false) => {
    const sample = simulateEmpty ? [] : RELAY_PRODUCTS.slice(0, compactSidebar ? 3 : 4);
    if (sample.length === 0) {
      return (
        <div className="py-6 px-3 text-center rounded-lg border border-dashed border-gray-200 bg-gray-50/70 space-y-1">
          <Inbox className="w-5 h-5 text-gray-300 mx-auto" />
          <div className="text-[10px] font-medium text-gray-500">暂无匹配产品（空态常驻面板）</div>
          <div className="text-[9px] text-gray-400">调整左侧条件后将在此实时显示推荐型号</div>
        </div>
      );
    }

    const cardStyle = stepLayout.resultCardStyle;

    if (cardStyle === '紧凑列表') {
      return (
        <div className="divide-y divide-gray-100 border border-gray-200 rounded-lg bg-white overflow-hidden">
          {sample.map((p) => (
            <div key={p.id} className="px-2.5 py-1.5 flex items-center justify-between gap-2 text-[10px]">
              <span className="font-bold text-gray-800 truncate">{p.model}</span>
              <span className="text-gray-400 truncate">
                {p.brand} · {p.coilVoltage} · {p.ratedCurrent}A
              </span>
              <span className="font-bold flex-shrink-0" style={{ color: primary }}>
                ¥{p.price}
              </span>
            </div>
          ))}
        </div>
      );
    }

    if (cardStyle === '产品卡片') {
      return (
        <div
          className={`grid ${compactSidebar ? 'grid-cols-1' : 'grid-cols-3'}`}
          style={{ gap: `${Math.min(safeGap, 12)}px` }}
        >
          {sample.slice(0, 3).map((p, idx) => (
            <div
              key={p.id}
              className={`border border-gray-200 bg-white overflow-hidden ${shadowCls}`}
              style={{ borderRadius: `${safeRadius}px` }}
            >
              <div className="h-14 bg-gray-50 flex items-center justify-center p-1.5 border-b border-gray-100">
                <img src={getProductImage(idx)} alt={p.model} className="h-full object-contain" />
              </div>
              <div className="p-2 space-y-0.5">
                <div className="text-[10px] font-bold text-gray-800 truncate">{p.model}</div>
                <div className="text-[9px] text-gray-400">
                  {p.coilVoltage} · {p.ratedCurrent}A
                </div>
                <div className="text-[10px] font-bold" style={{ color: primary }}>
                  ¥{p.price}
                </div>
              </div>
            </div>
          ))}
        </div>
      );
    }

    if (cardStyle === '对比视图') {
      return (
        <div className="border border-gray-200 rounded-lg bg-white overflow-hidden">
          <table className="w-full text-[9px] text-left">
            <thead className="bg-gray-50 border-b border-gray-200 text-gray-500">
              <tr>
                <th className="py-1.5 px-2">参数</th>
                {sample.slice(0, compactSidebar ? 2 : 3).map((p) => (
                  <th key={p.id} className="py-1.5 px-2 font-bold text-gray-800">
                    {p.model}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              <tr>
                <td className="py-1 px-2 text-gray-400">电压</td>
                {sample.slice(0, compactSidebar ? 2 : 3).map((p) => (
                  <td key={p.id} className="py-1 px-2 text-gray-700">{p.coilVoltage}</td>
                ))}
              </tr>
              <tr className="bg-amber-50/40">
                <td className="py-1 px-2 text-gray-400">电流</td>
                {sample.slice(0, compactSidebar ? 2 : 3).map((p) => (
                  <td key={p.id} className="py-1 px-2 font-medium text-gray-800">{p.ratedCurrent}A</td>
                ))}
              </tr>
              <tr>
                <td className="py-1 px-2 text-gray-400">单价</td>
                {sample.slice(0, compactSidebar ? 2 : 3).map((p) => (
                  <td key={p.id} className="py-1 px-2 font-bold" style={{ color: primary }}>
                    ¥{p.price}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      );
    }

    // Default: '详情横版'
    return (
      <div className="space-y-1.5">
        {sample.slice(0, 3).map((p, idx) => (
          <div
            key={p.id}
            className={`p-2 border border-gray-200 bg-white flex items-center gap-2.5 ${shadowCls}`}
            style={{ borderRadius: `${safeRadius}px` }}
          >
            <img
              src={getProductImage(idx)}
              alt={p.model}
              className="w-10 h-10 object-contain bg-gray-50 rounded p-0.5 border border-gray-100 flex-shrink-0"
            />
            <div className="min-w-0 flex-1">
              <div className="text-[10px] font-bold text-gray-800 truncate">{p.model}</div>
              <div className="text-[9px] text-gray-400 truncate">
                {p.brand} · {p.coilVoltage} · {p.contactConfig} · {p.ratedCurrent}A
              </div>
            </div>
            <div className="text-right flex-shrink-0">
              <div className="text-[10px] font-bold" style={{ color: primary }}>
                ¥{p.price}
              </div>
              <span
                className="inline-block mt-0.5 px-1.5 py-0.2 rounded text-[8px] text-white"
                style={{ backgroundColor: primary }}
              >
                详情
              </span>
            </div>
          </div>
        ))}
      </div>
    );
  };

  const renderHeaderRightStepIndicator = () => {
    if (stepLayout.singlePage) return null;
    if (isMobileVp) return null; // Mobile indicator rendered via responsive strategy below
    if (stepLayout.indicatorStyle === '纵向步骤' || stepLayout.indicatorStyle === '页签') {
      return null;
    }

    // 进度条 (1:1 Screenshot 1/2/3)
    if (stepLayout.indicatorStyle === '进度条') {
      const pct = Math.round((safeWizardStep / previewStepList.length) * 100);
      return (
        <div className="w-[140px] flex-shrink-0">
          <div className="flex items-center justify-between text-[9px] mb-1">
            <span className="font-medium text-gray-700 truncate">{currentPreviewStepObj.title}</span>
            <span className="text-gray-400 shrink-0 ml-1">
              步骤{safeWizardStep}/{previewStepList.length}
            </span>
          </div>
          <div className="h-1.5 rounded-full bg-gray-100 overflow-hidden">
            <div
              className="h-full rounded-full transition-all"
              style={{ width: `${pct}%`, backgroundColor: primary }}
            />
          </div>
        </div>
      );
    }

    // 数字 (1:1 Screenshots 4~7 with outer active halo)
    return (
      <div className="flex items-start flex-shrink-0">
        {previewStepList.map((st, idx) => {
          const isCompleted = safeWizardStep > st.num;
          const isActive = safeWizardStep === st.num;
          return (
            <React.Fragment key={st.id}>
              <button
                type="button"
                onClick={() => setPreviewWizardStep(st.num)}
                className="flex flex-col items-center gap-1 min-w-[38px]"
              >
                <span
                  className="w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-bold transition-all"
                  style={
                    isCompleted
                      ? { backgroundColor: '#10b981', color: '#fff' }
                      : isActive
                      ? {
                          backgroundColor: primary,
                          color: '#fff',
                          boxShadow: `0 0 0 3px ${primary}26`,
                        }
                      : { backgroundColor: '#f3f4f6', color: '#9ca3af' }
                  }
                >
                  {isCompleted ? <Check className="w-2.5 h-2.5 stroke-[2.5]" /> : st.num}
                </span>
                <span
                  className="text-[8px] font-medium whitespace-nowrap max-w-[52px] truncate"
                  style={
                    isCompleted
                      ? { color: '#10b981' }
                      : isActive
                      ? { color: primary }
                      : { color: '#9ca3af' }
                  }
                >
                  {st.title}
                </span>
              </button>
              {idx < previewStepList.length - 1 && (
                <div
                  className="w-5 h-[1px] mt-2.5 mx-0.5"
                  style={{ backgroundColor: safeWizardStep > st.num ? '#10b981' : '#e5e7eb' }}
                />
              )}
            </React.Fragment>
          );
        })}
      </div>
    );
  };

  const renderMobileResponsiveIndicator = () => {
    if (!isMobileVp || stepLayout.singlePage) return null;
    const mode = stepLayout.responsive.mobileIndicatorMode;
    if (mode === 'dropdown') {
      return (
        <div className="px-3 py-2 border-b border-gray-100 bg-gray-50/50">
          <select
            value={safeWizardStep}
            onChange={(e) => setPreviewWizardStep(Number(e.target.value))}
            className="w-full h-7 px-2 rounded-md border border-gray-200 bg-white text-[10px] font-medium text-gray-800"
          >
            {previewStepList.map((st) => (
              <option key={st.id} value={st.num}>
                步骤 {st.num}/{previewStepList.length}：{st.title}
              </option>
            ))}
          </select>
        </div>
      );
    }
    if (mode === 'scroll-tabs') {
      return (
        <div className="px-3 bg-white border-b border-gray-100 flex items-center gap-3 overflow-x-auto">
          {previewStepList.map((st) => {
            const active = safeWizardStep === st.num;
            return (
              <button
                key={st.id}
                type="button"
                onClick={() => setPreviewWizardStep(st.num)}
                className="py-2 text-[10px] font-semibold border-b-2 whitespace-nowrap shrink-0"
                style={{
                  borderBottomColor: active ? primary : 'transparent',
                  color: active ? primary : '#6b7280',
                }}
              >
                {st.num} {st.title}
              </button>
            );
          })}
        </div>
      );
    }
    // Default: 'progress-bar'
    const pct = Math.round((safeWizardStep / previewStepList.length) * 100);
    return (
      <div className="px-3 py-2 bg-gray-50/60 border-b border-gray-100 space-y-1">
        <div className="flex items-center justify-between text-[9px]">
          <span className="font-semibold text-gray-700">{currentPreviewStepObj.title}</span>
          <span className="text-gray-400">
            步骤{safeWizardStep}/{previewStepList.length}
          </span>
        </div>
        <div className="h-1.5 rounded-full bg-gray-200/80 overflow-hidden">
          <div
            className="h-full rounded-full transition-all"
            style={{ width: `${pct}%`, backgroundColor: primary }}
          />
        </div>
      </div>
    );
  };

  const getEffectiveGridCols = (stepCols: 1 | 2 | 3, isCardGrid = false) => {
    if (isMobileVp) return isCardGrid ? stepLayout.responsive.mobileCardColumns : 1;
    if (isTabletVp) return Math.min(stepCols, stepLayout.responsive.tabletMaxColumns);
    return stepCols;
  };

  const renderPreviewResultStepSummary = () => {
    const regularSteps = previewStepList.filter((s) => !s.isResult);
    const firstStep = regularSteps[0];
    const restSteps = regularSteps.slice(1);
    return (
      <div className="space-y-2.5">
        {/* Step 1 Highlighted Primary Group Card (1:1 Screenshots 3, 7, 9) */}
        <div
          className="overflow-hidden bg-white"
          style={{
            borderRadius: `${Math.max(safeRadius - 2, 6)}px`,
            border: `1.5px solid ${primary}`,
          }}
        >
          <div
            className="px-3 py-1.5 text-[10px] font-semibold text-white"
            style={{ backgroundColor: primary }}
          >
            {firstStep?.title ?? '选择行业场景'}
          </div>
          <div className="p-2.5 space-y-1.5 text-[10px]">
            <div className="flex items-center justify-between gap-2">
              <span className="text-gray-500">应用场景</span>
              <span className="font-medium text-gray-900">🏭 工业自动化</span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-gray-500">推荐策略</span>
              <span className="text-gray-800">PLC控制 / 高可靠性</span>
            </div>
          </div>
        </div>

        {/* Remaining Step Summary Cards */}
        {restSteps.map((st, idx) => (
          <div
            key={st.id}
            className="overflow-hidden border border-gray-200/80 bg-white"
            style={{ borderRadius: `${Math.max(safeRadius - 2, 6)}px` }}
          >
            <div className="px-3 py-1.5 bg-gray-50 border-b border-gray-100 text-[10px] font-medium text-gray-600">
              {st.title}
            </div>
            <div className="p-2.5 space-y-1 text-[10px]">
              {idx === 0 ? (
                <>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-500">控制电压</span>
                    <span className="text-gray-800">24VDC</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-500">负载电流</span>
                    <span className="text-gray-800">8A（阻性负载）</span>
                  </div>
                </>
              ) : (
                <>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-500">安全认证</span>
                    <span className="text-gray-800">UL / RoHS</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-500">品牌偏好</span>
                    <span className="text-gray-800">不限品牌</span>
                  </div>
                </>
              )}
            </div>
          </div>
        ))}
      </div>
    );
  };

  const renderWizardFormBlocks = () => {
    if (!stepLayout.singlePage && isPreviewResultStep) {
      return renderPreviewResultStepSummary();
    }

    const regularSteps = previewStepList.filter((s) => !s.isResult);
    const activeRegularIdx = regularSteps.findIndex((s) => s.num === safeWizardStep);
    const showStep1 = stepLayout.singlePage || activeRegularIdx === 0;
    const showStep2 = stepLayout.singlePage || activeRegularIdx === 1;
    const showStep3 = stepLayout.singlePage || activeRegularIdx >= 2;

    const step1Cols = getEffectiveGridCols(regularSteps[0]?.columns ?? 3, true);
    const step2Cols = getEffectiveGridCols(regularSteps[1]?.columns ?? 2, false);

    return (
      <div className="space-y-3">
        {showStep1 && (
          <div className="space-y-2.5">
            <div className="text-[10px] text-gray-500">
              {stepLayout.singlePage ? `1. ${regularSteps[0]?.title ?? '行业场景'} — ` : ''}
              {regularSteps[0]?.sub || '请根据您的实际使用环境，选择最接近的应用场景。'}
            </div>
            <div
              className="grid"
              style={{
                gridTemplateColumns: `repeat(${step1Cols}, minmax(0, 1fr))`,
                gap: `${Math.min(safeGap, 10)}px`,
              }}
            >
              {draft.industries.slice(0, isMobileVp ? 4 : 6).map((ind, idx) => (
                <div
                  key={ind.id}
                  className="relative p-2.5 border text-left transition-all"
                  style={{
                    borderRadius: `${Math.max(safeRadius - 2, 4)}px`,
                    borderWidth: idx === 0 ? '1.5px' : '1px',
                    ...(idx === 0
                      ? { borderColor: primary, backgroundColor: `${primary}0d` }
                      : { borderColor: '#e5e7eb', backgroundColor: '#ffffff' }),
                  }}
                >
                  {idx === 0 && (
                    <span
                      className="absolute top-1.5 right-1.5 w-3.5 h-3.5 rounded-full flex items-center justify-center text-white"
                      style={{ backgroundColor: primary }}
                    >
                      <Check className="w-2 h-2 stroke-[3]" />
                    </span>
                  )}
                  <div className="text-xs leading-none mb-1">
                    {INDUSTRY_EMOJI_PREVIEW[ind.id] ?? '⚙️'}
                  </div>
                  <div
                    className="text-[10px] font-bold truncate"
                    style={idx === 0 ? { color: primary } : { color: '#1f2937' }}
                  >
                    {ind.name}
                  </div>
                  <div className="text-[8px] text-gray-400 mt-0.5 line-clamp-1">{ind.subtitle}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {showStep2 && (
          <div className="space-y-2.5 pt-1">
            <div className="text-[10px] text-gray-500">
              {stepLayout.singlePage ? `2. ${regularSteps[1]?.title ?? '工况参数'} — ` : ''}
              {regularSteps[1]?.sub || '填写继电器实际工况参数，系统将据此计算推荐规格与安全余量。'}
            </div>
            <div
              className="grid"
              style={{
                gridTemplateColumns: `repeat(${step2Cols}, minmax(0, 1fr))`,
                gap: `${Math.min(safeGap, 10)}px`,
              }}
            >
              {[
                ['控制电压', '24VDC', 'V'],
                ['负载电流', '8', 'A'],
                ['负载性质', '阻性负载', ''],
                ['环境温度', '40（可选）', '°C'],
              ].map(([label, placeholder, unit]) => (
                <div key={label} className="space-y-1">
                  <div className="text-[9px] text-gray-600">
                    {label} <span className="text-red-500">*</span>
                  </div>
                  <div className="px-2.5 py-1.5 rounded-md border border-gray-200 bg-white flex items-center justify-between text-[9px] text-gray-500">
                    <span className="truncate">{placeholder}</span>
                    {unit ? <span className="text-gray-400">{unit}</span> : <ChevronDown className="w-3 h-3 text-gray-400" />}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {showStep3 && (
          <div className="space-y-2 pt-1">
            <div className="text-[10px] text-gray-500">
              {stepLayout.singlePage ? `3. ${regularSteps[2]?.title ?? '性能要求'} — ` : ''}
              {regularSteps[2]?.sub || '选择所需安全认证与品牌偏好，生成最终选型推荐清单。'}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {['UL', 'CE', 'RoHS', '不限品牌'].map((tag, i) => (
                <span
                  key={tag}
                  className="px-2.5 py-1 rounded-md border text-[10px] font-medium"
                  style={
                    i < 2
                      ? { backgroundColor: primary, borderColor: primary, color: '#fff' }
                      : { backgroundColor: '#fff', borderColor: '#e5e7eb', color: '#4b5563' }
                  }
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  };

  const renderStepWizardPreview = () => {
    const isMinimal = stepLayout.stepStyle === '极简模式';
    const isEmbedded = stepLayout.stepStyle === '内嵌模式';
    const isFullscreen = stepLayout.stepStyle === '全屏向导';
    const isVerticalSteps =
      !isMobileVp && !stepLayout.singlePage && stepLayout.indicatorStyle === '纵向步骤';
    const isTabSteps =
      !isMobileVp && !stepLayout.singlePage && stepLayout.indicatorStyle === '页签';
    const showDesktopRightPanel =
      !isMobileVp &&
      !isTabletVp &&
      stepLayout.realtimePanel &&
      (!simulateEmpty || stepLayout.showEmptyPanel);
    const showMobilePanel =
      (isMobileVp || isTabletVp) &&
      stepLayout.realtimePanel &&
      stepLayout.responsive.mobilePanelMode !== 'hidden' &&
      (!simulateEmpty || stepLayout.showEmptyPanel);
    const isStepOnlyMode = draft.stepWizard.mode === 'step-only';
    const compactBanner = isMobileVp && stepLayout.responsive.mobileCompactBanner;

    return (
      <div className="space-y-2.5">
        {/* Top Clean Back Link (hidden in step-only mode or fullscreen banner mode) */}
        {(!isStepOnlyMode || stepLayout.realtimePanel) && !isFullscreen && (
          <div className="flex items-center justify-between text-[10px] text-gray-400">
            {!isStepOnlyMode ? (
              <span className="inline-flex items-center gap-1">
                <ArrowLeft className="w-3 h-3" /> 返回产品列表
              </span>
            ) : (
              <span className="text-[9px] text-gray-400">仅分步筛选模式</span>
            )}
            <button
              type="button"
              onClick={() => setSimulateEmpty((v) => !v)}
              className="text-[9px] text-blue-600 hover:underline"
            >
              {simulateEmpty ? '恢复有匹配数据' : '模拟 0 匹配'}
            </button>
          </div>
        )}

        {/* Mobile/Tablet Top-Collapse Panel Variant */}
        {showMobilePanel && stepLayout.responsive.mobilePanelMode === 'top-collapse' && (
          <div
            className="bg-white border border-gray-200 overflow-hidden"
            style={{ borderRadius: `${Math.max(safeRadius - 2, 6)}px` }}
          >
            <button
              type="button"
              onClick={() => setMobilePanelOpen((v) => !v)}
              className="w-full px-3 py-2 text-white flex items-center justify-between text-[10px] font-semibold"
              style={{ backgroundColor: primary }}
            >
              <span>选型条件 · 匹配 {simulateEmpty ? 0 : RELAY_PRODUCTS.length} 款</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform ${mobilePanelOpen ? 'rotate-180' : ''}`}
              />
            </button>
            {mobilePanelOpen && (
              <div className="p-2.5 text-[9px] text-gray-600 space-y-1">
                {simulateEmpty ? (
                  <div className="text-center text-gray-400 py-2">暂无条件</div>
                ) : (
                  <span className="inline-block px-1.5 py-0.5 rounded bg-[#fffbeb] border border-[#fde68a] text-[#b45309]">
                    应用场景：工业自动化
                  </span>
                )}
              </div>
            )}
          </div>
        )}

        {/* Outer Split: Left Main Card + Optional Detached Floating Card (Desktop only) */}
        <div
          className={showDesktopRightPanel ? 'flex items-start' : 'block'}
          style={showDesktopRightPanel ? { gap: `${Math.min(safeGap, 14)}px` } : undefined}
        >
          {/* Main Wizard Card */}
          <div
            className={`flex-1 min-w-0 bg-white overflow-hidden transition-all ${
              isMinimal
                ? 'border border-gray-100 shadow-none'
                : isFullscreen
                ? `border border-gray-200/80 ${shadowCls}`
                : isEmbedded
                ? `bg-slate-50/30 border border-gray-200 ${shadowCls}`
                : `border border-gray-200/90 ${shadowCls}`
            }`}
            style={{
              borderRadius: `${safeRadius}px`,
            }}
          >
            {/* Fullscreen Brand Banner (1:1 Screenshots 8 & 9: Solid Theme Banner + 重新选型) */}
            {isFullscreen && (
              <div
                className={`text-white flex items-center justify-between gap-2 ${
                  compactBanner ? 'px-3.5 py-3' : 'px-5 py-4'
                }`}
                style={{ backgroundColor: primary }}
              >
                <div className="min-w-0">
                  <div
                    className={`font-bold truncate ${
                      compactBanner ? 'text-[14px]' : 'text-[17px]'
                    }`}
                  >
                    {draft.copy.systemTitle}
                  </div>
                  <div
                    className={`text-white/85 truncate mt-0.5 ${
                      compactBanner ? 'text-[9px]' : 'text-[10px]'
                    }`}
                  >
                    {draft.copy.systemSubtitle}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setPreviewWizardStep(1)}
                  className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded border border-white/60 hover:bg-white/15 text-[10px] font-medium text-white transition-colors"
                >
                  <RotateCcw className="w-2.5 h-2.5" />
                  {!compactBanner && <span>重新选型</span>}
                </button>
              </div>
            )}

            {/* Step Header Row (Left Step Title + Right Inline Indicator for 数字/进度条) */}
            <div
              className={`px-4 py-3 border-b flex items-center justify-between gap-3 ${
                isEmbedded ? 'bg-slate-50/90 border-gray-200' : 'bg-white border-gray-100'
              }`}
            >
              <div className="flex items-start gap-2 min-w-0">
                {!isFullscreen && (
                  <span
                    className="w-5 h-5 rounded-full flex items-center justify-center text-white flex-shrink-0 mt-0.5"
                    style={{ backgroundColor: primary }}
                  >
                    <Sparkles className="w-3 h-3" />
                  </span>
                )}
                <div className="min-w-0">
                  <div className="text-[12px] font-bold truncate text-gray-900">
                    {stepLayout.singlePage
                      ? '继电器智能选型（单页全部条件）'
                      : currentPreviewStepObj.headerTitle}
                  </div>
                  {!isPreviewResultStep && (
                    <div className="text-[9px] text-gray-400 truncate mt-0.5">
                      {stepLayout.singlePage
                        ? `单页全展 · ${stepLayout.stepStyle}`
                        : currentPreviewStepObj.sub || `第 ${safeWizardStep} 步，共 ${previewStepList.length} 步`}
                    </div>
                  )}
                </div>
              </div>
              {renderHeaderRightStepIndicator()}
            </div>

            {/* Mobile Responsive Step Indicator (when viewport === 'mobile') */}
            {renderMobileResponsiveIndicator()}

            {/* Desktop/Tablet Horizontal Tab Indicator Strip (1:1 Screenshots 8 & 9) */}
            {isTabSteps && (
              <div className="px-4 bg-white border-b border-gray-100 flex items-center gap-5 overflow-x-auto">
                {previewStepList.map((st) => {
                  const active = safeWizardStep === st.num;
                  return (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => setPreviewWizardStep(st.num)}
                      className="py-2.5 text-[10px] font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0"
                      style={{
                        borderBottomColor: active ? primary : 'transparent',
                        color: active ? primary : '#6b7280',
                      }}
                    >
                      {st.num} {st.title}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Wizard Body */}
            <div className={isVerticalSteps ? 'flex items-stretch' : 'block'}>
              {isVerticalSteps && (
                <div className="w-24 flex-shrink-0 border-r border-gray-100 bg-gray-50/50 p-2.5 space-y-1.5">
                  {previewStepList.map((st) => {
                    const isCompleted = safeWizardStep > st.num;
                    const active = safeWizardStep === st.num;
                    return (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => setPreviewWizardStep(st.num)}
                        className="w-full text-left flex items-center gap-1.5 py-1 text-[9px]"
                      >
                        <span
                          className="w-4 h-4 rounded-full flex items-center justify-center text-[8px] font-bold flex-shrink-0"
                          style={
                            isCompleted
                              ? { backgroundColor: '#10b981', color: '#fff' }
                              : active
                              ? { backgroundColor: primary, color: '#fff' }
                              : { backgroundColor: '#e5e7eb', color: '#6b7280' }
                          }
                        >
                          {isCompleted ? <Check className="w-2.5 h-2.5" /> : st.num}
                        </span>
                        <span
                          className="font-semibold truncate"
                          style={active ? { color: primary } : { color: '#6b7280' }}
                        >
                          {st.title}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              <div className="flex-1 min-w-0 p-4 space-y-3">
                {renderWizardFormBlocks()}
              </div>
            </div>

            {/* Bottom Action Bar (1:1 Screenshots 1~9 + Sticky Mobile Bar indicator) */}
            <div
              className={`border-t border-gray-100 px-4 py-2.5 flex items-center justify-between ${
                isMobileVp && stepLayout.responsive.mobileStickyFooter
                  ? 'bg-white/95 backdrop-blur-xs shadow-[0_-2px_8px_rgba(0,0,0,0.05)]'
                  : 'bg-white'
              }`}
            >
              {isPreviewResultStep ? (
                <>
                  <button
                    type="button"
                    onClick={() => setPreviewWizardStep(Math.max(1, safeWizardStep - 1))}
                    className="px-3 py-1 rounded-md border border-gray-200 text-[10px] font-medium text-gray-700"
                  >
                    修改参数
                  </button>
                  <button
                    type="button"
                    className="px-3.5 py-1 rounded-md text-[10px] text-white font-semibold"
                    style={{ backgroundColor: primary }}
                  >
                    导出报告
                  </button>
                </>
              ) : (
                <>
                  {!stepLayout.singlePage && safeWizardStep > 1 ? (
                    <button
                      type="button"
                      onClick={() => setPreviewWizardStep((s) => Math.max(1, s - 1))}
                      className="px-3 py-1 rounded-md border border-gray-200 text-[10px] text-gray-600"
                    >
                      上一步
                    </button>
                  ) : !isStepOnlyMode ? (
                    <span className="px-3 py-1 rounded-md border border-gray-200 text-[10px] text-gray-400">
                      上一步
                    </span>
                  ) : (
                    <span className="text-[9px] text-gray-400">仅分步筛选</span>
                  )}

                  <button
                    type="button"
                    onClick={() =>
                      !stepLayout.singlePage &&
                      setPreviewWizardStep((s) => (s >= previewStepList.length ? 1 : s + 1))
                    }
                    className="px-3.5 py-1 rounded-md text-[10px] text-white font-semibold"
                    style={{ backgroundColor: primary }}
                  >
                    {stepLayout.singlePage
                      ? '完成选型'
                      : safeWizardStep === previewStepList.length - 1
                      ? '完成选型'
                      : '下一步'}
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Detached Floating Right Panel (Desktop only — 1:1 Screenshots 1~3) */}
          {!isMobileVp &&
            !isTabletVp &&
            stepLayout.realtimePanel &&
            (showDesktopRightPanel ? (
              <div
                className={`w-[200px] flex-shrink-0 bg-white border border-gray-200/90 overflow-hidden ${shadowCls}`}
                style={{ borderRadius: `${safeRadius}px` }}
              >
                <div
                  className="px-3 py-2 text-white flex items-center justify-between text-[10px] font-bold"
                  style={{ backgroundColor: primary }}
                >
                  <span>选型条件</span>
                  <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-white/20 font-medium">
                    {simulateEmpty ? 0 : RELAY_PRODUCTS.length}款
                  </span>
                </div>
                {simulateEmpty ? (
                  <div className="py-6 px-3 text-center text-[10px] text-gray-400 space-y-1">
                    <Inbox className="w-5 h-5 mx-auto text-gray-300" />
                    <div>暂无条件</div>
                  </div>
                ) : (
                  <>
                    <div className="p-2.5 space-y-1.5 border-b border-gray-100">
                      <div className="text-[9px] text-gray-400">应用场景</div>
                      <span className="inline-block px-1.5 py-0.5 rounded text-[9px] font-medium bg-[#fffbeb] border border-[#fde68a] text-[#b45309]">
                        工业自动化
                      </span>
                    </div>
                    <div className="p-2.5 space-y-2 bg-gray-50/40">
                      <div className="text-[9px] font-semibold text-gray-600">
                        实时匹配（{stepLayout.resultCardStyle}）
                      </div>
                      {renderStepResultItems(true)}
                    </div>
                  </>
                )}
              </div>
            ) : (
              <div className="w-[170px] flex-shrink-0 p-3 rounded-xl border border-dashed border-gray-200 text-center text-[9px] text-gray-400 space-y-1">
                <div>空态已自动隐藏面板</div>
                <button
                  type="button"
                  onClick={() => setSimulateEmpty(false)}
                  className="text-blue-600 hover:underline"
                >
                  恢复有数据状态
                </button>
              </div>
            ))}
        </div>

        {/* Result Step Below-Card Matched Products List (1:1 Screenshot 3, controlled by showResultProductList) */}
        {(isPreviewResultStep || stepLayout.singlePage) && stepLayout.showResultProductList && (
          <div className="space-y-2 pt-1">
            <div className="flex items-center justify-between text-[10px] text-gray-500">
              <span>
                找到{' '}
                <strong style={{ color: primary }}>
                  {simulateEmpty ? 0 : RELAY_PRODUCTS.length}
                </strong>{' '}
                个符合条件的产品
              </span>
              <span className="text-[9px] text-gray-400">
                结果样式：{stepLayout.resultCardStyle}
              </span>
            </div>
            {simulateEmpty ? (
              <div
                className="bg-white border border-gray-200/80 py-6 text-center space-y-1"
                style={{ borderRadius: `${safeRadius}px` }}
              >
                <div className="w-8 h-8 rounded-full bg-gray-50 border border-gray-100 flex items-center justify-center mx-auto">
                  <Search className="w-4 h-4" style={{ color: primary }} />
                </div>
                <div className="text-[11px] font-semibold text-gray-700">未找到匹配的产品</div>
                <div className="text-[9px] text-gray-400">当前筛选条件过于严格，请修改筛选条件</div>
              </div>
            ) : (
              renderStepResultItems(false)
            )}
          </div>
        )}

        {/* Mobile/Tablet Bottom-Drawer Trigger Bar */}
        {showMobilePanel && stepLayout.responsive.mobilePanelMode === 'bottom-drawer' && (
          <div
            className="px-3 py-2 text-white flex items-center justify-between text-[10px] font-medium shadow-md"
            style={{ backgroundColor: primary, borderRadius: `${Math.max(safeRadius - 2, 6)}px` }}
          >
            <span>选型条件（已选 1 项 · 匹配 {simulateEmpty ? 0 : RELAY_PRODUCTS.length} 款）</span>
            <span className="underline text-[9px]">展开查看 ↑</span>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="sticky top-4 space-y-2">
      {/* Top Status Label + Multi-Viewport Responsive Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-0.5">
        <div className="flex items-center gap-2 text-[11px] text-gray-500 font-medium">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block" />
          <span>1:1 前台实时预览</span>
          <span
            className="px-2 py-0.5 rounded-full text-[10px] font-semibold"
            style={{ backgroundColor: `${primary}14`, color: primary }}
          >
            {stepPreview ? '分步选型' : '产品智能选型'}
          </span>
        </div>

        {/* PC / Tablet / Mobile Viewport Switcher */}
        <div className="flex items-center gap-1 p-0.5 rounded-lg bg-gray-100 border border-gray-200/80">
          {([
            ['desktop', 'PC', Monitor],
            ['tablet', '平板', Tablet],
            ['mobile', '手机', Smartphone],
          ] as const).map(([id, label, Icon]) => {
            const active = viewport === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setViewport(id)}
                className={`px-2 py-1 rounded-md text-[10px] font-medium flex items-center gap-1 transition-all ${
                  active
                    ? 'bg-white text-gray-900 shadow-2xs'
                    : 'text-gray-500 hover:text-gray-800'
                }`}
              >
                <Icon className="w-3 h-3" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Realistic B2C Frontend Frame (Adapts cleanly to PC / Tablet / Mobile preview) */}
      <div
        className={`relative mx-auto overflow-hidden shadow-sm transition-all duration-300 ${
          isMobileVp
            ? 'max-w-[360px] rounded-[24px] border-[4px] border-gray-800/90'
            : isTabletVp
            ? 'max-w-[600px] rounded-2xl border-2 border-gray-300'
            : 'w-full rounded-xl border border-gray-200'
        }`}
        style={{ backgroundColor: draft.style.pageBgColor || '#ffffff' }}
      >
        {/* Background Image Overlay when pageBgMode === 'image' */}
        {draft.style.pageBgMode === 'image' && draft.style.pageBgImageUrl && (
          <div
            className="absolute inset-0 bg-cover bg-center pointer-events-none"
            style={{
              backgroundImage: `url(${draft.style.pageBgImageUrl})`,
              opacity: (draft.style.heroBgOpacity ?? 50) / 100,
            }}
          />
        )}

        <div className="relative z-[1]">
          {/* Mini Floating Category Dock Preview when shared 品类开关 is ON */}
          {draft.featureFlags.enableFloatingCategoryDock && (
            <div className="absolute left-1.5 top-40 z-10 px-1 py-2 rounded-md bg-white/95 border border-gray-200 shadow-sm flex flex-col items-center gap-1">
              <span
                className="w-4 h-4 rounded flex items-center justify-center text-white"
                style={{ backgroundColor: primary }}
              >
                <LayoutGrid className="w-2.5 h-2.5" />
              </span>
              <span className="text-[8px] text-gray-600 font-medium [writing-mode:vertical-rl]">
                品类
              </span>
            </div>
          )}

          {/* 1. Optional Top Demo Site Navbar */}
          {draft.style.showSiteHeaderFooter && (
            <div className="h-7 bg-white border-b border-gray-200 px-4 flex items-center justify-between text-[10px] text-gray-600">
              <div className="flex items-center gap-1.5 font-bold text-gray-800">
                <span className="w-4 h-4 rounded bg-red-600 text-white text-[9px] flex items-center justify-center">
                  M
                </span>
                <span>{draft.copy.companyDemoName}</span>
              </div>
              <div className="flex items-center gap-3 text-[9px] text-gray-500">
                {draft.copy.demoNavItems.slice(0, 4).map((item) => (
                  <span key={item}>{item}</span>
                ))}
              </div>
            </div>
          )}

          {/* 2. Real Platform Header */}
          <div
            className={`px-4 py-3 flex items-center justify-between gap-3 border-b ${
              isHero ? 'text-white border-transparent' : 'bg-white text-gray-900 border-gray-200'
            }`}
            style={
              isHero
                ? {
                    background: `linear-gradient(135deg, ${primary}, ${draft.style.heroGradient[1]}, ${draft.style.heroGradient[2]})`,
                  }
                : undefined
            }
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <img
                src="/assets/logo.png"
                alt="Logo"
                className={`h-6 object-contain ${isHero ? 'brightness-0 invert' : ''}`}
              />
              <div className="min-w-0">
                <div
                  className="text-[13px] font-bold leading-tight truncate"
                  style={!isHero ? { color: primary } : undefined}
                >
                  {draft.copy.systemTitle}
                </div>
                <div className={`text-[9px] truncate ${isHero ? 'text-white/80' : 'text-gray-400'}`}>
                  {draft.copy.systemSubtitle}
                </div>
              </div>
            </div>

            <div
              className={`w-40 h-7 rounded-md px-2.5 flex items-center gap-1.5 text-[10px] ${
                isHero
                  ? 'bg-white/15 border border-white/25 text-white/80'
                  : 'bg-gray-50 border border-gray-200 text-gray-400'
              }`}
            >
              <Search className="w-3 h-3 flex-shrink-0" />
              <span className="truncate">{draft.copy.searchPlaceholder}</span>
            </div>
          </div>

          {/* 3. Main Frontend Body (respects headerTopOffset) */}
          <div
            className="p-4 space-y-3.5"
            style={{ paddingTop: `${16 + safeTopOffset}px` }}
          >
            {stepPreview ? (
              renderStepWizardPreview()
            ) : (
              <>
                <div
                  className={`border border-blue-100/90 bg-gradient-to-b from-blue-50/40 to-indigo-50/20 p-3 space-y-2 ${shadowCls}`}
                  style={{ borderRadius: `${safeRadius}px` }}
                >
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs">🏷️</span>
                    <span className="text-[11px] font-bold text-gray-900">
                      {draft.copy.seriesSectionTitle}
                    </span>
                    <span className="text-[9px] text-gray-400">
                      {draft.copy.seriesSectionSubtitle}
                    </span>
                  </div>
                  {renderSeriesSelector()}
                </div>

                <div className={isTopFilter ? 'space-y-3' : 'flex gap-3.5 items-start'}>
                  {renderFilterBlock()}

                  <div className="flex-1 min-w-0 space-y-2.5">
                    <div className="flex items-center justify-between text-[10px] text-gray-500">
                      <div className="flex items-center gap-2">
                        <span>
                          找到{' '}
                          <strong style={{ color: primary }}>{filteredProducts.length}</strong>{' '}
                          个符合条件的产品
                        </span>
                        {draft.stepWizard.mode === 'both' && (
                          <span
                            className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded border text-[9px] font-medium bg-white"
                            style={{ borderColor: `${primary}55`, color: primary }}
                          >
                            <Sparkles className="w-2.5 h-2.5" /> 智能选型
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded border border-gray-200 bg-white text-gray-600 inline-flex items-center gap-0.5">
                          默认排序 <ChevronDown className="w-2.5 h-2.5" />
                        </span>
                        <LayoutGrid
                          className="w-3.5 h-3.5"
                          style={{
                            color: viewMode === 'grid' || viewMode === 'card' ? primary : '#9ca3af',
                          }}
                        />
                        <List
                          className="w-3.5 h-3.5"
                          style={{ color: viewMode === 'list' ? primary : '#9ca3af' }}
                        />
                      </div>
                    </div>

                    {renderProducts()}
                  </div>
                </div>
              </>
            )}
          </div>

          {/* 4. Optional Dark Site Footer */}
          {draft.style.showSiteHeaderFooter && (
            <div className="h-8 bg-[#2a2e35] text-slate-300 px-4 flex items-center justify-between text-[9px]">
              <span>企业信息 · 继电器产品 · 应用领域 · 定制选型咨询</span>
              <span className="px-2 py-0.5 rounded bg-red-600 text-white font-medium">
                {draft.copy.footerConsultBtnText}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
