import React, { useState } from 'react';
import {
  MessageSquare,
  Package,
  FileText,
  GitCompare,
  Heart,
  FileSpreadsheet,
  Search,
  Settings,
  TrendingUp,
  Sparkles,
  Image as ImageIcon,
  Plus,
  X,
  ArrowUp,
  ArrowDown,
  CheckCircle2,
  SlidersHorizontal,
  Lock,
  GripVertical,
} from 'lucide-react';
import { CompareFieldConfig, SmartSearchConfig, SystemConfig } from '../../../types';

interface Props {
  draft: SystemConfig;
  setDraft: React.Dispatch<React.SetStateAction<SystemConfig>>;
  showToast: (msg: string, type?: 'success' | 'info' | 'warning' | 'error') => void;
  highlightAnchorId?: string | null;
}

type GroupId = 'conversion' | 'decision' | 'retention';

interface ServiceDef {
  id: 'inquiry' | 'sample' | 'compare' | 'pdf' | 'search' | 'favorites' | 'export';
  group: GroupId;
  flagKey: keyof SystemConfig['featureFlags'] | null;
  name: string;
  roleTag: string;
  roiBadge: string;
  desc: string;
  icon: React.FC<{ className?: string }>;
  accentBg: string;
  accentText: string;
  configurable: boolean;
}

const GROUPS: { id: GroupId; title: string; subtitle: string; badgeClass: string }[] = [
  {
    id: 'conversion',
    title: '核心转化 · 线索与商机收口',
    subtitle: '直接承接高意向采购需求，缩短成交路径',
    badgeClass: 'bg-orange-50 text-orange-700 border-orange-200',
  },
  {
    id: 'decision',
    title: '决策加速 · 专业选型与对比',
    subtitle: '帮助研发与采购快速锁定型号、降低选型门槛',
    badgeClass: 'bg-blue-50 text-blue-700 border-blue-200',
  },
  {
    id: 'retention',
    title: '留存协同 · 清单沉淀与内部流转',
    subtitle: '提升客户复访粘性，便于跨部门评审与汇报',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
];

const SERVICES: ServiceDef[] = [
  {
    id: 'inquiry',
    group: 'conversion',
    flagKey: 'enableInquiry',
    name: '加入询价 / 获取报价',
    roleTag: '终极转化入口',
    roiBadge: '询价转化 +32%',
    desc: 'B2B 页面的核心商机入口，支持批量加入询价篮并 24h 内对接专属报价。',
    icon: MessageSquare,
    accentBg: 'bg-orange-50',
    accentText: 'text-orange-600',
    configurable: false,
  },
  {
    id: 'sample',
    group: 'conversion',
    flagKey: 'enableSample',
    name: '申请样品',
    roleTag: '高意向验证',
    roiBadge: '样品转单 +28%',
    desc: '深度意向验证步骤，直通后台「样品申请表单」审核寄送，线索质量最高。',
    icon: Package,
    accentBg: 'bg-purple-50',
    accentText: 'text-purple-600',
    configurable: false,
  },
  {
    id: 'compare',
    group: 'decision',
    flagKey: 'enableCompare',
    name: '产品对比功能',
    roleTag: '缩短决策周期',
    roiBadge: '对比后询价 34.5%',
    desc: '支持表头主图 + 自定义图纸/图片字段 + 参数差异高亮，主动帮客户梳理差异。',
    icon: GitCompare,
    accentBg: 'bg-blue-50',
    accentText: 'text-blue-600',
    configurable: true,
  },
  {
    id: 'search',
    group: 'decision',
    flagKey: null,
    name: '智能联想搜索',
    roleTag: '秒级精准直达',
    roiBadge: '检索提效 3.2×',
    desc: '后台灵活配置可搜索字段与下拉结果展示模板（主图/标题/概要/属性/价格）。',
    icon: Search,
    accentBg: 'bg-indigo-50',
    accentText: 'text-indigo-600',
    configurable: true,
  },
  {
    id: 'pdf',
    group: 'decision',
    flagKey: null,
    name: 'PDF预览',
    roleTag: '工程师刚需',
    roiBadge: '留资率 +19%',
    desc: '在卡片与详情页直接预览/下载产品规格书 PDF，用专业资料换取高价值线索。',
    icon: FileText,
    accentBg: 'bg-cyan-50',
    accentText: 'text-cyan-600',
    configurable: true,
  },
  {
    id: 'favorites',
    group: 'retention',
    flagKey: 'enableFavorites',
    name: '加入收藏夹 / 我的产品清单',
    roleTag: '项目备选沉淀',
    roiBadge: '复访率 +42%',
    desc: '增加工程师与采购复访粘性，方便建立项目备选库并一键转入对比或询价。',
    icon: Heart,
    accentBg: 'bg-rose-50',
    accentText: 'text-rose-600',
    configurable: false,
  },
  {
    id: 'export',
    group: 'retention',
    flagKey: 'enableBatchExport',
    name: '产品数据导出',
    roleTag: '离线分析流转',
    roiBadge: '内部协作提效',
    desc: '快速批量导出选中型号的 CSV 参数明细表，支持团队离线评审与 ERP 导入。',
    icon: FileSpreadsheet,
    accentBg: 'bg-emerald-50',
    accentText: 'text-emerald-600',
    configurable: true,
  },
];

const COMPARE_DATASOURCE_FIELDS: {
  key: string;
  label: string;
  fieldType: 'text' | 'image';
}[] = [
  { key: 'model', label: '商品名称 / 型号', fieldType: 'text' },
  { key: 'brand', label: '品牌', fieldType: 'text' },
  { key: 'seriesName', label: '产品系列', fieldType: 'text' },
  { key: 'price', label: '参考单价', fieldType: 'text' },
  { key: 'coilVoltage', label: '线圈电压', fieldType: 'text' },
  { key: 'contactConfig', label: '触点配置', fieldType: 'text' },
  { key: 'ratedCurrent', label: '额定电流', fieldType: 'text' },
  { key: 'ratedVoltage', label: '额定电压', fieldType: 'text' },
  { key: 'mountType', label: '安装类型', fieldType: 'text' },
  { key: 'operatingTemp', label: '工作温度', fieldType: 'text' },
  { key: 'coilPower', label: '线圈功耗', fieldType: 'text' },
  { key: 'mechanicalLife', label: '机械寿命', fieldType: 'text' },
  { key: 'electricalLife', label: '电气寿命', fieldType: 'text' },
  { key: 'dimensions', label: '外形尺寸', fieldType: 'text' },
  { key: 'certifications', label: '安全认证', fieldType: 'text' },
  { key: 'stock', label: '库存状态', fieldType: 'text' },
  { key: 'description', label: '产品简介', fieldType: 'text' },
  { key: 'productImage', label: '产品图片', fieldType: 'image' },
  { key: 'dimImage', label: '外观尺寸图', fieldType: 'image' },
  { key: 'wiringImage', label: '接线示意图', fieldType: 'image' },
  { key: 'pinImage', label: '封装引脚图', fieldType: 'image' },
  { key: 'certImage', label: '认证标识图', fieldType: 'image' },
];

const SEARCHABLE_FIELD_OPTIONS = [
  { key: 'model', label: '产品标题', meta: 'model · 主键文本' },
  { key: 'brand', label: '品牌', meta: 'brand · 基础属性' },
  { key: 'seriesName', label: '产品系列', meta: 'seriesName · 分类属性' },
  { key: 'description', label: '产品简介', meta: 'description · 概要文本' },
  { key: 'coilVoltage', label: '线圈电压', meta: 'coilVoltage · 技术参数' },
  { key: 'contactConfig', label: '触点配置', meta: 'contactConfig · 技术参数' },
  { key: 'mountType', label: '安装方式', meta: 'mountType · 技术参数' },
  { key: 'features', label: '产品特点', meta: 'features · 标签数组' },
];

const SPEC_TAG_OPTIONS = [
  { key: 'brand', label: '品牌', meta: 'brand · 基础属性' },
  { key: 'seriesName', label: '产品系列', meta: 'seriesName · 分类属性' },
  { key: 'coilVoltage', label: '线圈电压', meta: 'coilVoltage · 电气参数' },
  { key: 'contactConfig', label: '触点配置', meta: 'contactConfig · 电气参数' },
  { key: 'ratedCurrent', label: '额定电流', meta: 'ratedCurrent · 电气参数' },
  { key: 'mountType', label: '安装方式', meta: 'mountType · 结构参数' },
];

const PREVIEW_SAMPLE_PRODUCTS = [
  {
    model: 'G5LE-1A4-DC12',
    brand: 'Omron',
    seriesName: '功率继电器',
    coilVoltage: '12VDC',
    contactConfig: 'SPST-NO',
    ratedCurrent: '10A',
    mountType: 'PCB',
    description: '小型大功率继电器，适用于家电、工业控制等领域',
    features: '高可靠性 小型化设计 低功耗',
    price: '¥45',
    stock: '有货',
    img: '/assets/relay-1.png',
  },
  {
    model: 'HF115F-012-1ZS3',
    brand: 'Hongfa',
    seriesName: '功率继电器',
    coilVoltage: '12VDC',
    contactConfig: 'SPDT',
    ratedCurrent: '16A',
    mountType: 'PCB',
    description: '超薄型功率继电器，业界领先的小型化设计',
    features: '超薄设计 大功率 高性价比',
    price: '¥38',
    stock: '有货',
    img: '/assets/relay-2.png',
  },
  {
    model: 'V23234-A1001-X036',
    brand: 'TE',
    seriesName: '车用继电器',
    coilVoltage: '12VDC',
    contactConfig: 'SPDT',
    ratedCurrent: '40A',
    mountType: '插座式',
    description: '汽车继电器，40A大电流，符合AEC-Q200标准',
    features: '耐高温 抗震动 汽车级认证',
    price: '¥85',
    stock: '有货',
    img: '/assets/relay-2.png',
  },
];

export const TouchpointsSection: React.FC<Props> = ({
  draft,
  setDraft,
  showToast,
  highlightAnchorId,
}) => {
  const [filterStatus, setFilterStatus] = useState<'all' | 'enabled' | 'disabled' | 'configurable'>('all');
  const [openModal, setOpenModal] = useState<'compare' | 'search' | 'pdf' | 'export' | null>(null);

  // Compare modal local state (including multi-select 新增字段 sub-modal)
  const [cmpAddModalOpen, setCmpAddModalOpen] = useState(false);
  const [cmpPendingKeys, setCmpPendingKeys] = useState<string[]>([]);
  const [cmpDragIdx, setCmpDragIdx] = useState<number | null>(null);
  const [cmpDragOverIdx, setCmpDragOverIdx] = useState<number | null>(null);

  const HEADER_IMAGE_OPTIONS = [
    { key: '', label: '不配置（前台为空不占位）' },
    { key: 'productImage', label: '产品主图 (productImage)' },
    { key: 'dimImage', label: '外观尺寸图 (dimImage)' },
    { key: 'wiringImage', label: '接线示意图 (wiringImage)' },
  ];
  const HEADER_TITLE_OPTIONS = [
    { key: '', label: '不配置（前台为空不占位）' },
    { key: 'model', label: '产品标题 / 型号 (model)' },
    { key: 'brand', label: '品牌 (brand)' },
    { key: 'seriesName', label: '产品系列 (seriesName)' },
    { key: 'description', label: '产品概要 (description)' },
  ];

  // Smart Search modal local state (interactive preview query)
  const [previewQuery, setPreviewQuery] = useState('12');

  // Simple field list for PDF & Export modals
  const [simpleFields, setSimpleFields] = useState<Record<'pdf' | 'export', string[]>>({
    pdf: ['产品规格书 PDF', '安装说明书 PDF'],
    export: ['型号', '品牌', '系列', '线圈电压', '触点配置', '额定电流', '价格', '库存'],
  });

  const isServiceEnabled = (svc: ServiceDef) => {
    if (svc.id === 'search') return draft.touchpointConfigs.smartSearch.enabled;
    if (!svc.flagKey) return true;
    return draft.featureFlags[svc.flagKey];
  };

  const toggleService = (svc: ServiceDef) => {
    if (svc.id === 'search') {
      setDraft((prev) => ({
        ...prev,
        touchpointConfigs: {
          ...prev.touchpointConfigs,
          smartSearch: {
            ...prev.touchpointConfigs.smartSearch,
            enabled: !prev.touchpointConfigs.smartSearch.enabled,
          },
        },
      }));
      return;
    }
    if (!svc.flagKey) {
      showToast(`「${svc.name}」为核心内置能力，默认保持开启`, 'info');
      return;
    }
    setDraft((prev) => ({
      ...prev,
      featureFlags: {
        ...prev.featureFlags,
        [svc.flagKey!]: !prev.featureFlags[svc.flagKey!],
      },
    }));
  };

  const enabledCount = SERVICES.filter(isServiceEnabled).length;
  const completenessPct = Math.round((enabledCount / SERVICES.length) * 100);

  const cmpCfg = draft.touchpointConfigs.compare;
  const ssCfg = draft.touchpointConfigs.smartSearch;

  const updateCompareCfg = (patch: Partial<SystemConfig['touchpointConfigs']['compare']>) =>
    setDraft((prev) => ({
      ...prev,
      touchpointConfigs: {
        ...prev.touchpointConfigs,
        compare: { ...prev.touchpointConfigs.compare, ...patch },
      },
    }));

  const updateSmartSearchCfg = (patch: Partial<SmartSearchConfig>) =>
    setDraft((prev) => ({
      ...prev,
      touchpointConfigs: {
        ...prev.touchpointConfigs,
        smartSearch: { ...prev.touchpointConfigs.smartSearch, ...patch },
      },
    }));

  const openCompareAddModal = () => {
    setCmpPendingKeys([]);
    setCmpAddModalOpen(true);
  };

  const togglePendingCompareField = (key: string) => {
    setCmpPendingKeys((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const confirmAddCompareFields = () => {
    if (cmpPendingKeys.length === 0) {
      setCmpAddModalOpen(false);
      return;
    }
    const existingKeys = new Set(cmpCfg.fields.map((f) => f.key));
    const additions: CompareFieldConfig[] = [];
    let nextOrder = cmpCfg.fields.length + 1;
    for (const key of cmpPendingKeys) {
      if (existingKeys.has(key)) continue;
      const meta = COMPARE_DATASOURCE_FIELDS.find((f) => f.key === key);
      if (!meta) continue;
      additions.push({
        id: `cmp-${meta.fieldType}-${Date.now()}-${nextOrder}`,
        key: meta.key,
        label: meta.label,
        alias: '',
        fieldType: meta.fieldType,
        position: 'content',
        enabled: true,
        order: nextOrder++,
      });
    }
    if (additions.length > 0) {
      updateCompareCfg({ fields: [...cmpCfg.fields, ...additions] });
      showToast(`已添加 ${additions.length} 个对比字段`, 'success');
    }
    setCmpPendingKeys([]);
    setCmpAddModalOpen(false);
  };

  const handleDropCompareField = (toIdx: number) => {
    if (cmpDragIdx === null) return;
    const fromIdx = cmpDragIdx;
    setCmpDragIdx(null);
    setCmpDragOverIdx(null);
    if (fromIdx === toIdx) return;
    const sorted = [...cmpCfg.fields].sort((a, b) => a.order - b.order);
    const [moved] = sorted.splice(fromIdx, 1);
    sorted.splice(toIdx, 0, moved);
    updateCompareCfg({ fields: sorted.map((f, i) => ({ ...f, order: i + 1 })) });
  };

  const moveCompareField = (idx: number, dir: -1 | 1) => {
    const sorted = [...cmpCfg.fields].sort((a, b) => a.order - b.order);
    const target = idx + dir;
    if (target < 0 || target >= sorted.length) return;
    [sorted[idx], sorted[target]] = [sorted[target], sorted[idx]];
    updateCompareCfg({ fields: sorted.map((f, i) => ({ ...f, order: i + 1 })) });
  };

  const getConfigSummary = (svc: ServiceDef): string | null => {
    if (svc.id === 'compare') {
      const imgCount = cmpCfg.fields.filter((f) => f.enabled && f.fieldType === 'image').length;
      const txtCount = cmpCfg.fields.filter((f) => f.enabled && f.fieldType === 'text').length;
      const hasImg =
        cmpCfg.headerImageFieldKey !== undefined
          ? Boolean(cmpCfg.headerImageFieldKey)
          : cmpCfg.showHeaderImage;
      const hasTitle =
        cmpCfg.headerTitleFieldKey !== undefined ? Boolean(cmpCfg.headerTitleFieldKey) : true;
      const fixedSummary = [hasImg ? '主图' : null, hasTitle ? '标题' : null].filter(Boolean).join('+');
      return `表头${fixedSummary ? `(${fixedSummary})` : '未配置'} · ${txtCount} 项参数 · ${imgCount} 项图片`;
    }
    if (svc.id === 'search') {
      const layoutLabel =
        ssCfg.layout === 'image-text'
          ? '图文列表'
          : ssCfg.layout === 'compact'
          ? '紧凑单行'
          : '参数卡片';
      const parts = [
        ssCfg.displayFields.showImage ? '图片' : null,
        '标题',
        ssCfg.displayFields.showSummary ? '概要' : null,
        ssCfg.displayFields.rightField === 'price'
          ? '价格'
          : ssCfg.displayFields.rightField === 'stock'
          ? '库存'
          : null,
      ].filter(Boolean);
      return `可搜 ${ssCfg.searchableFields.length} 字段 · ${layoutLabel} · 展示 ${parts.join('/')}`;
    }
    if (svc.id === 'pdf') return `已配置 ${simpleFields.pdf.length} 项规格书文档`;
    if (svc.id === 'export') return `已配置 ${simpleFields.export.length} 个导出列`;
    return null;
  };

  const matchesFilter = (svc: ServiceDef) => {
    const en = isServiceEnabled(svc);
    if (filterStatus === 'enabled') return en;
    if (filterStatus === 'disabled') return !en;
    if (filterStatus === 'configurable') return svc.configurable;
    return true;
  };

  return (
    <div className="space-y-5 text-xs">
      {/* Top Value Dashboard Strip */}
      <div
        data-guide-anchor="tp-overview"
        className={`rounded-xl border bg-gradient-to-r from-[#eff6ff] via-[#f5f8ff] to-white p-4 flex flex-wrap items-center justify-between gap-4 transition-all ${
          highlightAnchorId === 'tp-overview'
            ? 'border-[#2563eb] ring-2 ring-[#2563eb]/45 ring-offset-2 shadow-md'
            : 'border-blue-200'
        }`}
      >
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#2563eb]" />
            <span className="font-bold text-sm text-gray-900">B2B 转化价值触点闭环</span>
            <span className="px-2 py-0.5 rounded-full bg-blue-600 text-white text-[11px] font-semibold">
              已启用 {enabledCount} / {SERVICES.length}
            </span>
          </div>
          <p className="text-gray-600">
            按「核心转化 → 决策加速 → 留存协同」漏斗分层编排，支持深度配置字段与前台实时联动。
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-5">
          <div className="w-44 space-y-1">
            <div className="flex justify-between text-[11px]">
              <span className="text-gray-500">转化闭环完整度</span>
              <strong className="text-[#2563eb]">{completenessPct}%</strong>
            </div>
            <div className="h-2 rounded-full bg-blue-100 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#2563eb] to-[#06b6d4] transition-all"
                style={{ width: `${completenessPct}%` }}
              />
            </div>
          </div>

          <div className="flex items-center gap-1.5 bg-white p-1 rounded-lg border border-gray-200">
            {([
              ['all', '全部'],
              ['enabled', '已启用'],
              ['disabled', '未启用'],
              ['configurable', '可配置'],
            ] as const).map(([id, label]) => (
              <button
                key={id}
                onClick={() => setFilterStatus(id)}
                className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                  filterStatus === id
                    ? 'bg-[#2563eb] text-white'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 3 Funnel Value Groups */}
      <div className="space-y-6">
        {GROUPS.map((group) => {
          const groupItems = SERVICES.filter((s) => s.group === group.id && matchesFilter(s));
          if (groupItems.length === 0) return null;
          return (
            <div key={group.id} className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className={`px-2.5 py-0.5 rounded-md border font-bold text-xs ${group.badgeClass}`}>
                    {group.title}
                  </span>
                  <span className="text-gray-400">{group.subtitle}</span>
                </div>
                <span className="text-[11px] text-gray-400">{groupItems.length} 项服务</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {groupItems.map((svc) => {
                  const Icon = svc.icon;
                  const enabled = isServiceEnabled(svc);
                  const summary = getConfigSummary(svc);
                  return (
                    <div
                      key={svc.id}
                      data-guide-anchor={`tp-card-${svc.id}`}
                      className={`rounded-xl border p-4 flex flex-col justify-between transition-all ${
                        highlightAnchorId === `tp-card-${svc.id}`
                          ? 'bg-blue-50/40 border-[#2563eb] ring-2 ring-[#2563eb]/45 ring-offset-2 shadow-md'
                          : enabled
                          ? 'bg-white border-blue-200/90 shadow-xs hover:shadow-md hover:border-blue-400'
                          : 'bg-gray-50/70 border-gray-200 opacity-80'
                      }`}
                    >
                      <div className="space-y-3">
                        {/* Card Top: Icon + Title + Role + Toggle */}
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-start gap-3">
                            <div
                              className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${svc.accentBg} ${svc.accentText}`}
                            >
                              <Icon className="w-5 h-5" />
                            </div>
                            <div>
                              <div className="font-bold text-sm text-gray-900">{svc.name}</div>
                              <div className="flex flex-wrap items-center gap-1.5 mt-1">
                                <span className="px-1.5 py-0.5 rounded bg-gray-100 text-gray-600 text-[10px] font-medium">
                                  {svc.roleTag}
                                </span>
                                <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 text-[10px] font-semibold">
                                  <TrendingUp className="w-2.5 h-2.5" /> {svc.roiBadge}
                                </span>
                              </div>
                            </div>
                          </div>

                          <label className="relative inline-flex items-center cursor-pointer flex-shrink-0">
                            <input
                              type="checkbox"
                              checked={enabled}
                              onChange={() => toggleService(svc)}
                              className="sr-only peer"
                            />
                            <div className="w-9 h-5 bg-gray-200 rounded-full peer peer-checked:bg-[#2563eb] after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:after:translate-x-4" />
                          </label>
                        </div>

                        <p className="text-gray-600 leading-relaxed">{svc.desc}</p>

                        {/* Live Configuration Summary Pill */}
                        {summary && (
                          <div className="px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200/80 text-[11px] text-slate-600 flex items-center gap-1.5">
                            <SlidersHorizontal className="w-3 h-3 text-blue-500 flex-shrink-0" />
                            <span className="truncate" title={summary}>
                              {summary}
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Card Footer */}
                      <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between">
                        <span
                          className={`inline-flex items-center gap-1 text-[11px] font-semibold ${
                            enabled ? 'text-emerald-600' : 'text-gray-400'
                          }`}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {enabled ? '前台已生效' : '已停用'}
                        </span>

                        {svc.configurable && (
                          <button
                            onClick={() =>
                              setOpenModal(svc.id as 'compare' | 'search' | 'pdf' | 'export')
                            }
                            className="h-7 px-3 rounded-md bg-blue-50 hover:bg-blue-600 text-blue-700 hover:text-white border border-blue-200 hover:border-blue-600 font-semibold flex items-center gap-1 transition-colors"
                          >
                            <Settings className="w-3.5 h-3.5" /> 配置服务
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* ================= MODAL 1: 服务配置：产品对比功能 (主图 + 自定义图片字段) ================= */}
      {openModal === 'compare' && (
        <div className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between bg-gray-50">
              <div>
                <h3 className="font-bold text-sm text-gray-900">服务配置：产品对比功能</h3>
                <p className="text-[11px] text-gray-500 mt-0.5">
                  配置前台对比表头默认主图，以及对比内容区中的参数字段与自定义图片字段
                </p>
              </div>
              <button onClick={() => setOpenModal(null)} className="p-1.5 rounded hover:bg-gray-200">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-5">
              {/* Top Fixed Fields: 图片 & 标题 (Locked, NOT draggable; unconfigured = empty & no placeholder on frontend) */}
              <div className="p-4 rounded-xl bg-blue-50/50 border border-blue-200 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Lock className="w-4 h-4 text-[#2563eb]" />
                    <span className="font-bold text-gray-900">固定字段（对比表头）</span>
                    <span className="px-2 py-0.5 rounded bg-blue-100 text-[#2563eb] text-[10px] font-semibold">
                      不可拖拽排序
                    </span>
                  </div>
                  <span className="text-[11px] text-gray-500">
                    未配置时前台展示为空且不占位
                  </span>
                </div>

                <div className="space-y-2">
                  {/* Fixed Row 1: 图片 */}
                  <div className="p-3 rounded-lg bg-white border border-blue-100 flex flex-wrap items-center justify-between gap-2.5">
                    <div className="flex items-center gap-2">
                      <Lock className="w-3.5 h-3.5 text-gray-400" />
                      <ImageIcon className="w-3.5 h-3.5 text-[#2563eb]" />
                      <span className="font-semibold text-gray-800">图片</span>
                      <span className="px-1.5 py-0.5 rounded bg-gray-100 text-gray-500 text-[10px]">
                        固定 · 标题上方
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        value={
                          cmpCfg.headerImageFieldKey !== undefined
                            ? cmpCfg.headerImageFieldKey
                            : cmpCfg.showHeaderImage
                            ? 'productImage'
                            : ''
                        }
                        onChange={(e) => {
                          const val = e.target.value;
                          updateCompareCfg({
                            headerImageFieldKey: val,
                            showHeaderImage: Boolean(val),
                          });
                        }}
                        className="h-8 px-2.5 border border-gray-300 rounded-md bg-white text-[11px] min-w-[200px]"
                      >
                        {HEADER_IMAGE_OPTIONS.map((opt) => (
                          <option key={opt.key || 'none'} value={opt.key}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                      {Boolean(
                        cmpCfg.headerImageFieldKey !== undefined
                          ? cmpCfg.headerImageFieldKey
                          : cmpCfg.showHeaderImage
                      ) && (
                        <div className="inline-flex rounded-md border border-gray-200 overflow-hidden text-[11px]">
                          {(['4:3', '1:1'] as const).map((r) => (
                            <button
                              key={r}
                              type="button"
                              onClick={() => updateCompareCfg({ headerImageRatio: r })}
                              className={`px-2 py-1 font-medium ${
                                cmpCfg.headerImageRatio === r
                                  ? 'bg-[#2563eb] text-white'
                                  : 'bg-white text-gray-600 hover:bg-gray-50'
                              }`}
                            >
                              {r}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Fixed Row 2: 标题 */}
                  <div className="p-3 rounded-lg bg-white border border-blue-100 flex flex-wrap items-center justify-between gap-2.5">
                    <div className="flex items-center gap-2">
                      <Lock className="w-3.5 h-3.5 text-gray-400" />
                      <FileText className="w-3.5 h-3.5 text-[#2563eb]" />
                      <span className="font-semibold text-gray-800">标题</span>
                      <span className="px-1.5 py-0.5 rounded bg-gray-100 text-gray-500 text-[10px]">
                        固定 · 主图下方
                      </span>
                    </div>
                    <select
                      value={
                        cmpCfg.headerTitleFieldKey !== undefined
                          ? cmpCfg.headerTitleFieldKey
                          : 'model'
                      }
                      onChange={(e) =>
                        updateCompareCfg({ headerTitleFieldKey: e.target.value })
                      }
                      className="h-8 px-2.5 border border-gray-300 rounded-md bg-white text-[11px] min-w-[200px]"
                    >
                      {HEADER_TITLE_OPTIONS.map((opt) => (
                        <option key={opt.key || 'none'} value={opt.key}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Configured Compare Content Fields List (Unified + 添加字段 Modal + Drag Reorder + Alias Fallback) */}
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="font-bold text-gray-900">
                      对比内容区字段（共 {cmpCfg.fields.length} 项 · 支持拖拽排序）
                    </div>
                    <div className="text-[11px] text-gray-400 mt-0.5">
                      别名留空时前台默认展示原字段名称；支持添加文本与图片类数据源字段
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={openCompareAddModal}
                    className="h-8 px-3.5 rounded-md bg-[#2563eb] hover:bg-blue-700 text-white text-xs font-semibold inline-flex items-center gap-1 shadow-2xs transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" /> 添加字段
                  </button>
                </div>
                <div className="divide-y divide-gray-100 border border-gray-200 rounded-xl max-h-72 overflow-y-auto">
                  {[...cmpCfg.fields]
                    .sort((a, b) => a.order - b.order)
                    .map((f, idx, arr) => {
                      const isDragging = cmpDragIdx === idx;
                      const isDragOver = cmpDragOverIdx === idx && cmpDragIdx !== idx;
                      return (
                        <div
                          key={f.id}
                          draggable
                          onDragStart={() => setCmpDragIdx(idx)}
                          onDragOver={(e) => {
                            e.preventDefault();
                            setCmpDragOverIdx(idx);
                          }}
                          onDragLeave={() => {
                            if (cmpDragOverIdx === idx) setCmpDragOverIdx(null);
                          }}
                          onDrop={(e) => {
                            e.preventDefault();
                            handleDropCompareField(idx);
                          }}
                          onDragEnd={() => {
                            setCmpDragIdx(null);
                            setCmpDragOverIdx(null);
                          }}
                          className={`flex items-center justify-between gap-2 px-3 py-2 transition-all cursor-grab active:cursor-grabbing ${
                            isDragging ? 'opacity-45 bg-gray-50' : 'bg-white'
                          } ${isDragOver ? 'ring-2 ring-inset ring-[#2563eb] bg-blue-50/40' : ''}`}
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <GripVertical className="w-3.5 h-3.5 text-gray-300 flex-shrink-0" />
                            <input
                              type="checkbox"
                              checked={f.enabled}
                              onChange={() =>
                                updateCompareCfg({
                                  fields: cmpCfg.fields.map((x) =>
                                    x.id === f.id ? { ...x, enabled: !x.enabled } : x
                                  ),
                                })
                              }
                            />
                            <span
                              className={`px-1.5 py-0.5 rounded text-[10px] font-semibold flex-shrink-0 ${
                                f.fieldType === 'image'
                                  ? 'bg-purple-100 text-purple-700'
                                  : 'bg-gray-100 text-gray-600'
                              }`}
                            >
                              {f.fieldType === 'image' ? '自定义图片' : '数据源字段'}
                            </span>
                            <span className="font-medium text-gray-800 truncate">{f.label}</span>
                          </div>
                          <div className="flex items-center gap-1.5 flex-shrink-0">
                            <input
                              value={f.alias}
                              onChange={(e) =>
                                updateCompareCfg({
                                  fields: cmpCfg.fields.map((x) =>
                                    x.id === f.id ? { ...x, alias: e.target.value } : x
                                  ),
                                })
                              }
                              placeholder={`默认：${f.label}`}
                              className="w-32 h-7 px-2 border border-gray-300 rounded text-[11px]"
                            />
                            <button
                              disabled={idx === 0}
                              onClick={() => moveCompareField(idx, -1)}
                              className="p-1 rounded border border-gray-200 disabled:opacity-30"
                              title="上移"
                            >
                              <ArrowUp className="w-3 h-3" />
                            </button>
                            <button
                              disabled={idx === arr.length - 1}
                              onClick={() => moveCompareField(idx, 1)}
                              className="p-1 rounded border border-gray-200 disabled:opacity-30"
                              title="下移"
                            >
                              <ArrowDown className="w-3 h-3" />
                            </button>
                            <button
                              onClick={() =>
                                updateCompareCfg({
                                  fields: cmpCfg.fields.filter((x) => x.id !== f.id),
                                })
                              }
                              className="p-1 text-red-400 hover:text-red-600"
                              title="移除"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>
            </div>

            <div className="px-6 py-3.5 border-t border-gray-200 bg-gray-50 flex justify-end gap-2">
              <button
                onClick={() => setOpenModal(null)}
                className="h-8 px-4 rounded-md border border-gray-300 text-gray-700"
              >
                关闭
              </button>
              <button
                onClick={() => {
                  showToast('对比字段配置已暂存，点击页面底部「保存」即可实时同步前台', 'success');
                  setOpenModal(null);
                }}
                className="h-8 px-5 rounded-md bg-[#2563eb] text-white font-semibold"
              >
                确 定
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= SUB-MODAL: 新增字段 (1:1 Match to Reference Screenshot, All Datasource Fields Multi-Select) ================= */}
      {openModal === 'compare' && cmpAddModalOpen && (
        <div className="fixed inset-0 z-[60] bg-black/50 backdrop-blur-[1px] flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg max-h-[86vh] flex flex-col overflow-hidden">
            {/* Header */}
            <div className="px-6 py-4 border-b border-gray-200 flex items-start justify-between gap-3">
              <div>
                <h3 className="font-bold text-[15px] text-gray-900">新增字段</h3>
                <p className="text-[12px] text-gray-400 mt-0.5">
                  从下列可用字段中选择要添加到产品对比的字段（支持多选）
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCmpAddModalOpen(false)}
                className="p-1 rounded hover:bg-gray-100 text-gray-400 hover:text-gray-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body: All Datasource Fields (Text + Image) */}
            <div className="p-5 overflow-y-auto space-y-2 flex-1">
              {COMPARE_DATASOURCE_FIELDS.map((field) => {
                const alreadyAdded = cmpCfg.fields.some((f) => f.key === field.key);
                const selected = cmpPendingKeys.includes(field.key);
                return (
                  <button
                    key={field.key}
                    type="button"
                    disabled={alreadyAdded}
                    onClick={() => togglePendingCompareField(field.key)}
                    className={`w-full px-4 py-3 rounded-xl border text-left flex items-center justify-between transition-all ${
                      alreadyAdded
                        ? 'border-gray-100 bg-gray-50 text-gray-400 cursor-not-allowed'
                        : selected
                        ? 'border-[#2563eb] bg-[#eff6ff] text-[#1d4ed8] shadow-2xs'
                        : 'border-gray-200 bg-white text-gray-800 hover:border-blue-300 hover:bg-blue-50/30'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-[13px] font-medium truncate">{field.label}</span>
                      {field.fieldType === 'image' && (
                        <span
                          className={`px-1.5 py-0.5 rounded text-[10px] font-semibold inline-flex items-center gap-1 ${
                            alreadyAdded
                              ? 'bg-gray-200 text-gray-500'
                              : 'bg-purple-100 text-purple-700'
                          }`}
                        >
                          <ImageIcon className="w-2.5 h-2.5" /> 图片字段
                        </span>
                      )}
                    </div>

                    <div className="flex-shrink-0">
                      {alreadyAdded ? (
                        <span className="text-[11px] text-gray-400">已添加</span>
                      ) : selected ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#2563eb] text-white text-[10px] font-semibold">
                          <CheckCircle2 className="w-3 h-3" /> 已选
                        </span>
                      ) : (
                        <Plus className="w-4 h-4 text-gray-400" />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Footer */}
            <div className="px-6 py-3.5 border-t border-gray-200 bg-gray-50/70 flex items-center justify-between">
              <span className="text-[11px] text-gray-500">
                已选择 <strong className="text-[#2563eb]">{cmpPendingKeys.length}</strong> 项待添加
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setCmpAddModalOpen(false)}
                  className="h-8 px-4 rounded-md border border-gray-300 bg-white text-gray-700 text-xs hover:bg-gray-50"
                >
                  关闭
                </button>
                <button
                  type="button"
                  onClick={confirmAddCompareFields}
                  className="h-8 px-5 rounded-md bg-[#2563eb] hover:bg-blue-700 text-white text-xs font-semibold"
                >
                  确定{cmpPendingKeys.length > 0 ? ` (${cmpPendingKeys.length})` : ''}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL 2: 服务配置：智能联想搜索 (左侧下拉配置 + 右侧常驻1:1实时预览) ================= */}
      {openModal === 'search' && (
        <div className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-5xl max-h-[90vh] flex flex-col overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between bg-gray-50">
              <div>
                <h3 className="font-bold text-sm text-gray-900">服务配置：智能联想搜索</h3>
                <p className="text-[11px] text-gray-500 mt-0.5">
                  从当前绑定数据源下拉选择「可搜索字段」与「结果展示附属字段」，右侧实时所见即所得
                </p>
              </div>
              <button onClick={() => setOpenModal(null)} className="p-1.5 rounded hover:bg-gray-200">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* LEFT COLUMN: Configuration Controls */}
                <div className="lg:col-span-7 space-y-5">
                  {/* Block A: 可搜索字段配置 (Dropdown + Add) */}
                  <div className="p-4 rounded-xl border border-gray-200 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="font-bold text-gray-900">
                        1. 可搜索字段配置（从数据源下拉选择）
                      </div>
                      <span className="text-[11px] text-blue-600 font-semibold">
                        已绑定 {ssCfg.searchableFields.length} 个字段
                      </span>
                    </div>

                    <div>
                      <select
                        value=""
                        onChange={(e) => {
                          const val = e.target.value;
                          if (!val) return;
                          if (ssCfg.searchableFields.includes(val)) {
                            showToast('该字段已在可搜索列表中', 'warning');
                            return;
                          }
                          updateSmartSearchCfg({
                            searchableFields: [...ssCfg.searchableFields, val],
                          });
                        }}
                        className="w-full h-8 px-2.5 border border-gray-300 rounded-md bg-white text-gray-700"
                      >
                        <option value="">选择数据源字段即可直接添加...</option>
                        {SEARCHABLE_FIELD_OPTIONS.map((opt) => {
                          const added = ssCfg.searchableFields.includes(opt.key);
                          return (
                            <option key={opt.key} value={opt.key} disabled={added}>
                              {opt.label} ({opt.meta}){added ? ' — 已添加' : ''}
                            </option>
                          );
                        })}
                      </select>
                    </div>

                    {/* Selected Searchable Field Tags */}
                    <div className="flex flex-wrap gap-2">
                      {ssCfg.searchableFields.map((fk) => {
                        const meta = SEARCHABLE_FIELD_OPTIONS.find((o) => o.key === fk);
                        return (
                          <span
                            key={fk}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-blue-50 border border-blue-200 text-blue-800 font-medium"
                          >
                            <span>{meta?.label ?? fk}</span>
                            <button
                              onClick={() => {
                                if (ssCfg.searchableFields.length <= 1) {
                                  showToast('至少保留 1 个可搜索字段', 'warning');
                                  return;
                                }
                                updateSmartSearchCfg({
                                  searchableFields: ssCfg.searchableFields.filter((k) => k !== fk),
                                });
                              }}
                              className="text-blue-400 hover:text-red-600"
                              title="移除字段"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </span>
                        );
                      })}
                    </div>

                    {/* Max Suggestions (0 = all, N = top N) */}
                    <div className="pt-2 border-t border-gray-100 space-y-2">
                      <div className="flex flex-wrap items-center gap-5 text-gray-700">
                        <label className="flex items-center gap-2">
                          <span className="font-medium">最大联想条数：</span>
                          <input
                            type="number"
                            min={0}
                            value={ssCfg.maxSuggestions}
                            onChange={(e) =>
                              updateSmartSearchCfg({
                                maxSuggestions: Math.max(0, Math.floor(Number(e.target.value) || 0)),
                              })
                            }
                            className="w-16 h-7 px-2 border border-gray-300 rounded text-center font-semibold"
                          />
                          <span className="text-gray-400">
                            {ssCfg.maxSuggestions === 0
                              ? '（当前：0 = 展示全部匹配数据）'
                              : `（当前：仅展示前 ${ssCfg.maxSuggestions} 条）`}
                          </span>
                        </label>
                        <label className="flex items-center gap-1.5 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={ssCfg.highlightKeyword}
                            onChange={(e) =>
                              updateSmartSearchCfg({ highlightKeyword: e.target.checked })
                            }
                          />
                          <span>高亮命中关键词</span>
                        </label>
                      </div>
                      <p className="text-[11px] text-gray-500 bg-gray-50 px-2.5 py-1.5 rounded border border-gray-100">
                        说明：0 代表联想全部匹配数据，输入其他自然数 N 则仅展示前 N 条；点击任意联想结果直达商品详情。
                      </p>
                    </div>
                  </div>

                  {/* Block B: 结果展示字段与布局配置 */}
                  <div className="p-4 rounded-xl border border-gray-200 space-y-4">
                    <div className="font-bold text-gray-900">
                      2. 搜索结果展示字段与布局配置
                    </div>

                    {/* Layout Selector */}
                    <div className="grid grid-cols-3 gap-2">
                      {([
                        ['image-text', '图文列表', '左图右文最直观'],
                        ['compact', '紧凑单行', '高密度型号速查'],
                        ['spec-card', '参数卡片', '突出电气参数标签'],
                      ] as const).map(([id, label, desc]) => (
                        <button
                          key={id}
                          onClick={() => updateSmartSearchCfg({ layout: id })}
                          className={`p-2.5 rounded-lg border text-left transition-all ${
                            ssCfg.layout === id
                              ? 'border-blue-600 bg-blue-50/70 ring-1 ring-blue-200'
                              : 'border-gray-200 hover:border-blue-300'
                          }`}
                        >
                          <div className="font-bold text-gray-900">{label}</div>
                          <div className="text-[11px] text-gray-500 mt-0.5">{desc}</div>
                        </button>
                      ))}
                    </div>

                    {/* Core Display Slots + Right Field */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1.5">
                        <div className="font-semibold text-gray-700">核心展示槽位</div>
                        <div className="flex flex-wrap gap-3">
                          <label className="flex items-center gap-1.5 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={ssCfg.displayFields.showImage}
                              onChange={(e) =>
                                updateSmartSearchCfg({
                                  displayFields: {
                                    ...ssCfg.displayFields,
                                    showImage: e.target.checked,
                                  },
                                })
                              }
                            />
                            <span>缩略图</span>
                          </label>
                          <label className="flex items-center gap-1.5 opacity-60">
                            <input type="checkbox" checked disabled />
                            <span>标题（必选）</span>
                          </label>
                          <label className="flex items-center gap-1.5 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={ssCfg.displayFields.showSummary}
                              onChange={(e) =>
                                updateSmartSearchCfg({
                                  displayFields: {
                                    ...ssCfg.displayFields,
                                    showSummary: e.target.checked,
                                  },
                                })
                              }
                            />
                            <span>概要简介</span>
                          </label>
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <div className="font-semibold text-gray-700">右侧突出字段</div>
                        <select
                          value={ssCfg.displayFields.rightField}
                          onChange={(e) =>
                            updateSmartSearchCfg({
                              displayFields: {
                                ...ssCfg.displayFields,
                                rightField: e.target.value as 'price' | 'stock' | 'none',
                              },
                            })
                          }
                          className="w-full h-8 px-2.5 border border-gray-300 rounded-md bg-white"
                        >
                          <option value="price">参考单价 (price)</option>
                          <option value="stock">库存状态 (stock)</option>
                          <option value="none">不显示</option>
                        </select>
                      </div>
                    </div>

                    {/* Spec Tags Dropdown + Add (Dynamic Data-Source Selection) */}
                    <div className="space-y-2.5 pt-2 border-t border-gray-100">
                      <div className="flex items-center justify-between">
                        <div className="font-semibold text-gray-700">
                          附属展示字段（从数据源下拉选择，最多 4 项）
                        </div>
                        <span className="text-[11px] text-gray-400">
                          {ssCfg.displayFields.specTags.length} / 4
                        </span>
                      </div>
                      <div>
                        <select
                          value=""
                          onChange={(e) => {
                            const val = e.target.value;
                            if (!val) return;
                            const cur = ssCfg.displayFields.specTags;
                            if (cur.includes(val)) {
                              showToast('该附属字段已添加', 'warning');
                              return;
                            }
                            if (cur.length >= 4) {
                              showToast('附属展示字段最多选择 4 项，避免下拉卡片拥挤', 'warning');
                              return;
                            }
                            updateSmartSearchCfg({
                              displayFields: {
                                ...ssCfg.displayFields,
                                specTags: [...cur, val],
                              },
                            });
                          }}
                          className="w-full h-8 px-2.5 border border-gray-300 rounded-md bg-white text-gray-700"
                        >
                          <option value="">选择附属字段即可直接添加（默认不选）...</option>
                          {SPEC_TAG_OPTIONS.map((tag) => {
                            const added = ssCfg.displayFields.specTags.includes(tag.key);
                            return (
                              <option key={tag.key} value={tag.key} disabled={added}>
                                {tag.label} ({tag.meta}){added ? ' — 已添加' : ''}
                              </option>
                            );
                          })}
                        </select>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {ssCfg.displayFields.specTags.length === 0 ? (
                          <span className="text-gray-400 text-[11px]">暂未添加附属字段</span>
                        ) : (
                          ssCfg.displayFields.specTags.map((tk) => {
                            const meta = SPEC_TAG_OPTIONS.find((t) => t.key === tk);
                            return (
                              <span
                                key={tk}
                                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-indigo-50 border border-indigo-200 text-indigo-800 font-medium"
                              >
                                <span>{meta?.label ?? tk}</span>
                                <button
                                  onClick={() =>
                                    updateSmartSearchCfg({
                                      displayFields: {
                                        ...ssCfg.displayFields,
                                        specTags: ssCfg.displayFields.specTags.filter(
                                          (k) => k !== tk
                                        ),
                                      },
                                    })
                                  }
                                  className="text-indigo-400 hover:text-red-600"
                                >
                                  <X className="w-3 h-3" />
                                </button>
                              </span>
                            );
                          })
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* RIGHT COLUMN: Prominent Sticky 1:1 Live Dropdown Preview */}
                <div className="lg:col-span-5 lg:sticky lg:top-0">
                  <div className="rounded-xl border-2 border-blue-200 bg-gradient-to-b from-blue-50/60 to-slate-50 p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-blue-900 flex items-center gap-1.5">
                        <Sparkles className="w-4 h-4 text-blue-600" />
                        1:1 实时联想预览
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-blue-600 text-white text-[10px] font-semibold">
                        切换配置即时更新
                      </span>
                    </div>

                    {/* Interactive Mock Search Input */}
                    <div className="relative">
                      <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        value={previewQuery}
                        onChange={(e) => setPreviewQuery(e.target.value)}
                        placeholder="输入关键词测试（如 12 / Omron）"
                        className="w-full h-9 pl-9 pr-3 rounded-lg border border-blue-300 bg-white text-xs outline-none focus:ring-2 focus:ring-blue-100"
                      />
                    </div>

                    {/* Live Dropdown Card */}
                    <div className="bg-white rounded-xl border border-gray-200 shadow-lg overflow-hidden">
                      <div className="px-3 py-1.5 bg-gray-50 border-b border-gray-100 flex justify-between text-[10px] text-gray-500">
                        <span>
                          智能联想匹配（{ssCfg.maxSuggestions === 0 ? '展示全部匹配' : `最多展示 ${ssCfg.maxSuggestions} 条`}）
                        </span>
                        <span>点击直达详情</span>
                      </div>
                      <div className="divide-y divide-gray-100">
                        {(() => {
                          const matched = PREVIEW_SAMPLE_PRODUCTS.filter((item) => {
                            const kw = previewQuery.trim().toLowerCase();
                            if (!kw) return true;
                            return ssCfg.searchableFields.some((fk) =>
                              String(item[fk as keyof typeof item] ?? '')
                                .toLowerCase()
                                .includes(kw)
                            );
                          });
                          return ssCfg.maxSuggestions > 0
                            ? matched.slice(0, ssCfg.maxSuggestions)
                            : matched;
                        })().map((item) => (
                            <div
                              key={item.model}
                              className={`flex items-center gap-2.5 ${
                                ssCfg.layout === 'compact' ? 'px-3 py-2' : 'p-3'
                              }`}
                            >
                              {ssCfg.displayFields.showImage && (
                                <img
                                  src={item.img}
                                  alt={item.model}
                                  className={`rounded-md bg-gray-100 object-contain flex-shrink-0 border border-gray-100 ${
                                    ssCfg.layout === 'compact' ? 'w-8 h-8' : 'w-12 h-11'
                                  }`}
                                />
                              )}
                              <div className="flex-1 min-w-0">
                                <div className="font-bold text-gray-900 truncate">{item.model}</div>
                                {ssCfg.displayFields.showSummary && ssCfg.layout !== 'compact' && (
                                  <div className="text-[11px] text-gray-500 truncate mt-0.5">
                                    {item.description}
                                  </div>
                                )}
                                {ssCfg.displayFields.specTags.length > 0 && (
                                  <div className="flex flex-wrap gap-1 mt-1">
                                    {ssCfg.displayFields.specTags.map((tk) => (
                                      <span
                                        key={tk}
                                        className={`px-1.5 py-0.5 rounded text-[10px] ${
                                          ssCfg.layout === 'spec-card'
                                            ? 'bg-blue-50 text-blue-700 border border-blue-100'
                                            : 'bg-gray-100 text-gray-600'
                                        }`}
                                      >
                                        {item[tk as keyof typeof item]}
                                      </span>
                                    ))}
                                  </div>
                                )}
                              </div>
                              {ssCfg.displayFields.rightField !== 'none' && (
                                <div className="text-right flex-shrink-0 font-bold text-blue-600">
                                  {ssCfg.displayFields.rightField === 'price'
                                    ? item.price
                                    : item.stock}
                                </div>
                              )}
                            </div>
                          ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="px-6 py-3.5 border-t border-gray-200 bg-gray-50 flex justify-end gap-2">
              <button
                onClick={() => setOpenModal(null)}
                className="h-8 px-4 rounded-md border border-gray-300 text-gray-700"
              >
                关闭
              </button>
              <button
                onClick={() => {
                  showToast('智能联想搜索配置已暂存，点击页面底部「保存」即刻生效', 'success');
                  setOpenModal(null);
                }}
                className="h-8 px-5 rounded-md bg-[#2563eb] text-white font-semibold"
              >
                确 定
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= SUB-MODAL: 新增字段 (1:1 Match to Reference Screenshot, All Datasource Fields Multi-Select) ================= */}
      {openModal === 'compare' && cmpAddModalOpen && (
        <div className="fixed inset-0 z-[60] bg-black/50 backdrop-blur-[1px] flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg max-h-[86vh] flex flex-col overflow-hidden">
            {/* Header */}
            <div className="px-6 py-4 border-b border-gray-200 flex items-start justify-between gap-3">
              <div>
                <h3 className="font-bold text-[15px] text-gray-900">新增字段</h3>
                <p className="text-[12px] text-gray-400 mt-0.5">
                  从下列可用字段中选择要添加到产品对比的字段（支持多选）
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCmpAddModalOpen(false)}
                className="p-1 rounded hover:bg-gray-100 text-gray-400 hover:text-gray-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body: All Datasource Fields (Text + Image) */}
            <div className="p-5 overflow-y-auto space-y-2 flex-1">
              {COMPARE_DATASOURCE_FIELDS.map((field) => {
                const alreadyAdded = cmpCfg.fields.some((f) => f.key === field.key);
                const selected = cmpPendingKeys.includes(field.key);
                return (
                  <button
                    key={field.key}
                    type="button"
                    disabled={alreadyAdded}
                    onClick={() => togglePendingCompareField(field.key)}
                    className={`w-full px-4 py-3 rounded-xl border text-left flex items-center justify-between transition-all ${
                      alreadyAdded
                        ? 'border-gray-100 bg-gray-50 text-gray-400 cursor-not-allowed'
                        : selected
                        ? 'border-[#2563eb] bg-[#eff6ff] text-[#1d4ed8] shadow-2xs'
                        : 'border-gray-200 bg-white text-gray-800 hover:border-blue-300 hover:bg-blue-50/30'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-[13px] font-medium truncate">{field.label}</span>
                      {field.fieldType === 'image' && (
                        <span
                          className={`px-1.5 py-0.5 rounded text-[10px] font-semibold inline-flex items-center gap-1 ${
                            alreadyAdded
                              ? 'bg-gray-200 text-gray-500'
                              : 'bg-purple-100 text-purple-700'
                          }`}
                        >
                          <ImageIcon className="w-2.5 h-2.5" /> 图片字段
                        </span>
                      )}
                    </div>

                    <div className="flex-shrink-0">
                      {alreadyAdded ? (
                        <span className="text-[11px] text-gray-400">已添加</span>
                      ) : selected ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#2563eb] text-white text-[10px] font-semibold">
                          <CheckCircle2 className="w-3 h-3" /> 已选
                        </span>
                      ) : (
                        <Plus className="w-4 h-4 text-gray-400" />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Footer */}
            <div className="px-6 py-3.5 border-t border-gray-200 bg-gray-50/70 flex items-center justify-between">
              <span className="text-[11px] text-gray-500">
                已选择 <strong className="text-[#2563eb]">{cmpPendingKeys.length}</strong> 项待添加
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setCmpAddModalOpen(false)}
                  className="h-8 px-4 rounded-md border border-gray-300 bg-white text-gray-700 text-xs hover:bg-gray-50"
                >
                  关闭
                </button>
                <button
                  type="button"
                  onClick={confirmAddCompareFields}
                  className="h-8 px-5 rounded-md bg-[#2563eb] hover:bg-blue-700 text-white text-xs font-semibold"
                >
                  确定{cmpPendingKeys.length > 0 ? ` (${cmpPendingKeys.length})` : ''}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL 3: PDF / Export Simple Field Config ================= */}
      {(openModal === 'pdf' || openModal === 'export') && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-200 flex items-center justify-between">
              <h3 className="font-bold text-sm text-gray-900">
                服务配置：{openModal === 'pdf' ? 'PDF预览' : '产品数据导出'}
              </h3>
              <button onClick={() => setOpenModal(null)} className="p-1 rounded hover:bg-gray-100">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-3">
              <div className="text-gray-500">已配置字段：</div>
              <div className="flex flex-wrap gap-2">
                {simpleFields[openModal].map((f) => (
                  <span
                    key={f}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-blue-50 border border-blue-200 text-blue-800"
                  >
                    {f}
                    <button
                      onClick={() =>
                        setSimpleFields((prev) => ({
                          ...prev,
                          [openModal]: prev[openModal].filter((x) => x !== f),
                        }))
                      }
                      className="hover:text-red-600"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>
            <div className="px-5 py-3 border-t border-gray-200 bg-gray-50 flex justify-end gap-2">
              <button
                onClick={() => setOpenModal(null)}
                className="h-8 px-4 rounded-md bg-[#2563eb] text-white font-semibold"
              >
                确 定
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= SUB-MODAL: 新增字段 (1:1 Match to Reference Screenshot, All Datasource Fields Multi-Select) ================= */}
      {openModal === 'compare' && cmpAddModalOpen && (
        <div className="fixed inset-0 z-[60] bg-black/50 backdrop-blur-[1px] flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg max-h-[86vh] flex flex-col overflow-hidden">
            {/* Header */}
            <div className="px-6 py-4 border-b border-gray-200 flex items-start justify-between gap-3">
              <div>
                <h3 className="font-bold text-[15px] text-gray-900">新增字段</h3>
                <p className="text-[12px] text-gray-400 mt-0.5">
                  从下列可用字段中选择要添加到产品对比的字段（支持多选）
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCmpAddModalOpen(false)}
                className="p-1 rounded hover:bg-gray-100 text-gray-400 hover:text-gray-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body: All Datasource Fields (Text + Image) */}
            <div className="p-5 overflow-y-auto space-y-2 flex-1">
              {COMPARE_DATASOURCE_FIELDS.map((field) => {
                const alreadyAdded = cmpCfg.fields.some((f) => f.key === field.key);
                const selected = cmpPendingKeys.includes(field.key);
                return (
                  <button
                    key={field.key}
                    type="button"
                    disabled={alreadyAdded}
                    onClick={() => togglePendingCompareField(field.key)}
                    className={`w-full px-4 py-3 rounded-xl border text-left flex items-center justify-between transition-all ${
                      alreadyAdded
                        ? 'border-gray-100 bg-gray-50 text-gray-400 cursor-not-allowed'
                        : selected
                        ? 'border-[#2563eb] bg-[#eff6ff] text-[#1d4ed8] shadow-2xs'
                        : 'border-gray-200 bg-white text-gray-800 hover:border-blue-300 hover:bg-blue-50/30'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-[13px] font-medium truncate">{field.label}</span>
                      {field.fieldType === 'image' && (
                        <span
                          className={`px-1.5 py-0.5 rounded text-[10px] font-semibold inline-flex items-center gap-1 ${
                            alreadyAdded
                              ? 'bg-gray-200 text-gray-500'
                              : 'bg-purple-100 text-purple-700'
                          }`}
                        >
                          <ImageIcon className="w-2.5 h-2.5" /> 图片字段
                        </span>
                      )}
                    </div>

                    <div className="flex-shrink-0">
                      {alreadyAdded ? (
                        <span className="text-[11px] text-gray-400">已添加</span>
                      ) : selected ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#2563eb] text-white text-[10px] font-semibold">
                          <CheckCircle2 className="w-3 h-3" /> 已选
                        </span>
                      ) : (
                        <Plus className="w-4 h-4 text-gray-400" />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Footer */}
            <div className="px-6 py-3.5 border-t border-gray-200 bg-gray-50/70 flex items-center justify-between">
              <span className="text-[11px] text-gray-500">
                已选择 <strong className="text-[#2563eb]">{cmpPendingKeys.length}</strong> 项待添加
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setCmpAddModalOpen(false)}
                  className="h-8 px-4 rounded-md border border-gray-300 bg-white text-gray-700 text-xs hover:bg-gray-50"
                >
                  关闭
                </button>
                <button
                  type="button"
                  onClick={confirmAddCompareFields}
                  className="h-8 px-5 rounded-md bg-[#2563eb] hover:bg-blue-700 text-white text-xs font-semibold"
                >
                  确定{cmpPendingKeys.length > 0 ? ` (${cmpPendingKeys.length})` : ''}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
