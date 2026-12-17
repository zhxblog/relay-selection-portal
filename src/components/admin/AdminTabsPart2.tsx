import React, { useState } from 'react';
import { ArrowUp, ArrowDown, Plus } from 'lucide-react';
import {
  DetailModalSize,
  FilterLayout,
  HeaderMode,
  IndustryDisplayMode,
  SeriesDisplayMode,
  SystemConfig,
  ViewMode,
} from '../../types';

interface TabProps {
  draft: SystemConfig;
  setDraft: React.Dispatch<React.SetStateAction<SystemConfig>>;
  showToast: (msg: string, type?: 'success' | 'info' | 'warning' | 'error') => void;
}

/* ======================== TAB 5: 布局配置 ======================== */
export const LayoutConfigTab: React.FC<TabProps> = ({ draft, setDraft }) => {
  const lay = draft.layout;
  const setLayout = (patch: Partial<SystemConfig['layout']>) =>
    setDraft((prev) => ({ ...prev, layout: { ...prev.layout, ...patch } }));

  const toggleViewMode = (mode: ViewMode) => {
    const exists = lay.enabledViewModes.includes(mode);
    if (exists && lay.enabledViewModes.length <= 1) return;
    const next = exists
      ? lay.enabledViewModes.filter((m) => m !== mode)
      : [...lay.enabledViewModes, mode];
    setLayout({
      enabledViewModes: next,
      defaultViewMode: next.includes(lay.defaultViewMode) ? lay.defaultViewMode : next[0],
    });
  };

  return (
    <div className="space-y-5 text-xs">
      {/* Header Mode */}
      <div className="bg-white p-4 rounded-xl border border-gray-200 space-y-2.5">
        <div className="font-bold text-gray-900">头部展示模式</div>
        <div className="grid grid-cols-2 gap-3 max-w-md">
          {[
            { id: 'default', label: '默认模式', desc: '简洁吸顶导航栏布局' },
            { id: 'hero', label: 'Hero模式', desc: '渐变蓝主题通栏大标题布局' },
          ].map((m) => (
            <button
              key={m.id}
              onClick={() => setLayout({ headerMode: m.id as HeaderMode })}
              className={`p-3 rounded-xl border text-left ${
                lay.headerMode === m.id
                  ? 'border-blue-600 bg-blue-50 ring-2 ring-blue-100'
                  : 'border-gray-200 hover:border-blue-300'
              }`}
            >
              <div className="font-bold text-gray-900">{m.label}</div>
              <div className="text-gray-500 mt-0.5">{m.desc}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Series Display Mode */}
      <div className="bg-white p-4 rounded-xl border border-gray-200 space-y-2.5">
        <div className="font-bold text-gray-900">产品系列展示模式</div>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
          {[
            ['tabs', '标签页模式'],
            ['icon-grid', '图标网格模式'],
            ['horizontal-scroll', '横向滚动模式'],
            ['segmented', '分段控制器模式'],
            ['dropdown-tree', '下拉分类模式'],
          ].map(([id, label]) => (
            <button
              key={id}
              onClick={() => setLayout({ seriesDisplayMode: id as SeriesDisplayMode })}
              className={`p-2.5 rounded-lg border font-semibold ${
                lay.seriesDisplayMode === id
                  ? 'border-blue-600 bg-blue-50 text-blue-700'
                  : 'border-gray-200 text-gray-700 hover:bg-gray-50'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Industry Display Mode */}
      <div className="bg-white p-4 rounded-xl border border-gray-200 space-y-2.5">
        <div className="font-bold text-gray-900">行业场景展示模式</div>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
          {[
            ['full-card', '完整卡片模式'],
            ['compact-grid', '紧凑网格模式'],
            ['horizontal-scroll', '横向滚动模式'],
            ['dropdown', '下拉选择模式'],
            ['tabs', '标签页模式'],
          ].map(([id, label]) => (
            <button
              key={id}
              onClick={() => setLayout({ industryDisplayMode: id as IndustryDisplayMode })}
              className={`p-2.5 rounded-lg border font-semibold ${
                lay.industryDisplayMode === id
                  ? 'border-blue-600 bg-blue-50 text-blue-700'
                  : 'border-gray-200 text-gray-700 hover:bg-gray-50'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Filter Layout & View Modes */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white p-4 rounded-xl border border-gray-200 space-y-2.5">
          <div className="font-bold text-gray-900">产品参数筛选布局（默认）</div>
          <div className="grid grid-cols-2 gap-2.5">
            {([
              ['sidebar', '左侧边栏'],
              ['top', '顶部横向栏'],
            ] as [FilterLayout, string][]).map(([id, label]) => (
              <button
                key={id}
                onClick={() => setLayout({ defaultFilterLayout: id })}
                className={`p-2.5 rounded-lg border font-semibold ${
                  lay.defaultFilterLayout === id
                    ? 'border-blue-600 bg-blue-50 text-blue-700'
                    : 'border-gray-200 text-gray-700'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-gray-200 space-y-2.5">
          <div className="font-bold text-gray-900">产品列表视图（勾选启用 · 点击设为默认）</div>
          <div className="flex flex-wrap gap-2">
            {([
              ['grid', '网格视图'],
              ['list', '列表视图'],
              ['card', '卡片视图'],
              ['table-standard', '表格标准'],
              ['table-grouped', '表格分组'],
            ] as [ViewMode, string][]).map(([id, label]) => {
              const enabled = lay.enabledViewModes.includes(id);
              const isDef = lay.defaultViewMode === id;
              return (
                <div
                  key={id}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border ${
                    isDef ? 'border-blue-600 bg-blue-50' : 'border-gray-200'
                  }`}
                >
                  <input type="checkbox" checked={enabled} onChange={() => toggleViewMode(id)} />
                  <button
                    disabled={!enabled}
                    onClick={() => setLayout({ defaultViewMode: id })}
                    className="font-medium text-gray-800 disabled:opacity-40"
                  >
                    {label} {isDef && <span className="text-blue-600 font-bold">(默认)</span>}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Product Detail Modal Config */}
      <div className="bg-white p-4 rounded-xl border border-gray-200 space-y-3">
        <div className="font-bold text-gray-900">产品详情弹窗配置</div>
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="text-gray-600">弹窗尺寸：</span>
            {(['md', 'lg', 'xl', 'full'] as DetailModalSize[]).map((sz) => (
              <button
                key={sz}
                onClick={() =>
                  setLayout({ detailModal: { ...lay.detailModal, size: sz } })
                }
                className={`px-2.5 py-1 rounded border font-semibold ${
                  lay.detailModal.size === sz
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'border-gray-200 text-gray-600'
                }`}
              >
                {sz === 'md' ? '中' : sz === 'lg' ? '大' : sz === 'xl' ? '超大' : '全屏'}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <span className="text-gray-600">规格列数：</span>
            {([2, 3] as const).map((cols) => (
              <button
                key={cols}
                onClick={() =>
                  setLayout({ detailModal: { ...lay.detailModal, specColumns: cols } })
                }
                className={`px-2.5 py-1 rounded border font-semibold ${
                  lay.detailModal.specColumns === cols
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'border-gray-200 text-gray-600'
                }`}
              >
                {cols}列
              </button>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap gap-4 pt-1">
          {[
            ['showGallery', '图片轮播'],
            ['showSpecs', '技术规格'],
            ['showDescription', '产品描述'],
            ['showRecommended', '推荐产品'],
            ['mobileFullscreen', '移动端全屏'],
          ].map(([key, label]) => (
            <label key={key} className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(lay.detailModal[key as 'showGallery'])}
                onChange={(e) =>
                  setLayout({
                    detailModal: { ...lay.detailModal, [key]: e.target.checked },
                  })
                }
              />
              <span>{label}</span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );
};

/* ======================== TAB 6: 风格配置 ======================== */
const COLOR_PRESETS = [
  { name: '蓝色', hex: '#3b82f6' },
  { name: '紫色', hex: '#7c3aed' },
  { name: '绿色', hex: '#10b981' },
  { name: '橙色', hex: '#f97316' },
  { name: '红色', hex: '#ef4444' },
  { name: '青色', hex: '#06b6d4' },
  { name: '粉色', hex: '#ec4899' },
  { name: '靛蓝', hex: '#4f46e5' },
];

const GRADIENT_PRESETS: { name: string; colors: [string, string, string] }[] = [
  { name: '经典蓝', colors: ['#2563eb', '#3b82f6', '#4f46e5'] },
  { name: '海洋青', colors: ['#3b82f6', '#2563eb', '#06b6d4'] },
  { name: '紫罗兰', colors: ['#7c3aed', '#6366f1', '#ec4899'] },
  { name: '翠绿青', colors: ['#059669', '#10b981', '#06b6d4'] },
  { name: '橙红渐', colors: ['#ea580c', '#f97316', '#ef4444'] },
  { name: '深蓝靛', colors: ['#1e3a8a', '#1d4ed8', '#3730a3'] },
];

export const StyleConfigTab: React.FC<TabProps> = ({ draft, setDraft }) => {
  const st = draft.style;
  const setStyle = (patch: Partial<SystemConfig['style']>) =>
    setDraft((prev) => ({ ...prev, style: { ...prev.style, ...patch } }));

  return (
    <div className="space-y-5 text-xs">
      {/* Primary Color */}
      <div className="bg-white p-4 rounded-xl border border-gray-200 space-y-3">
        <div className="font-bold text-gray-900">主题色设置</div>
        <div className="flex flex-wrap items-center gap-2">
          {COLOR_PRESETS.map((c) => (
            <button
              key={c.hex}
              onClick={() => setStyle({ primaryColor: c.hex })}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border ${
                st.primaryColor === c.hex ? 'border-gray-900 ring-2 ring-gray-200' : 'border-gray-200'
              }`}
            >
              <span className="w-4 h-4 rounded-full inline-block" style={{ backgroundColor: c.hex }} />
              <span>{c.name}</span>
            </button>
          ))}
          <input
            type="color"
            value={st.primaryColor}
            onChange={(e) => setStyle({ primaryColor: e.target.value })}
            className="w-8 h-8 rounded cursor-pointer border border-gray-200"
          />
          <span className="font-mono text-gray-500">{st.primaryColor}</span>
        </div>
      </div>

      {/* Gradients */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {([
          ['Hero 通栏渐变色', 'heroGradient'],
          ['产品系列选中渐变色', 'seriesGradient'],
          ['行业选择器选中渐变色', 'industryGradient'],
        ] as const).map(([title, key]) => (
          <div key={key} className="bg-white p-4 rounded-xl border border-gray-200 space-y-3">
            <div className="font-bold text-gray-900">{title}</div>
            <div
              className="h-10 rounded-lg shadow-inner"
              style={{
                background: `linear-gradient(135deg, ${st[key][0]}, ${st[key][1]}, ${st[key][2]})`,
              }}
            />
            <div className="grid grid-cols-2 gap-1.5">
              {GRADIENT_PRESETS.map((gp) => (
                <button
                  key={gp.name}
                  onClick={() => setStyle({ [key]: gp.colors })}
                  className="px-2 py-1 rounded border border-gray-200 hover:border-blue-400 text-left flex items-center gap-1.5"
                >
                  <span
                    className="w-3 h-3 rounded-full flex-shrink-0"
                    style={{ background: `linear-gradient(135deg, ${gp.colors[0]}, ${gp.colors[2]})` }}
                  />
                  <span>{gp.name}</span>
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Page BG & Site Header/Footer */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white p-4 rounded-xl border border-gray-200 space-y-2.5">
          <div className="font-bold text-gray-900">页面背景色</div>
          <div className="flex items-center gap-3">
            <input
              type="color"
              value={st.pageBgColor}
              onChange={(e) => setStyle({ pageBgColor: e.target.value })}
              className="w-9 h-9 rounded border border-gray-200 cursor-pointer"
            />
            {['#ffffff', '#f8fafc', '#f3f4f6', '#eff6ff'].map((hex) => (
              <button
                key={hex}
                onClick={() => setStyle({ pageBgColor: hex })}
                className="px-2.5 py-1 rounded border border-gray-200 font-mono"
                style={{ backgroundColor: hex }}
              >
                {hex}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-gray-200 flex items-center justify-between">
          <div>
            <div className="font-bold text-gray-900">显示网站头部和底部</div>
            <div className="text-gray-500 mt-0.5">控制企业官网示例顶部导航栏与深色页脚显隐</div>
          </div>
          <input
            type="checkbox"
            checked={st.showSiteHeaderFooter}
            onChange={(e) => setStyle({ showSiteHeaderFooter: e.target.checked })}
            className="w-4 h-4 accent-blue-600"
          />
        </div>
      </div>
    </div>
  );
};

/* ======================== TAB 7: 语言与文字 (全面激活实时联动) ======================== */
export const LanguageCopyTab: React.FC<TabProps> = ({ draft, setDraft, showToast }) => {
  const [newZh, setNewZh] = useState('');
  const [newEn, setNewEn] = useState('');

  const setCopy = (key: keyof SystemConfig['copy'], val: string) =>
    setDraft((prev) => ({ ...prev, copy: { ...prev.copy, [key]: val } }));

  const addGlossary = () => {
    if (!newZh.trim() || !newEn.trim()) return;
    setDraft((prev) => ({
      ...prev,
      language: {
        ...prev.language,
        glossary: [
          ...prev.language.glossary,
          { id: `g-${Date.now()}`, zh: newZh.trim(), en: newEn.trim(), usageCount: 1 },
        ],
      },
    }));
    setNewZh('');
    setNewEn('');
    showToast('已添加专业术语词条', 'success');
  };

  return (
    <div className="space-y-5 text-xs">
      <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800">
        <strong>已激活实时联动：</strong>所有页面文案均已统一收敛至此，修改并点击「保存配置」后前台所有模块即时更新。
      </div>

      <div className="bg-white p-4 rounded-xl border border-gray-200 space-y-3">
        <div className="font-bold text-gray-900">页面核心文案统一管理</div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {([
            ['品牌中文名', 'brandName'],
            ['品牌英文名', 'brandEnName'],
            ['系统主标题', 'systemTitle'],
            ['系统副标题', 'systemSubtitle'],
            ['搜索框占位符', 'searchPlaceholder'],
            ['行业区标题', 'industrySectionTitle'],
            ['行业区副标题', 'industrySectionSubtitle'],
            ['系列区标题', 'seriesSectionTitle'],
            ['选型横幅标题', 'expertBannerTitle'],
            ['选型横幅副标题', 'expertBannerSubtitle'],
            ['询价承诺文案', 'inquiryPromiseText'],
            ['样品规则文案', 'sampleRuleText'],
            ['页脚咨询标题', 'footerConsultTitle'],
            ['页脚提交按钮文案', 'footerConsultBtnText'],
          ] as [string, keyof SystemConfig['copy']][]).map(([label, key]) => (
            <div key={key}>
              <label className="block font-medium text-gray-600 mb-1">{label}</label>
              <input
                value={String(draft.copy[key])}
                onChange={(e) => setCopy(key, e.target.value)}
                className="w-full px-3 py-1.5 border border-gray-300 rounded-lg focus:border-blue-500 outline-none"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Glossary */}
      <div className="bg-white p-4 rounded-xl border border-gray-200 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="font-bold text-gray-900">专业术语表管理</div>
          <div className="flex gap-1.5">
            <input
              value={newZh}
              onChange={(e) => setNewZh(e.target.value)}
              placeholder="中文术语"
              className="px-2.5 py-1 border border-gray-300 rounded-lg w-28"
            />
            <input
              value={newEn}
              onChange={(e) => setNewEn(e.target.value)}
              placeholder="English Term"
              className="px-2.5 py-1 border border-gray-300 rounded-lg w-32"
            />
            <button
              onClick={addGlossary}
              className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-600 text-white font-semibold"
            >
              <Plus className="w-3.5 h-3.5" /> 添加
            </button>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {draft.language.glossary.map((g) => (
            <span key={g.id} className="px-3 py-1 rounded-full bg-gray-100 text-gray-700">
              <strong>{g.zh}</strong> → {g.en} ({g.usageCount}次)
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};

/* ======================== TAB 8: 分步选型配置 (全面激活实时联动) ======================== */
export const StepWizardConfigTab: React.FC<TabProps> = ({ draft, setDraft }) => {
  const sw = draft.stepWizard;
  const setSW = (patch: Partial<SystemConfig['stepWizard']>) =>
    setDraft((prev) => ({ ...prev, stepWizard: { ...prev.stepWizard, ...patch } }));

  return (
    <div className="space-y-5 text-xs">
      <div className="bg-white p-4 rounded-xl border border-gray-200 flex items-center justify-between">
        <div>
          <div className="font-bold text-gray-900">启用智能选型向导功能</div>
          <div className="text-gray-500 mt-0.5">关闭后前台将隐藏智能选型入口按钮与右下角引导气泡</div>
        </div>
        <input
          type="checkbox"
          checked={sw.enabled}
          onChange={(e) => setSW({ enabled: e.target.checked })}
          className="w-4 h-4 accent-blue-600"
        />
      </div>

      {/* Safety Margin Rules */}
      <div className="bg-white p-4 rounded-xl border border-gray-200 space-y-3">
        <div className="font-bold text-gray-900">负载安全余量系数（智能选型核心业务参数）</div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {([
            ['阻性负载安全系数', 'resistive'],
            ['感性负载安全系数', 'inductive'],
            ['容性负载安全系数', 'capacitive'],
          ] as const).map(([label, key]) => (
            <div key={key}>
              <label className="block text-gray-600 mb-1">{label}</label>
              <input
                type="number"
                step={0.1}
                min={1}
                max={5}
                value={sw.safetyMargins[key]}
                onChange={(e) =>
                  setSW({
                    safetyMargins: {
                      ...sw.safetyMargins,
                      [key]: Math.max(1, Number(e.target.value) || 1),
                    },
                  })
                }
                className="w-full px-3 py-1.5 border border-gray-300 rounded-lg"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Recommendation & UX */}
      <div className="bg-white p-4 rounded-xl border border-gray-200 space-y-3">
        <div className="font-bold text-gray-900">推荐策略与交互体验</div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-gray-600 mb-1">推荐算法权重</label>
            <select
              value={sw.weightStrategy}
              onChange={(e) =>
                setSW({ weightStrategy: e.target.value as SystemConfig['stepWizard']['weightStrategy'] })
              }
              className="w-full px-3 py-1.5 border border-gray-300 rounded-lg bg-white"
            >
              <option value="spec-first">参数匹配度优先（默认）</option>
              <option value="price-first">性价比优先</option>
              <option value="brand-first">国际大牌优先</option>
            </select>
          </div>
          <div>
            <label className="block text-gray-600 mb-1">实时预览推荐数量</label>
            <input
              type="number"
              min={1}
              max={18}
              value={sw.recommendedCount}
              onChange={(e) => setSW({ recommendedCount: Math.max(1, Number(e.target.value) || 5) })}
              className="w-full px-3 py-1.5 border border-gray-300 rounded-lg"
            />
          </div>
        </div>
        <div className="flex flex-wrap gap-6 pt-2">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={sw.showProgressBar}
              onChange={(e) => setSW({ showProgressBar: e.target.checked })}
            />
            <span>显示顶部步骤进度条</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={sw.allowSkip}
              onChange={(e) => setSW({ allowSkip: e.target.checked })}
            />
            <span>允许跳过中间步骤</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={sw.saveHistory}
              onChange={(e) => setSW({ saveHistory: e.target.checked })}
            />
            <span>保存选型历史记录</span>
          </label>
        </div>
      </div>
    </div>
  );
};

/* ======================== TAB 9: 深度配置 (全面激活实时联动) ======================== */
export const DeepConfigTab: React.FC<TabProps> = ({ draft, setDraft }) => {
  const [selectedView, setSelectedView] = useState<ViewMode>('grid');
  const dc = draft.deepConfig;

  const moveFilterField = (idx: number, dir: -1 | 1) => {
    const sorted = [...dc.filterFields].sort((a, b) => a.order - b.order);
    const target = idx + dir;
    if (target < 0 || target >= sorted.length) return;
    const temp = sorted[idx];
    sorted[idx] = sorted[target];
    sorted[target] = temp;
    const reordered = sorted.map((f, i) => ({ ...f, order: i + 1 }));
    setDraft((prev) => ({
      ...prev,
      deepConfig: { ...prev.deepConfig, filterFields: reordered },
    }));
  };

  const toggleFilterField = (id: string) => {
    setDraft((prev) => ({
      ...prev,
      deepConfig: {
        ...prev.deepConfig,
        filterFields: prev.deepConfig.filterFields.map((f) =>
          f.id === id ? { ...f, enabled: !f.enabled } : f
        ),
      },
    }));
  };

  const toggleListField = (fieldId: string) => {
    setDraft((prev) => ({
      ...prev,
      deepConfig: {
        ...prev.deepConfig,
        listFieldsByView: {
          ...prev.deepConfig.listFieldsByView,
          [selectedView]: prev.deepConfig.listFieldsByView[selectedView].map((lf) =>
            lf.id === fieldId && !lf.fixed ? { ...lf, visible: !lf.visible } : lf
          ),
        },
      },
    }));
  };

  const sortedFilters = [...dc.filterFields].sort((a, b) => a.order - b.order);
  const currentListFields = dc.listFieldsByView[selectedView] ?? [];

  return (
    <div className="space-y-5 text-xs">
      {/* Feature Toggles */}
      <div className="bg-white p-4 rounded-xl border border-gray-200 space-y-2.5">
        <div className="font-bold text-gray-900">前台核心功能模块总开关</div>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
          {([
            ['enableInquiry', '询价篮'],
            ['enableSample', '样品申请'],
            ['enableCart', '购物车'],
            ['enableFavorites', '收藏夹'],
            ['enableCompare', '产品对比'],
            ['enableSavedFilters', '筛选方案'],
            ['enableBatchExport', '批量导出CSV'],
            ['enableCustomerService', '智慧客服'],
            ['enableFloatingCategoryDock', '左侧品类浮窗'],
            ['enableSmartSelection', '智能选型'],
          ] as [keyof SystemConfig['featureFlags'], string][]).map(([key, label]) => (
            <label
              key={key}
              className="flex items-center justify-between px-3 py-2 rounded-lg border border-gray-200 bg-gray-50 cursor-pointer"
            >
              <span>{label}</span>
              <input
                type="checkbox"
                checked={draft.featureFlags[key]}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    featureFlags: { ...prev.featureFlags, [key]: e.target.checked },
                  }))
                }
              />
            </label>
          ))}
        </div>
      </div>

      {/* Filter Parameter Fields */}
      <div className="bg-white p-4 rounded-xl border border-gray-200 space-y-2.5">
        <div className="font-bold text-gray-900">筛选参数字段配置（启停与排序实时同步前台筛选面板）</div>
        <div className="divide-y divide-gray-100 border border-gray-200 rounded-lg">
          {sortedFilters.map((f, idx) => (
            <div key={f.id} className="flex items-center justify-between px-3.5 py-2">
              <div className="flex items-center gap-3">
                <span className="w-5 text-gray-400 font-mono">#{idx + 1}</span>
                <input
                  type="checkbox"
                  checked={f.enabled}
                  onChange={() => toggleFilterField(f.id)}
                />
                <span className="font-semibold text-gray-800">{f.label}</span>
                <span className="px-2 py-0.5 rounded bg-gray-100 text-gray-500">
                  {f.type === 'range' ? '范围滑动' : '复选'}
                </span>
              </div>
              <div className="flex items-center gap-1">
                <button
                  disabled={idx === 0}
                  onClick={() => moveFilterField(idx, -1)}
                  className="p-1 rounded border border-gray-200 hover:bg-gray-50 disabled:opacity-30"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  disabled={idx === sortedFilters.length - 1}
                  onClick={() => moveFilterField(idx, 1)}
                  className="p-1 rounded border border-gray-200 hover:bg-gray-50 disabled:opacity-30"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* List Result Fields by View Mode */}
      <div className="bg-white p-4 rounded-xl border border-gray-200 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="font-bold text-gray-900">列表结果字段配置（按显示模式）</div>
          <div className="flex gap-1.5">
            {([
              ['grid', '网格视图'],
              ['list', '列表视图'],
              ['card', '卡片视图'],
              ['table-standard', '表格标准'],
              ['table-grouped', '表格分组'],
            ] as [ViewMode, string][]).map(([id, label]) => (
              <button
                key={id}
                onClick={() => setSelectedView(id)}
                className={`px-2.5 py-1 rounded-md font-medium ${
                  selectedView === id ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {currentListFields.map((lf) => (
            <label
              key={lf.id}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border ${
                lf.fixed
                  ? 'bg-gray-100 border-gray-200 text-gray-500 cursor-not-allowed'
                  : lf.visible
                  ? 'bg-blue-50 border-blue-200 text-blue-800 cursor-pointer'
                  : 'bg-white border-gray-200 text-gray-400 cursor-pointer'
              }`}
            >
              <input
                type="checkbox"
                disabled={lf.fixed}
                checked={lf.visible}
                onChange={() => toggleListField(lf.id)}
              />
              <span>
                {lf.label}
                {lf.fixed ? ' (固定)' : lf.highlighted ? ' (突显)' : ''}
              </span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );
};
