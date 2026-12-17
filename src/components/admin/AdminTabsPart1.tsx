import React, { useState } from 'react';
import {
  Sparkles,
  CheckCircle2,
  TrendingUp,
  Download,
  Search,
  Wrench,
  Wand2,
  Plus,
} from 'lucide-react';
import { SystemConfig, TouchpointTier } from '../../types';
import { TOUCHPOINT_TIERS } from '../../data/touchpoints';

interface TabProps {
  draft: SystemConfig;
  setDraft: React.Dispatch<React.SetStateAction<SystemConfig>>;
  showToast: (msg: string, type?: 'success' | 'info' | 'warning' | 'error') => void;
  onOpenTouchpointPortal?: (id: string) => void;
}

/* ======================== TAB 1: 综合介绍 ======================== */
export const OverviewTab: React.FC<TabProps> = ({ draft, setDraft, showToast }) => {
  const [openFaq, setOpenFaq] = useState<number>(0);
  const faqs = [
    ['Q1：如何快速找到符合要求的继电器？', '可先按行业或产品系列缩小范围，再通过左侧参数筛选或「3步智能选型向导」自动核算安全余量匹配型号。'],
    ['Q2：如何对比多款产品？', '点击产品卡片上的「对比」按钮，最多支持同时勾选 4 款型号进行参数差异高亮对比与雷达图评估。'],
    ['Q3：如何提交询价或样品申请？', '将意向型号加入询价篮或样品申请单，填写联系人信息即可提交，24小时内由专属顾问响应报价。'],
    ['Q4：推荐产品标识是什么意思？', '标注「推荐」的型号为经过大量行业客户验证的高性价比现货爆款，交期稳定且安规认证齐全。'],
  ];

  return (
    <div className="space-y-6 text-xs">
      {/* Version Banner */}
      <div className="p-4 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Sparkles className="w-5 h-5" />
          <div>
            <div className="font-bold text-sm">新版本可用！ v2.5.0 版本现已发布</div>
            <div className="text-blue-100 mt-0.5">包含 AI 智能推荐引擎、性能提升 +40%、配置自动备份与链接分享</div>
          </div>
        </div>
        <button
          onClick={() => {
            setDraft((prev) => ({ ...prev, version: 'v2.5.0' }));
            showToast('已预览升级至 v2.5.0（点击底部「保存配置」正式生效）', 'success');
          }}
          className="px-3.5 py-1.5 rounded-lg bg-white text-blue-700 font-semibold hover:bg-blue-50"
        >
          立即升级到 v2.5.0 →
        </button>
      </div>

      {/* Value Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white rounded-xl border border-gray-200 p-4 space-y-2.5">
          <h4 className="font-bold text-sm text-gray-900">用户收益（采购与研发工程师）</h4>
          {['提升选型效率：从 2-3 小时缩短至 8.5 分钟', '保障选型准确性：工况安全余量自动校核', '优化客户体验：5种视图 + 一键对比/PDF下载'].map((item) => (
            <div key={item} className="flex items-center gap-2 text-gray-700">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" /> {item}
            </div>
          ))}
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 space-y-2.5">
          <h4 className="font-bold text-sm text-gray-900">对企业的价值（核心目标）</h4>
          {['提高销售转化率：访问→询价转化率达 15.0%', '降低获客与服务成本：67.8% 自助完成选型', '增强品牌竞争力：全套价值触点建立国际级专业信任'].map((item) => (
            <div key={item} className="flex items-center gap-2 text-gray-700">
              <TrendingUp className="w-4 h-4 text-blue-600 flex-shrink-0" /> {item}
            </div>
          ))}
        </div>
      </div>

      {/* 4 Core Scenarios & Capabilities */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          ['1. 工程设计选型', '20+ 维度精准参数筛选'],
          ['2. 批量采购询价', '阶梯价自动核算与询价篮'],
          ['3. 产品技术对比', '差异高亮 + 5维雷达图'],
          ['4. 替代方案查找', 'BOM 批量匹配与国产替代'],
        ].map(([t, d]) => (
          <div key={t} className="p-3.5 rounded-xl bg-gray-50 border border-gray-200">
            <div className="font-bold text-gray-900">{t}</div>
            <div className="text-gray-500 mt-1">{d}</div>
          </div>
        ))}
      </div>

      {/* FAQ */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 space-y-2">
        <h4 className="font-bold text-sm text-gray-900 mb-2">常见问题 FAQ</h4>
        {faqs.map(([q, a], idx) => (
          <div key={q} className="border border-gray-100 rounded-lg overflow-hidden">
            <button
              onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
              className="w-full px-3.5 py-2.5 text-left font-semibold text-gray-800 bg-gray-50/70 hover:bg-gray-100"
            >
              {q}
            </button>
            {openFaq === idx && <div className="px-3.5 py-2.5 text-gray-600 bg-white">{a}</div>}
          </div>
        ))}
      </div>

      <div className="p-3.5 rounded-xl bg-gray-50 border border-gray-200 flex items-center justify-between">
        <span>
          当前运行版本：<strong>{draft.version}</strong> · 上次保存：{draft.lastSavedAt}
        </span>
        <span className="text-emerald-600 font-semibold">稳定运行中（支持保留最近3个配置备份）</span>
      </div>
    </div>
  );
};

/* ======================== TAB 2: 使用报告 ======================== */
export const ReportTab: React.FC<TabProps> = ({ showToast }) => {
  const [reportType, setReportType] = useState<'roi' | 'ops'>('roi');
  return (
    <div className="space-y-5 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          <button
            onClick={() => setReportType('roi')}
            className={`px-3.5 py-1.5 rounded-full font-semibold ${
              reportType === 'roi' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600'
            }`}
          >
            价值验证报告（推荐）
          </button>
          <button
            onClick={() => setReportType('ops')}
            className={`px-3.5 py-1.5 rounded-full font-semibold ${
              reportType === 'ops' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600'
            }`}
          >
            基础运营报告
          </button>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => showToast('已导出价值验证报告 PDF（演示）', 'success')}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-50"
          >
            <Download className="w-3.5 h-3.5" /> 导出 PDF 报告
          </button>
          <button
            onClick={() => showToast('已导出运营明细 Excel（演示）', 'success')}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-50"
          >
            <Download className="w-3.5 h-3.5" /> 导出 Excel 报告
          </button>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-gray-200 p-4 space-y-2">
          <div className="font-bold text-blue-700">销售转化数据</div>
          <div className="flex justify-between"><span>访问→询价转化率</span><strong className="text-emerald-600">15.0% (+2.3%)</strong></div>
          <div className="flex justify-between"><span>询价→成交转化率</span><strong>28.5%</strong></div>
          <div className="flex justify-between"><span>平均询价响应时间</span><strong className="text-blue-600">2.3小时 (-35%)</strong></div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 space-y-2">
          <div className="font-bold text-emerald-700">成本节省数据</div>
          <div className="flex justify-between"><span>自助选型完成率</span><strong className="text-emerald-600">67.8% (+12.5%)</strong></div>
          <div className="flex justify-between"><span>人工咨询减少</span><strong>-45次 / 周</strong></div>
          <div className="flex justify-between"><span>售前人力成本节省</span><strong className="text-emerald-600">约 35%</strong></div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 space-y-2">
          <div className="font-bold text-purple-700">品牌影响力</div>
          <div className="flex justify-between"><span>用户满意度评分</span><strong>4.6 / 5.0</strong></div>
          <div className="flex justify-between"><span>功能推荐意愿 (NPS)</span><strong className="text-purple-600">78%</strong></div>
          <div className="flex justify-between"><span>重复访问率</span><strong>42.3% (+5.2%)</strong></div>
        </div>
      </div>

      {/* Funnel */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 space-y-3">
        <div className="font-bold text-sm text-gray-900">近30日 B2B 转化漏斗分析（总访问 2,845 人）</div>
        {[
          ['访问首页', 2845, '100%'],
          ['使用参数筛选', 1935, '68%'],
          ['查看产品详情', 1064, '37%'],
          ['加入询价篮', 427, '15%'],
          ['提交询价单', 320, '11.2%'],
        ].map(([stage, count, pct]) => (
          <div key={String(stage)} className="flex items-center gap-3">
            <span className="w-28 text-gray-600">{stage}</span>
            <div className="flex-1 bg-gray-100 rounded-full h-3 overflow-hidden">
              <div className="bg-blue-600 h-full rounded-full" style={{ width: String(pct) }} />
            </div>
            <span className="w-28 text-right font-semibold">{Number(count).toLocaleString()} 人 ({pct})</span>
          </div>
        ))}
      </div>

      {/* View & Scenario Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white rounded-xl border border-gray-200 p-4 space-y-2">
          <div className="font-bold text-gray-900">场景使用分布</div>
          <div className="flex justify-between"><span>工程设计选型</span><strong>42% (1,194次)</strong></div>
          <div className="flex justify-between"><span>批量采购询价</span><strong>28% (797次)</strong></div>
          <div className="flex justify-between"><span>产品技术对比</span><strong>23% (654次)</strong></div>
          <div className="flex justify-between"><span>替代方案查找</span><strong>7% (199次)</strong></div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 space-y-2">
          <div className="font-bold text-gray-900">视图偏好与效率提升</div>
          <div className="flex justify-between"><span>网格视图 / 列表视图</span><strong>45% / 28%</strong></div>
          <div className="flex justify-between"><span>表格视图 / 卡片视图</span><strong>18% / 9%</strong></div>
          <div className="flex justify-between"><span>平均选型耗时</span><strong className="text-emerald-600">8.5分钟 (提效94%)</strong></div>
          <div className="flex justify-between"><span>参数匹配成功率</span><strong>91.2%</strong></div>
        </div>
      </div>
    </div>
  );
};

/* ======================== TAB 3: 数据配置 ======================== */
export const DataConfigTab: React.FC<TabProps> = ({ draft, setDraft, showToast }) => {
  const [newSeriesName, setNewSeriesName] = useState('');

  const addSeries = () => {
    if (!newSeriesName.trim()) return;
    setDraft((prev) => ({
      ...prev,
      series: [
        ...prev.series,
        {
          id: `series-${Date.now()}`,
          name: newSeriesName.trim(),
          description: '后台新增自定义系列',
          icon: 'zap',
          enabled: true,
        },
      ],
    }));
    setNewSeriesName('');
    showToast('已新增产品系列（点击「保存配置」生效）', 'success');
  };

  return (
    <div className="space-y-5 text-xs">
      <div className="p-3 rounded-lg bg-blue-50 border border-blue-200 text-blue-800">
        <strong>品类专属配置：</strong>以下数据源、筛选字段与系列配置仅适用于当前品类，修改后实时联动前台筛选器与系列标签。
      </div>

      {/* Source & Template */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-xl border border-gray-200">
          <label className="block font-semibold text-gray-700 mb-1.5">引用应用</label>
          <select
            value={draft.dataConfig.sourceApp}
            onChange={(e) =>
              setDraft((prev) => ({
                ...prev,
                dataConfig: { ...prev.dataConfig, sourceApp: e.target.value },
              }))
            }
            className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white"
          >
            <option value="产品管理">产品管理</option>
            <option value="ERP物料中心">ERP物料中心</option>
          </select>
        </div>
        <div className="bg-white p-4 rounded-xl border border-gray-200">
          <label className="block font-semibold text-gray-700 mb-1.5">数据源</label>
          <select
            value={draft.dataConfig.dataSource}
            onChange={(e) =>
              setDraft((prev) => ({
                ...prev,
                dataConfig: { ...prev.dataConfig, dataSource: e.target.value },
              }))
            }
            className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white"
          >
            <option value="产品信息">产品信息（{draft.dataConfig.syncedRecordCount} 条实时同步）</option>
            <option value="产品列表">产品列表</option>
          </select>
        </div>
        <div className="bg-white p-4 rounded-xl border border-gray-200">
          <label className="block font-semibold text-gray-700 mb-1.5">产品属性模板</label>
          <input
            value={draft.dataConfig.attributeTemplateName}
            onChange={(e) =>
              setDraft((prev) => ({
                ...prev,
                dataConfig: { ...prev.dataConfig, attributeTemplateName: e.target.value },
              }))
            }
            className="w-full px-3 py-2 border border-gray-300 rounded-lg"
          />
        </div>
      </div>

      {/* Business Limits */}
      <div className="bg-white p-4 rounded-xl border border-gray-200 space-y-3">
        <div className="font-bold text-gray-900">业务参数与上限配置</div>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          {[
            ['对比产品上限', 'maxCompareCount'],
            ['筛选方案上限', 'maxSavedFilterPlans'],
            ['样品限购数/型号', 'maxSampleQtyPerModel'],
            ['电流滑块最大值(A)', 'currentRangeMax'],
            ['价格滑块最大值(¥)', 'priceRangeMax'],
          ].map(([label, key]) => (
            <div key={key}>
              <label className="block text-gray-600 mb-1">{label}</label>
              <input
                type="number"
                value={draft.businessParams[key as 'maxCompareCount']}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    businessParams: {
                      ...prev.businessParams,
                      [key]: Math.max(1, Number(e.target.value) || 1),
                    },
                  }))
                }
                className="w-full px-2.5 py-1.5 border border-gray-300 rounded-lg"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Product Series */}
      <div className="bg-white p-4 rounded-xl border border-gray-200 space-y-3">
        <div className="flex items-center justify-between">
          <div className="font-bold text-gray-900">产品系列配置（控制前台系列显隐）</div>
          <div className="flex gap-1.5">
            <input
              value={newSeriesName}
              onChange={(e) => setNewSeriesName(e.target.value)}
              placeholder="新增系列名称"
              className="px-2.5 py-1 border border-gray-300 rounded-lg"
            />
            <button
              onClick={addSeries}
              className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-600 text-white font-semibold"
            >
              <Plus className="w-3.5 h-3.5" /> 添加
            </button>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {draft.series.map((s) => (
            <label
              key={s.id}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border cursor-pointer ${
                s.enabled ? 'bg-blue-50 border-blue-200 text-blue-800' : 'bg-gray-50 border-gray-200 text-gray-400'
              }`}
            >
              <input
                type="checkbox"
                checked={s.enabled}
                onChange={() =>
                  setDraft((prev) => ({
                    ...prev,
                    series: prev.series.map((x) => (x.id === s.id ? { ...x, enabled: !x.enabled } : x)),
                  }))
                }
              />
              <span className="font-medium">{s.name}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Industries */}
      <div className="bg-white p-4 rounded-xl border border-gray-200 space-y-2.5">
        <div className="font-bold text-gray-900">适用行业配置（勾选控制前台展示）</div>
        <div className="flex flex-wrap gap-2">
          {draft.industries.map((ind) => (
            <label
              key={ind.id}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border cursor-pointer ${
                ind.enabled ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-gray-50 border-gray-200 text-gray-400'
              }`}
            >
              <input
                type="checkbox"
                checked={ind.enabled}
                onChange={() =>
                  setDraft((prev) => ({
                    ...prev,
                    industries: prev.industries.map((x) =>
                      x.id === ind.id ? { ...x, enabled: !x.enabled } : x
                    ),
                  }))
                }
              />
              <span className="font-medium">{ind.name}</span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );
};

/* ======================== TAB 4: 价值触点 ======================== */
export const TouchpointsTab: React.FC<TabProps> = ({
  draft,
  setDraft,
  showToast,
  onOpenTouchpointPortal,
}) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'enabled' | 'disabled'>('all');
  const [tierFilter, setTierFilter] = useState<'all' | TouchpointTier>('all');

  const totalCount = draft.touchpoints.length;
  const enabledCount = draft.touchpoints.filter((t) => t.enabled).length;
  const disabledCount = totalCount - enabledCount; // Fixed negative count bug!

  const filtered = draft.touchpoints.filter((t) => {
    if (statusFilter === 'enabled' && !t.enabled) return false;
    if (statusFilter === 'disabled' && t.enabled) return false;
    if (tierFilter !== 'all' && t.tier !== tierFilter) return false;
    if (
      search.trim() &&
      !`${t.name} ${t.description}`.toLowerCase().includes(search.trim().toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  const applyRecommended = () => {
    setDraft((prev) => ({
      ...prev,
      touchpoints: prev.touchpoints.map((t) => (t.recommended ? { ...t, enabled: true } : t)),
    }));
    showToast('已一键启用工业自动化核心推荐价值触点', 'success');
  };

  return (
    <div className="space-y-4 text-xs">
      {/* Smart Recommendation Banner */}
      <div className="p-3.5 rounded-xl bg-gradient-to-r from-indigo-50 to-blue-50 border border-blue-200 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="font-bold text-blue-900 flex items-center gap-1.5">
            <Wand2 className="w-4 h-4 text-blue-600" />
            智能推荐 · 工业自动化（共计 {totalCount} 项，已启用 {enabledCount} 项，未启用 {disabledCount} 项）
          </div>
          <p className="text-blue-700/80 mt-0.5">
            推荐必选：加入询价、申请样品、产品对比、联系本地销售、查看应用案例
          </p>
        </div>
        <button
          onClick={applyRecommended}
          className="px-3.5 py-1.5 rounded-lg bg-blue-600 text-white font-semibold hover:bg-blue-700"
        >
          一键应用推荐
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="搜索服务名称或描述..."
            className="w-full pl-8 pr-3 py-1.5 border border-gray-200 rounded-lg bg-white"
          />
        </div>
        {[
          { id: 'all', label: `全部 (${totalCount})` },
          { id: 'enabled', label: `已启用 (${enabledCount})` },
          { id: 'disabled', label: `未启用 (${disabledCount})` },
        ].map((s) => (
          <button
            key={s.id}
            onClick={() => setStatusFilter(s.id as typeof statusFilter)}
            className={`px-3 py-1.5 rounded-full font-medium ${
              statusFilter === s.id ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600'
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap gap-1.5">
        <button
          onClick={() => setTierFilter('all')}
          className={`px-2.5 py-1 rounded-md font-medium ${
            tierFilter === 'all' ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-600'
          }`}
        >
          所有梯队
        </button>
        {TOUCHPOINT_TIERS.map((tier) => (
          <button
            key={tier.id}
            onClick={() => setTierFilter(tier.id)}
            className={`px-2.5 py-1 rounded-md font-medium ${
              tierFilter === tier.id ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-600'
            }`}
          >
            {tier.shortLabel}
          </button>
        ))}
      </div>

      {/* Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {filtered.map((tp) => (
          <div
            key={tp.id}
            className={`p-3.5 rounded-xl border bg-white flex flex-col justify-between transition-all ${
              tp.enabled ? 'border-blue-200 shadow-xs' : 'border-gray-200 opacity-80'
            }`}
          >
            <div>
              <div className="flex items-start justify-between gap-2 mb-1.5">
                <div className="font-bold text-gray-900">{tp.name}</div>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-gray-100 text-gray-600 flex-shrink-0">
                  {tp.tierLabel}
                </span>
              </div>
              <p className="text-[11px] text-gray-500 leading-relaxed mb-2">{tp.description}</p>
              {tp.conversionLift && (
                <div className="text-[11px] font-semibold text-emerald-600 mb-2">
                  预期成效：{tp.conversionLift}
                </div>
              )}
            </div>
            <div className="pt-2 border-t border-gray-100 flex items-center justify-between">
              <button
                onClick={() =>
                  setDraft((prev) => ({
                    ...prev,
                    touchpoints: prev.touchpoints.map((x) =>
                      x.id === tp.id ? { ...x, enabled: !x.enabled } : x
                    ),
                  }))
                }
                className={`px-3 py-1 rounded-md font-semibold transition-colors ${
                  tp.enabled
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {tp.enabled ? '已启用' : '启用'}
              </button>
              {tp.developed && onOpenTouchpointPortal && (
                <button
                  onClick={() => onOpenTouchpointPortal(tp.id)}
                  title="打开触点管理工作台"
                  className="flex items-center gap-1 text-blue-600 hover:underline font-medium"
                >
                  <Wrench className="w-3.5 h-3.5" /> 管理工作台
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
