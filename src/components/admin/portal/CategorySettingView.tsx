import React, { useState, useEffect } from 'react';
import {
  Settings,
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ChevronRight,
  Search,
  X,
  BookOpen,
  Database,
  GitBranch,
  Star,
  LayoutGrid,
  Palette,
  Languages,
  SlidersHorizontal,
  Plus,
  Upload,
  Clock,
  TrendingUp,
  ShieldCheck,
  Filter,
  GitCompare,
  ShoppingCart,
  HelpCircle,
  Send,
  Image as ImageIcon,
  PanelTop,
  Sparkles,
} from 'lucide-react';
import { useSystemConfig } from '../../../context/SystemConfigContext';
import {
  DetailModalSize,
  FilterLayout,
  HeaderMode,
  MobileIndicatorMode,
  MobilePanelMode,
  SeriesDisplayMode,
  StepContainerStyle,
  StepIndicatorStyle,
  StepResultCardStyle,
  StepWizardLayoutConfig,
  StepWizardResponsiveConfig,
  SystemConfig,
  ViewMode,
} from '../../../types';
import { PortalPreviewPane } from './PortalPreviewPane';
import { StepOrchestratorTab } from './StepOrchestratorTab';
import { DeepConfigTab } from './DeepConfigTab';
import { TouchpointsSection } from './TouchpointsSection';

const PORTAL_TABS = [
  { id: '综合介绍', icon: BookOpen },
  { id: '数据设置', icon: Database },
  { id: '步骤编排', icon: GitBranch },
  { id: '价值触点', icon: Star },
  { id: '布局设置', icon: LayoutGrid },
  { id: '风格设置', icon: Palette },
  { id: '语言与文字', icon: Languages },
  { id: '深度配置', icon: SlidersHorizontal },
] as const;

type PortalTab = (typeof PORTAL_TABS)[number]['id'];

const CORE_TOUCHPOINTS = [
  {
    id: 'inquiry',
    flagKey: 'enableInquiry' as const,
    name: '加入询价 / 获取报价',
    desc: '允许采购方将多款产品加入询价篮并一键提交询价表单',
    configurable: false,
  },
  {
    id: 'sample',
    flagKey: 'enableSample' as const,
    name: '申请样品',
    desc: '允许工程师申请测试样品，提交后直接进入「样品申请表单」审核',
    configurable: false,
  },
  {
    id: 'pdf',
    flagKey: null,
    name: 'PDF预览',
    desc: '在产品卡片与详情页直接预览/下载产品规格书 PDF',
    configurable: true,
    defaultFields: ['产品文件'],
  },
  {
    id: 'compare',
    flagKey: 'enableCompare' as const,
    name: '产品对比功能',
    desc: '支持多款型号核心参数并排对比、差异高亮与雷达图分析',
    configurable: true,
    hasAliases: true,
    defaultFields: ['商品名称', '产品编码', '线圈电压', '触点配置', '额定电流', '安装方式'],
  },
  {
    id: 'favorites',
    flagKey: 'enableFavorites' as const,
    name: '加入收藏夹/我的产品清单',
    desc: '支持收藏常用继电器建立项目备选清单',
    configurable: false,
  },
  {
    id: 'export',
    flagKey: 'enableBatchExport' as const,
    name: '产品数据导出',
    desc: '支持勾选产品按自定义字段一键导出 CSV 选型清单',
    configurable: true,
    defaultFields: ['商品名称', '产品编码', '线圈电压', '触点配置', '额定电流', '价格'],
  },
  {
    id: 'search',
    flagKey: null,
    name: '智能联想搜索',
    desc: '顶部搜索框按型号、品牌与关键属性实时联想匹配',
    configurable: true,
    defaultFields: ['商品名称', '产品编码'],
  },
];

const AVAILABLE_TP_FIELDS = [
  '商品名称',
  '产品编码',
  '品牌',
  '产品系列',
  '线圈电压',
  '触点配置',
  '额定电流',
  '额定电压',
  '安装方式',
  '工作温度',
  '价格',
  '库存',
  '产品文件',
];

const COLOR_PRESETS = [
  { name: '蓝色', hex: '#3b82f6' },
  { name: '紫色', hex: '#8b5cf6' },
  { name: '绿色', hex: '#10b981' },
  { name: '橙色', hex: '#f59e0b' },
  { name: '红色', hex: '#ef4444' },
  { name: '青色', hex: '#06b6d4' },
  { name: '粉色', hex: '#ec4899' },
  { name: '靛蓝', hex: '#6366f1' },
];

const COPY_KEY_ROWS: { key: string; copyField: keyof SystemConfig['copy']; defaultVal: string }[] = [
  { key: 'category_title', copyField: 'systemTitle', defaultVal: '继电器智能选型系统' },
  { key: 'category_desc', copyField: 'systemSubtitle', defaultVal: '专业的继电器产品筛选与对比平台' },
  { key: 'search_placeholder', copyField: 'searchPlaceholder', defaultVal: '搜索型号、品牌或关键词...' },
  { key: 'industry_title', copyField: 'industrySectionTitle', defaultVal: '按适用行业选择' },
  { key: 'industry_desc', copyField: 'industrySectionSubtitle', defaultVal: '根据适用行业与应用领域快速筛选推荐产品' },
  { key: 'pinlei_title', copyField: 'seriesSectionTitle', defaultVal: '产品系列选择' },
  { key: 'pinlei_desc', copyField: 'seriesSectionSubtitle', defaultVal: '按继电器类型快速筛选' },
  { key: 'expert_title', copyField: 'expertBannerTitle', defaultVal: '选型疑问？专家来帮您' },
  { key: 'expert_desc', copyField: 'expertBannerSubtitle', defaultVal: '3步精准匹配工业级继电器型号，或立即连线资深FAE工程师一对一解答' },
  { key: 'form_inquiry_promise', copyField: 'inquiryPromiseText', defaultVal: '提交后专属销售顾问将在 24 小时内响应并提供阶梯报价方案' },
  { key: 'form_sample_rule', copyField: 'sampleRuleText', defaultVal: '每个型号单次最多申请 10 件，2 个工作日内完成审核并安排寄送' },
  { key: 'footer_consult_title', copyField: 'footerConsultTitle', defaultVal: '定制选型咨询' },
  { key: 'footer_consult_btn', copyField: 'footerConsultBtnText', defaultVal: '提交咨询' },
];

const FIELD_POSITIONS: Record<string, string> = {
  model: '在标题位置显示',
  brand: '在分类位置显示',
  price: '在价格位置显示',
  stock: '在库存位置显示',
  coilVoltage: '在参数位置显示',
  contactConfig: '在参数位置显示',
  ratedCurrent: '在参数位置显示',
  mountType: '在备注位置显示',
};

interface Props {
  onBackToList: () => void;
  onSaveAndPreview: () => void;
  requestedTab?: PortalTab;
  requestedTabNonce?: number;
  highlightAnchorId?: string | null;
}

export const CategorySettingView: React.FC<Props> = ({
  onBackToList,
  onSaveAndPreview,
  requestedTab,
  requestedTabNonce,
  highlightAnchorId,
}) => {
  const { config, saveConfig, resetConfig, exportConfigJson, showToast } = useSystemConfig();
  const [activeTab, setActiveTab] = useState<PortalTab>('综合介绍');
  const [draft, setDraft] = useState<SystemConfig>(config);
  const [openFaq, setOpenFaq] = useState(3);
  const [stepArrangeMode, setStepArrangeMode] = useState<'smart' | 'both' | 'step-only'>('both');

  // Touchpoint config modal state (with select + add + alias inputs)
  const [tpModal, setTpModal] = useState<(typeof CORE_TOUCHPOINTS)[number] | null>(null);
  const [tpFieldsMap, setTpFieldsMap] = useState<Record<string, string[]>>(() => {
    const init: Record<string, string[]> = {};
    CORE_TOUCHPOINTS.forEach((t) => {
      if (t.defaultFields) init[t.id] = [...t.defaultFields];
    });
    return init;
  });
  const [tpAliases, setTpAliases] = useState<Record<string, string>>({});
  const [newTpField, setNewTpField] = useState(AVAILABLE_TP_FIELDS[0]);

  const [openLayoutAcc, setOpenLayoutAcc] = useState<number>(0);
  const [layoutStepPreview, setLayoutStepPreview] = useState(false);
  const [openStyleAcc, setOpenStyleAcc] = useState<number>(0);
  const [copySearch, setCopySearch] = useState('');

  const stepLayoutCfg = draft.stepWizard.layout;
  const updateStepLayout = (patch: Partial<StepWizardLayoutConfig>) => {
    setDraft((p) => ({
      ...p,
      stepWizard: {
        ...p.stepWizard,
        layout: {
          ...p.stepWizard.layout,
          ...patch,
        },
      },
    }));
  };
  const updateStepResponsive = (patch: Partial<StepWizardResponsiveConfig>) => {
    setDraft((p) => ({
      ...p,
      stepWizard: {
        ...p.stepWizard,
        layout: {
          ...p.stepWizard.layout,
          responsive: {
            ...p.stepWizard.layout.responsive,
            ...patch,
          },
        },
      },
    }));
  };

  const updateStyle = (patch: Partial<SystemConfig['style']>) => {
    setDraft((p) => ({
      ...p,
      style: {
        ...p.style,
        ...patch,
      },
    }));
  };

  useEffect(() => {
    setDraft(config);
  }, [config]);

  useEffect(() => {
    if (requestedTab) {
      setActiveTab(requestedTab);
    }
  }, [requestedTab, requestedTabNonce]);

  useEffect(() => {
    if (highlightAnchorId === 'step-responsive-config') {
      setLayoutStepPreview(true);
      setOpenLayoutAcc(5);
    }
  }, [highlightAnchorId, requestedTabNonce]);

  const handleSave = (previewAfter = false) => {
    saveConfig(draft);
    if (previewAfter) {
      onSaveAndPreview();
    }
  };

  const showFooterBar = activeTab !== '综合介绍' && activeTab !== '数据设置';

  const enabledCoreCount = CORE_TOUCHPOINTS.filter((t) =>
    t.flagKey ? draft.featureFlags[t.flagKey] : true
  ).length;

  return (
    <div className="space-y-4 pb-6">
      {/* Header + 2.0 Amber Notice Banner (Exact match to Screenshots 2 & 3) */}
      <div className="space-y-3">
        <div>
          <h2 className="text-[18px] font-bold text-gray-900 flex items-center gap-2">
            <Settings className="w-5 h-5 text-gray-700" />
            <span>继电器- 系统配置</span>
          </h2>
          <p className="text-xs text-gray-500 mt-1">
            电磁继电器、固态继电器等各类继电器产品的智能选型系统，为工业自动化、电力与电子设备提供精准选型方案。
          </p>
        </div>

        <div className="px-4 py-2.5 rounded-lg bg-[#fffbeb] border border-[#fde68a] text-xs text-[#b45309] flex items-start gap-2 leading-relaxed">
          <AlertTriangle className="w-4 h-4 text-[#f59e0b] flex-shrink-0 mt-0.5" />
          <span>
            【通知】产品智能选型 2.0 已面向全部用户完成针对性升级，若您配置了分布式筛选功能，请联系制作人员替换预览页面内的“分布式筛选”组件元素；网站处于运营状态的，联系制作人员进行线上修改更换，如有不清楚的地方，可在制作群内反馈。
          </span>
        </div>

        {/* 8 Tabs Bar with Leading Icons (Exact match to Screenshots 2 & 3) */}
        <div className="flex items-center gap-6 overflow-x-auto border-b border-gray-200 pt-1">
          {PORTAL_TABS.map(({ id, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                className={`pb-3 text-[13px] font-medium border-b-2 whitespace-nowrap flex items-center gap-1.5 transition-colors ${
                  active
                    ? 'border-[#2563eb] text-[#2563eb] font-semibold'
                    : 'border-transparent text-gray-600 hover:text-gray-900'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{id}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab Content Area */}
      <div className="text-xs space-y-5 pt-1">
        {/* TAB 1: 综合介绍 (1:1 Exact Replication of Reference Screenshot 1) */}
        {activeTab === '综合介绍' && (
          <div className="space-y-5">
            {/* Top Blue Intro Banner */}
            <div className="px-4 py-3 rounded-lg bg-[#eff6ff] border border-[#bfdbfe] text-[#334155] flex items-center gap-2 text-[12px]">
              <BookOpen className="w-4 h-4 text-[#2563eb] flex-shrink-0" />
              <span>展示系统整体概况、功能亮点、版本信息和快速入门指南，帮助您全面了解智能选型系统的核心价值和使用方法。</span>
            </div>

            {/* Category Hero Card */}
            <div className="px-5 py-4 rounded-xl bg-[#f0f7ff] border border-[#bfdbfe] flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-white/90 border border-blue-100 p-1.5 flex items-center justify-center flex-shrink-0">
                <img src="/assets/relay-1.png" alt="继电器" className="w-full h-full object-contain" />
              </div>
              <div>
                <h3 className="text-[16px] font-bold text-gray-900">继电器</h3>
                <p className="text-[12px] text-gray-600 mt-1">
                  电磁继电器、固态继电器、时间继电器、车用继电器等各类继电器产品的智能选型系统，为工业自动化、电力与电子设备提供精准选型方案。
                </p>
              </div>
            </div>

            {/* 用户收益 (3-col cards) */}
            <div className="space-y-3">
              <h4 className="font-bold text-[14px] text-gray-900 flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-[#2563eb]" />
                <span>用户收益</span>
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                  {
                    title: '提高选型效率',
                    desc: '通过智能筛选和推荐算法，将传统选型时间从数小时缩短至几分钟，大幅提升工作效率。',
                    iconBg: 'bg-[#e8f2ff] text-[#2563eb]',
                    Icon: TrendingUp,
                  },
                  {
                    title: '保障选型准确性',
                    desc: '多维度参数匹配和智能提示，避免选型错误，确保所选产品完全符合应用场景的技术要求。',
                    iconBg: 'bg-[#e8f9ef] text-[#10b981]',
                    Icon: ShieldCheck,
                  },
                  {
                    title: '优化客户体验',
                    desc: '直观的界面设计、多种浏览模式、便捷的询价流程，为用户提供流畅的B2B采购体验。',
                    iconBg: 'bg-[#e8f9ef] text-[#10b981]',
                    Icon: ShieldCheck,
                  },
                ].map(({ title, desc, iconBg, Icon }) => (
                  <div
                    key={title}
                    className="p-5 rounded-xl border border-gray-200 bg-white space-y-3"
                  >
                    <div className={`w-8 h-8 rounded-lg ${iconBg} flex items-center justify-center`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="font-bold text-[14px] text-gray-900">{title}</div>
                    <p className="text-[12px] text-gray-500 leading-relaxed">{desc}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* 对企业的价值 (2 stacked full-width horizontal cards inside bordered list) */}
            <div className="space-y-3">
              <h4 className="font-bold text-[14px] text-gray-900 flex items-center gap-1.5">
                <Star className="w-4 h-4 text-[#2563eb]" />
                <span>对企业的价值</span>
              </h4>
              <div className="rounded-xl border border-gray-200 bg-white divide-y divide-gray-100">
                {[
                  {
                    title: '提高销售转化率',
                    pillCls: 'bg-[#ffedd5] text-[#ea580c]',
                    iconBg: 'bg-[#e8f2ff] text-[#2563eb]',
                    desc: '让潜在客户更快找到产品 → 提交询价 → 促成交易，缩短决策周期，提升成交质量。',
                    logic: '选型效率提升 → 决策周期缩短 → 转化率提高；选型准确性保障 → 退货/更换减少 → 成交质量提升',
                  },
                  {
                    title: '降低获客与服务成本',
                    pillCls: 'bg-[#dcfce7] text-[#16a34a]',
                    iconBg: 'bg-[#fff7ed] text-[#ea580c]',
                    desc: '用自动化工具替代人工咨询，降低客服成本，减少技术支持工单数量。',
                    logic: '客户自助选型 → 咨询需求减少 → 人工成本降低；选型准确性保障 → 售后问题减少 → 服务成本降低',
                  },
                ].map((v) => (
                  <div key={v.title} className="p-5 flex items-start gap-3.5">
                    <div className={`w-8 h-8 rounded-lg ${v.iconBg} flex items-center justify-center flex-shrink-0 mt-0.5`}>
                      <TrendingUp className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0 space-y-1.5">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-[14px] text-gray-900">{v.title}</span>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${v.pillCls}`}>
                          核心目标
                        </span>
                      </div>
                      <p className="text-[12px] text-gray-600 leading-relaxed">{v.desc}</p>
                      <div className="border-l-2 border-gray-200 pl-2.5 text-[11px] text-gray-400 leading-relaxed">
                        支撑逻辑：{v.logic}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 主要使用场景 (Single bordered container with 4 stacked numbered rows) */}
            <div className="space-y-3">
              <h4 className="font-bold text-[14px] text-gray-900 flex items-center gap-1.5">
                <LayoutGrid className="w-4 h-4 text-[#2563eb]" />
                <span>主要使用场景</span>
              </h4>
              <div className="rounded-xl border border-gray-200 bg-white p-5 space-y-4">
                {[
                  {
                    num: '1',
                    badgeCls: 'bg-[#2563eb]',
                    title: '工程设计选型',
                    desc: '根据项目需求，通过多维度参数筛选（电压、电流、线圈类型等），快速选出符合设计规范的产品。',
                  },
                  {
                    num: '2',
                    badgeCls: 'bg-[#10b981]',
                    title: '批量采购询价',
                    desc: '采购人员选择多款产品加入询价单，一次性提交询价单，包含完整的产品规格和数量信息，简化采购流程。',
                  },
                  {
                    num: '3',
                    badgeCls: 'bg-[#8b5cf6]',
                    title: '产品技术对比',
                    desc: '技术人员将候选产品加入对比列表，并排查看详细参数差异，辅助做出最优的产品选择决策。',
                  },
                  {
                    num: '4',
                    badgeCls: 'bg-[#f97316]',
                    title: '替代方案查找',
                    desc: '通过行业场景和应用需求快速定位同类产品，为停产或缺货产品寻找合适的替代方案。',
                  },
                ].map((s) => (
                  <div key={s.num} className="flex items-start gap-3">
                    <span
                      className={`w-5 h-5 rounded-full ${s.badgeCls} text-white text-[11px] font-bold flex items-center justify-center flex-shrink-0 mt-0.5`}
                    >
                      {s.num}
                    </span>
                    <div className="space-y-0.5">
                      <div className="font-bold text-[13px] text-gray-900">{s.title}</div>
                      <div className="text-[12px] text-gray-500 leading-relaxed">{s.desc}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 核心能力与方法 (2x2 Grid with 3 colored-check bullet items per card) */}
            <div className="space-y-3">
              <h4 className="font-bold text-[14px] text-gray-900 flex items-center gap-1.5">
                <Send className="w-4 h-4 text-[#2563eb]" />
                <span>核心能力与方法</span>
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  {
                    title: '智能筛选引擎',
                    iconBg: 'bg-[#e8f2ff] text-[#2563eb]',
                    checkCls: 'text-[#2563eb]',
                    Icon: Filter,
                    bullets: [
                      '多维度参数联动筛选（20+筛选维度）',
                      '实时显示筛选结果数量和可用选项',
                      '支持侧边栏和顶部两种筛选布局',
                    ],
                  },
                  {
                    title: '多视图展示',
                    iconBg: 'bg-[#e8f9ef] text-[#10b981]',
                    checkCls: 'text-[#10b981]',
                    Icon: LayoutGrid,
                    bullets: [
                      '5种产品浏览模式（网格/列表/卡片/表格）',
                      '表格分组模式智能归类参数字段',
                      '响应式设计，支持桌面和移动端',
                    ],
                  },
                  {
                    title: '产品对比系统',
                    iconBg: 'bg-[#f3e8ff] text-[#8b5cf6]',
                    checkCls: 'text-[#8b5cf6]',
                    Icon: GitCompare,
                    bullets: [
                      '最多对比4款产品的详细参数',
                      '差异高亮显示，快速识别参数差异',
                      '支持PDF导出对比报告',
                    ],
                  },
                  {
                    title: '完整B2B流程',
                    iconBg: 'bg-[#fff7ed] text-[#f97316]',
                    checkCls: 'text-[#f97316]',
                    Icon: ShoppingCart,
                    bullets: [
                      '询价篮、购物车、收藏夹三大功能',
                      '在线PDF规格书查看和下载',
                      '样品申请和询价单管理',
                    ],
                  },
                ].map(({ title, iconBg, checkCls, Icon, bullets }) => (
                  <div
                    key={title}
                    className="p-5 rounded-xl border border-gray-200 bg-white space-y-3"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className={`w-7 h-7 rounded-lg ${iconBg} flex items-center justify-center`}>
                        <Icon className="w-3.5 h-3.5" />
                      </div>
                      <span className="font-bold text-[14px] text-gray-900">{title}</span>
                    </div>
                    <ul className="space-y-2">
                      {bullets.map((b) => (
                        <li key={b} className="flex items-center gap-2 text-[12px] text-gray-600">
                          <CheckCircle2 className={`w-3.5 h-3.5 flex-shrink-0 ${checkCls}`} />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>

            {/* 常见问题 (4 stacked rows with Q1-Q4 blue badges, Q4 open by default) */}
            <div className="space-y-3">
              <h4 className="font-bold text-[14px] text-gray-900 flex items-center gap-1.5">
                <HelpCircle className="w-4 h-4 text-[#2563eb]" />
                <span>常见问题</span>
              </h4>
              <div className="space-y-2.5">
                {[
                  [
                    'Q1',
                    '如何快速找到符合要求的产品？',
                    '可通过行业场景、产品系列、左侧参数筛选或3步智能选型向导，多维度快速精准定位符合要求的产品型号。',
                  ],
                  [
                    'Q2',
                    '如何对比多款产品？',
                    '点击产品卡片或列表中的对比图标，最多支持 4 款型号并排参数对比，系统自动高亮差异项并支持导出对比报告。',
                  ],
                  [
                    'Q3',
                    '如何提交询价？',
                    '将意向产品加入询价篮或点击「申请样品」填写需求提交，数据将实时同步至左侧「提交询价表单」与「样品申请表单」。',
                  ],
                  [
                    'Q4',
                    '推荐产品标识是什么意思？',
                    '带有“推荐”标签的产品是根据您的筛选条件和行业最佳实践，系统智能推荐的高性价比或高度匹配产品。',
                  ],
                ].map(([badge, q, a], i) => {
                  const isOpen = openFaq === i;
                  return (
                    <div
                      key={badge}
                      className="border border-gray-200 rounded-xl bg-white overflow-hidden"
                    >
                      <button
                        type="button"
                        onClick={() => setOpenFaq(isOpen ? -1 : i)}
                        className="w-full px-4 py-3.5 text-left flex items-center justify-between hover:bg-gray-50/70 transition-colors"
                      >
                        <div className="flex items-center gap-2.5">
                          <span className="w-6 h-6 rounded bg-[#e8f2ff] text-[#2563eb] text-[11px] font-bold flex items-center justify-center flex-shrink-0">
                            {badge}
                          </span>
                          <span className="font-semibold text-[13px] text-gray-800">{q}</span>
                        </div>
                        {isOpen ? (
                          <ChevronDown className="w-4 h-4 text-gray-400" />
                        ) : (
                          <ChevronRight className="w-4 h-4 text-gray-400" />
                        )}
                      </button>
                      {isOpen && (
                        <div className="px-4 pb-4 pt-0 pl-[50px] text-[12px] text-gray-500 leading-relaxed">
                          {a}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: 数据设置 (Exact match to Screenshot 3) */}
        {activeTab === '数据设置' && (
          <div className="space-y-4">
            <div className="px-4 py-3 rounded-lg bg-[#eff6ff] border border-[#bfdbfe] text-[#1e40af]">
              配置产品数据源和产品类型。当前系统支持产品数据，可根据实际需求扩展其他产品类型。
            </div>

            <div className="p-4 rounded-xl border border-gray-200 space-y-2.5">
              <div className="font-bold text-gray-900">引用应用</div>
              <div className="p-3.5 rounded-lg bg-[#f0f7ff] border border-[#bfdbfe] font-semibold text-gray-800 flex items-center gap-2">
                <Database className="w-4 h-4 text-blue-600" />
                <span>{draft.dataConfig.sourceApp}</span>
              </div>
            </div>

            <div className="p-4 rounded-xl border border-gray-200 space-y-3">
              <div className="font-bold text-gray-900">属性模板或数据源</div>
              <div className="p-3.5 rounded-lg bg-[#faf5ff] border border-[#e9d5ff] font-semibold text-gray-800 flex items-center gap-2">
                <LayoutGrid className="w-4 h-4 text-purple-600" />
                <span>{draft.dataConfig.attributeTemplateName}（{draft.dataConfig.syncedRecordCount} 条同步）</span>
              </div>

              <div className="flex items-center justify-between pt-2">
                <div className="font-bold text-gray-900">
                  筛选字段配置{' '}
                  <span className="ml-1 px-2 py-0.5 rounded-full bg-gray-100 text-gray-600 font-normal">
                    {draft.deepConfig.filterFields.filter((f) => f.enabled).length} 个
                  </span>
                </div>
                <button
                  onClick={() => setActiveTab('深度配置')}
                  className="text-[#2563eb] hover:underline font-medium"
                >
                  管理字段
                </button>
              </div>

              <div className="border border-gray-200 rounded-lg overflow-hidden">
                <table className="w-full text-left">
                  <thead className="bg-gray-50 border-b border-gray-200 text-gray-600">
                    <tr>
                      <th className="p-3">字段名称</th>
                      <th className="p-3">筛选类型</th>
                      <th className="p-3">状态</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {draft.deepConfig.filterFields.map((f) => (
                      <tr key={f.id}>
                        <td className="p-3 font-medium text-gray-800">{f.label}</td>
                        <td className="p-3">
                          <span className="px-2 py-0.5 rounded bg-gray-100 text-gray-600">
                            {f.type === 'range' ? '滑动范围' : '复选'}
                          </span>
                        </td>
                        <td className="p-3">
                          <CheckCircle2
                            className={`w-4 h-4 ${f.enabled ? 'text-emerald-500' : 'text-gray-300'}`}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="p-4 rounded-xl border border-gray-200 space-y-3">
              <div className="flex items-center justify-between">
                <div className="font-bold text-gray-900">产品系列/分类配置</div>
                <span className="text-[#2563eb] font-medium">勾选实时控制前台系列显隐</span>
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
                          series: prev.series.map((x) =>
                            x.id === s.id ? { ...x, enabled: !x.enabled } : x
                          ),
                        }))
                      }
                    />
                    <span>{s.name}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: 步骤编排 (Complete 1:1 Step Orchestration Builder) */}
        {activeTab === '步骤编排' && (
          <StepOrchestratorTab
            draft={draft}
            setDraft={setDraft}
            showToast={showToast}
            onPreview={() => handleSave(true)}
            highlightAnchorId={highlightAnchorId}
          />
        )}

        {/* TAB 4: 价值触点 (Upgraded Value-Driven Funnel UI + Compare Image & Smart Search Configs) */}
        {activeTab === '价值触点' && (
          <TouchpointsSection
            draft={draft}
            setDraft={setDraft}
            showToast={showToast}
            highlightAnchorId={highlightAnchorId}
          />
        )}

        {/* TAB 5: 布局设置 (1:1 Exact Replication of Reference Screenshot 2: Narrow Left + Wide 1:1 Live Preview) */}
        {activeTab === '布局设置' && (
          <div className="space-y-4">
            {/* Top Blue Intro Banner */}
            <div className="px-4 py-3 rounded-lg bg-[#eff6ff] border border-[#bfdbfe] text-[#334155] flex items-center gap-2 text-[12px]">
              <LayoutGrid className="w-4 h-4 text-[#2563eb] flex-shrink-0" />
              <span>
                设置系统界面布局模式，包括头部展示风格、产品系列展示方式、行业应用显示模式、筛选器布局 以及产品浏览视图等，打造符合业务需求的用户体验。
              </span>
            </div>

            <div className="flex flex-col lg:flex-row gap-4 items-start">
              {/* Narrow Left Config Column (~276px, 1:1 proportion to reference screenshot 2) */}
              <div className="w-full lg:w-[272px] xl:w-[284px] flex-shrink-0 space-y-2.5">
                {/* Primary Mode Switcher (Plan C: Left-top segmented control syncing left accordions & right 1:1 preview) */}
                <div
                  data-guide-anchor="layout-mode-switcher"
                  className={`p-1 rounded-xl bg-gray-100 border grid grid-cols-2 gap-1 transition-all ${
                    highlightAnchorId === 'layout-mode-switcher'
                      ? 'border-[#2563eb] ring-2 ring-[#2563eb]/45 ring-offset-2'
                      : 'border-gray-200/80'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setLayoutStepPreview(false);
                      setOpenLayoutAcc(0);
                    }}
                    className={`py-2 px-2 rounded-lg text-[11px] font-semibold transition-all ${
                      !layoutStepPreview
                        ? 'bg-[#2563eb] text-white shadow-xs'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    产品智能选型
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setLayoutStepPreview(true);
                      setOpenLayoutAcc(0);
                    }}
                    className={`py-2 px-2 rounded-lg text-[11px] font-semibold transition-all flex items-center justify-center gap-1 ${
                      layoutStepPreview
                        ? 'bg-[#2563eb] text-white shadow-xs'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    <span>分步选型</span>
                    {!draft.stepWizard.enabled && (
                      <span
                        className={`text-[9px] px-1 rounded ${
                          layoutStepPreview
                            ? 'bg-white/20 text-white'
                            : 'bg-gray-200 text-gray-500'
                        }`}
                      >
                        未启
                      </span>
                    )}
                  </button>
                </div>

                {[
                  {
                    title: '头部展示模式',
                    sub: '选择页面头部的展示风格',
                    content: (
                      <div className="space-y-2">
                        <div className="text-[11px] text-gray-500">选择页面头部的展示风格</div>
                        <div className="grid grid-cols-2 gap-2">
                          {([
                            ['default', '默认模式', '简洁的导航栏布局'],
                            ['hero', 'Hero模式', '带蓝色背景的大标题布局'],
                          ] as [HeaderMode, string, string][]).map(([id, label, desc]) => {
                            const active = draft.layout.headerMode === id;
                            return (
                              <button
                                key={id}
                                type="button"
                                onClick={() =>
                                  setDraft((p) => ({ ...p, layout: { ...p.layout, headerMode: id } }))
                                }
                                className={`p-2.5 rounded-lg border text-left transition-colors ${
                                  active
                                    ? 'border-[#3b82f6] bg-[#eff6ff]'
                                    : 'border-gray-200 bg-white hover:border-gray-300'
                                }`}
                              >
                                <div className={`font-bold text-[11px] ${active ? 'text-[#2563eb]' : 'text-gray-800'}`}>
                                  {label}
                                </div>
                                <div className="text-[10px] text-gray-400 mt-1 leading-snug">{desc}</div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ),
                  },
                  {
                    title: '产品系列展示方式',
                    sub: '选择产品系列的展示样式',
                    content: (
                      <div className="grid grid-cols-2 gap-2">
                        {([
                          ['tabs', '标签页模式', '简洁标签切换'],
                          ['icon-grid', '图标网格模式', '图标卡片平铺'],
                          ['horizontal-scroll', '横向滚动模式', '横向胶囊滚动'],
                          ['dropdown-tree', '下拉树型分类', '树形菜单选择'],
                        ] as [SeriesDisplayMode, string, string][]).map(([id, label, desc]) => {
                          const active = draft.layout.seriesDisplayMode === id;
                          return (
                            <button
                              key={id}
                              type="button"
                              onClick={() =>
                                setDraft((p) => ({ ...p, layout: { ...p.layout, seriesDisplayMode: id } }))
                              }
                              className={`p-2 rounded-lg border text-left transition-colors ${
                                active
                                  ? 'border-[#3b82f6] bg-[#eff6ff] text-[#2563eb]'
                                  : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
                              }`}
                            >
                              <div className="font-semibold text-[11px]">{label}</div>
                              <div className="text-[10px] text-gray-400 mt-0.5 leading-snug">{desc}</div>
                            </button>
                          );
                        })}
                      </div>
                    ),
                  },
                  {
                    title: '产品参数筛选布局',
                    sub: '可多选，需设置一个默认布局',
                    content: (
                      <div className="grid grid-cols-2 gap-2">
                        {[
                          { id: 'sidebar' as FilterLayout, label: '侧边栏筛选器', desc: '显示在左侧边栏' },
                          { id: 'top' as FilterLayout, label: '顶部筛选器', desc: '显示在页面顶部' },
                        ].map((item) => {
                          const isDef = draft.layout.defaultFilterLayout === item.id;
                          return (
                            <div
                              key={item.id}
                              className={`p-2.5 rounded-lg border flex flex-col justify-between gap-2 ${
                                isDef ? 'border-[#3b82f6] bg-[#eff6ff]/70' : 'border-gray-200 bg-white'
                              }`}
                            >
                              <div>
                                <div className="font-bold text-[11px] text-gray-800">{item.label}</div>
                                <div className="text-[10px] text-gray-400 mt-0.5">{item.desc}</div>
                              </div>
                              <button
                                type="button"
                                onClick={() =>
                                  setDraft((p) => ({
                                    ...p,
                                    layout: { ...p.layout, defaultFilterLayout: item.id },
                                  }))
                                }
                                className={`w-full py-1 rounded text-[10px] font-semibold transition-colors ${
                                  isDef
                                    ? 'bg-[#2563eb] text-white'
                                    : 'border border-gray-200 bg-white text-gray-600 hover:border-blue-300 hover:text-blue-600'
                                }`}
                              >
                                {isDef ? '默认' : '设为默认'}
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    ),
                  },
                  {
                    title: '产品参数默认展示',
                    sub: '控制筛选选项的默认展开形态',
                    content: (
                      <div className="grid grid-cols-2 gap-2">
                        {([
                          ['expanded', '选项类型展示'],
                          ['compact', '下拉类型展示'],
                        ] as const).map(([id, label]) => (
                          <button
                            key={id}
                            type="button"
                            onClick={() =>
                              setDraft((p) => ({
                                ...p,
                                layout: { ...p.layout, defaultFilterDisplayMode: id },
                              }))
                            }
                            className={`p-2 rounded-lg border text-[11px] font-medium ${
                              draft.layout.defaultFilterDisplayMode === id
                                ? 'border-[#3b82f6] bg-[#eff6ff] text-[#2563eb]'
                                : 'border-gray-200 bg-white text-gray-700'
                            }`}
                          >
                            {label}
                          </button>
                        ))}
                      </div>
                    ),
                  },
                  {
                    title: '产品列表视图',
                    sub: '可多选，需设置一个默认视图',
                    content: (
                      <div className="grid grid-cols-2 gap-2">
                        {([
                          ['grid', '网格视图', '卡片式网格布局'],
                          ['list', '列表视图', '紧凑的列表布局'],
                          ['card', '卡片列视图', '带详情的卡片列表'],
                          ['table-standard', '表格标准模式', '标准表格平铺显示'],
                        ] as [ViewMode, string, string][]).map(([id, label, desc]) => {
                          const isDef = draft.layout.defaultViewMode === id;
                          return (
                            <div
                              key={id}
                              className={`p-2.5 rounded-lg border flex flex-col justify-between gap-2 ${
                                isDef ? 'border-[#3b82f6] bg-[#eff6ff]/70' : 'border-gray-200 bg-white'
                              }`}
                            >
                              <div className="flex items-start gap-1.5">
                                <input
                                  type="checkbox"
                                  checked={isDef || draft.layout.enabledViewModes.includes(id)}
                                  onChange={() =>
                                    setDraft((p) => {
                                      const exists = p.layout.enabledViewModes.includes(id);
                                      if (exists && isDef) return p;
                                      return {
                                        ...p,
                                        layout: {
                                          ...p.layout,
                                          enabledViewModes: exists
                                            ? p.layout.enabledViewModes.filter((v) => v !== id)
                                            : [...p.layout.enabledViewModes, id],
                                        },
                                      };
                                    })
                                  }
                                  className="mt-0.5 accent-[#2563eb]"
                                />
                                <div>
                                  <div className={`font-bold text-[11px] leading-tight ${isDef ? 'text-[#2563eb]' : 'text-gray-800'}`}>
                                    {label}
                                  </div>
                                  <div className="text-[10px] text-gray-400 mt-0.5 leading-snug">{desc}</div>
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() =>
                                  setDraft((p) => ({
                                    ...p,
                                    layout: {
                                      ...p.layout,
                                      defaultViewMode: id,
                                      enabledViewModes: p.layout.enabledViewModes.includes(id)
                                        ? p.layout.enabledViewModes
                                        : [...p.layout.enabledViewModes, id],
                                    },
                                  }))
                                }
                                className={`w-full py-1 rounded text-[10px] font-semibold transition-colors ${
                                  isDef
                                    ? 'bg-[#2563eb] text-white'
                                    : 'border border-gray-200 bg-white text-gray-600 hover:border-blue-300 hover:text-blue-600'
                                }`}
                              >
                                {isDef ? '默认' : '设为默认'}
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    ),
                  },
                  {
                    title: '产品默认展示数量',
                    sub: '设定展示数量将按倍数自动添加，默认数量为9个',
                    content: (
                      <div className="flex items-center justify-between gap-2 p-2.5 rounded-lg border border-gray-100 bg-gray-50/70">
                        <div className="min-w-0">
                          <div className="font-semibold text-[11px] text-gray-800">产品默认展示数量</div>
                          <div className="text-[10px] text-gray-400 mt-0.5 leading-snug">
                            设定展示数量将按倍数自动添加，默认数量为9个
                          </div>
                        </div>
                        <input
                          type="number"
                          min={3}
                          max={48}
                          value={draft.layout.defaultPageSize}
                          onChange={(e) =>
                            setDraft((p) => ({
                              ...p,
                              layout: {
                                ...p.layout,
                                defaultPageSize: Math.max(3, Number(e.target.value) || 9),
                              },
                            }))
                          }
                          className="w-14 h-7 px-2 border border-gray-300 rounded bg-white text-center text-[11px] flex-shrink-0"
                        />
                      </div>
                    ),
                  },
                  {
                    title: '产品详情视图',
                    sub: '配置产品详情的显示方式和内容',
                    content: (
                      <div className="space-y-2.5">
                        <div className="text-[10px] text-gray-400">配置产品详情的显示方式和内容</div>
                        <div className="p-2.5 rounded-lg border border-gray-100 bg-gray-50/50 space-y-2">
                          <div className="font-semibold text-[11px] text-gray-700">显示模式</div>
                          <div className="grid grid-cols-2 gap-2">
                            {(['modal', 'page'] as const).map((m) => {
                              const active = draft.layout.detailModal.openMode === m;
                              return (
                                <button
                                  key={m}
                                  type="button"
                                  onClick={() =>
                                    setDraft((p) => ({
                                      ...p,
                                      layout: {
                                        ...p.layout,
                                        detailModal: { ...p.layout.detailModal, openMode: m },
                                      },
                                    }))
                                  }
                                  className={`p-2 rounded-lg border text-left ${
                                    active
                                      ? 'border-[#3b82f6] bg-[#eff6ff] text-[#2563eb]'
                                      : 'border-gray-200 bg-white text-gray-700'
                                  }`}
                                >
                                  <div className="font-bold text-[11px]">{m === 'modal' ? '弹窗' : '页面模式'}</div>
                                  <div className="text-[10px] opacity-75 mt-0.5 leading-snug">
                                    {m === 'modal' ? '在当前页打开弹窗（推荐）' : '在新标签页打开详情'}
                                  </div>
                                </button>
                              );
                            })}
                          </div>

                          {/* Conditional controls: shown ONLY when 弹窗 is selected */}
                          {draft.layout.detailModal.openMode === 'modal' && (
                            <div className="space-y-2 pt-2 border-t border-gray-200/70">
                              <div className="flex items-center gap-1 flex-wrap">
                                <span className="text-[10px] text-gray-500 mr-1">尺寸：</span>
                                {(['md', 'lg', 'xl', 'full'] as DetailModalSize[]).map((sz) => (
                                  <button
                                    key={sz}
                                    type="button"
                                    onClick={() =>
                                      setDraft((p) => ({
                                        ...p,
                                        layout: {
                                          ...p.layout,
                                          detailModal: { ...p.layout.detailModal, size: sz },
                                        },
                                      }))
                                    }
                                    className={`px-2 py-0.5 rounded border text-[10px] font-medium ${
                                      draft.layout.detailModal.size === sz
                                        ? 'bg-[#2563eb] text-white border-[#2563eb]'
                                        : 'border-gray-200 bg-white text-gray-600'
                                    }`}
                                  >
                                    {sz === 'md' ? '中' : sz === 'lg' ? '大' : sz === 'xl' ? '超大' : '最大'}
                                  </button>
                                ))}
                              </div>
                              <div className="flex flex-wrap gap-x-3 gap-y-1.5 text-[11px]">
                                {([
                                  ['showGallery', '图片轮播'],
                                  ['showSpecs', '技术规格'],
                                  ['showDescription', '产品描述'],
                                  ['showSpecBadges', '参数标签'],
                                ] as const).map(([key, label]) => (
                                  <label key={key} className="flex items-center gap-1 cursor-pointer">
                                    <input
                                      type="checkbox"
                                      checked={draft.layout.detailModal[key]}
                                      onChange={(e) =>
                                        setDraft((p) => ({
                                          ...p,
                                          layout: {
                                            ...p.layout,
                                            detailModal: {
                                              ...p.layout.detailModal,
                                              [key]: e.target.checked,
                                            },
                                          },
                                        }))
                                      }
                                      className="accent-[#2563eb]"
                                    />
                                    <span>{label}</span>
                                  </label>
                                ))}
                              </div>
                              <div className="flex items-center gap-1.5">
                                <span className="text-[10px] text-gray-500">规格列数：</span>
                                {([2, 3] as const).map((cols) => (
                                  <button
                                    key={cols}
                                    type="button"
                                    onClick={() =>
                                      setDraft((p) => ({
                                        ...p,
                                        layout: {
                                          ...p.layout,
                                          detailModal: { ...p.layout.detailModal, specColumns: cols },
                                        },
                                      }))
                                    }
                                    className={`px-2 py-0.5 rounded border text-[10px] font-medium ${
                                      draft.layout.detailModal.specColumns === cols
                                        ? 'bg-[#2563eb] text-white border-[#2563eb]'
                                        : 'border-gray-200 bg-white text-gray-600'
                                    }`}
                                  >
                                    {cols}列
                                  </button>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>

                        <div className="p-2.5 rounded-lg border border-gray-100 bg-gray-50/50 space-y-1.5">
                          <div className="font-semibold text-[11px] text-gray-700">其他设置</div>
                          <div className="flex items-center justify-between gap-2">
                            <div>
                              <div className="text-[11px] font-medium text-gray-800">移动端全屏模式</div>
                              <div className="text-[10px] text-gray-400">在移动设备上自动切换为全屏显示</div>
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                setDraft((p) => ({
                                  ...p,
                                  layout: {
                                    ...p.layout,
                                    detailModal: {
                                      ...p.layout.detailModal,
                                      mobileFullscreen: !p.layout.detailModal.mobileFullscreen,
                                    },
                                  },
                                }))
                              }
                              className={`w-9 h-5 rounded-full transition-colors p-0.5 flex-shrink-0 ${
                                draft.layout.detailModal.mobileFullscreen ? 'bg-[#2563eb]' : 'bg-gray-300'
                              }`}
                            >
                              <span
                                className={`block w-4 h-4 rounded-full bg-white shadow transition-transform ${
                                  draft.layout.detailModal.mobileFullscreen ? 'translate-x-4' : 'translate-x-0'
                                }`}
                              />
                            </button>
                          </div>
                        </div>
                      </div>
                    ),
                  },
                ].map((acc, idx) =>
                  layoutStepPreview ? null : (
                    <div key={acc.title} className="border border-gray-200 rounded-xl bg-white overflow-hidden">
                      <button
                        type="button"
                        onClick={() => setOpenLayoutAcc(openLayoutAcc === idx ? -1 : idx)}
                        className="w-full px-3.5 py-3 hover:bg-gray-50/70 text-left flex items-center justify-between transition-colors"
                      >
                        <span className="font-bold text-[12px] text-gray-900">{acc.title}</span>
                        {openLayoutAcc === idx ? (
                          <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
                        ) : (
                          <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
                        )}
                      </button>
                      {openLayoutAcc === idx && (
                        <div className="px-3.5 pb-3.5 pt-1 border-t border-gray-100">{acc.content}</div>
                      )}
                    </div>
                  )
                )}

                {/* 分步预览 5 Accordions (All Persisted to draft.stepWizard.layout & Live-Synced!) */}
                {layoutStepPreview &&
                  [
                    {
                      title: '单页模式',
                      body: (
                        <label className="flex items-center justify-between p-2 rounded bg-gray-50 border border-gray-200 text-[11px] cursor-pointer">
                          <span>单页展示（平铺全部步骤）</span>
                          <input
                            type="checkbox"
                            checked={stepLayoutCfg.singlePage}
                            onChange={(e) => updateStepLayout({ singlePage: e.target.checked })}
                            className="accent-[#2563eb]"
                          />
                        </label>
                      ),
                    },
                    {
                      title: '步骤模式',
                      body: (
                        <div className="grid grid-cols-2 gap-1.5">
                          {(['标准模式', '内嵌模式', '极简模式', '全屏向导'] as StepContainerStyle[]).map((m) => (
                            <button
                              key={m}
                              type="button"
                              onClick={() => updateStepLayout({ stepStyle: m })}
                              className={`p-2 rounded border text-[11px] font-medium ${
                                stepLayoutCfg.stepStyle === m
                                  ? 'border-[#3b82f6] bg-[#eff6ff] text-[#2563eb]'
                                  : 'border-gray-200 text-gray-700'
                              }`}
                            >
                              {m}
                            </button>
                          ))}
                        </div>
                      ),
                    },
                    {
                      title: '指示器样式',
                      body: (
                        <div className="grid grid-cols-2 gap-1.5">
                          {(['数字', '进度条', '纵向步骤', '页签'] as StepIndicatorStyle[]).map((m) => (
                            <button
                              key={m}
                              type="button"
                              onClick={() => updateStepLayout({ indicatorStyle: m })}
                              className={`p-2 rounded border text-[11px] font-medium ${
                                stepLayoutCfg.indicatorStyle === m
                                  ? 'border-[#3b82f6] bg-[#eff6ff] text-[#2563eb]'
                                  : 'border-gray-200 text-gray-700'
                              }`}
                            >
                              {m}
                            </button>
                          ))}
                        </div>
                      ),
                    },
                    {
                      title: '结果卡片样式',
                      body: (
                        <div className="space-y-2">
                          <div className="grid grid-cols-2 gap-1.5">
                            {(['详情横版', '紧凑列表', '产品卡片', '对比视图'] as StepResultCardStyle[]).map((m) => (
                              <button
                                key={m}
                                type="button"
                                onClick={() => updateStepLayout({ resultCardStyle: m })}
                                className={`p-2 rounded border text-[11px] font-medium ${
                                  stepLayoutCfg.resultCardStyle === m
                                    ? 'border-[#3b82f6] bg-[#eff6ff] text-[#2563eb]'
                                    : 'border-gray-200 text-gray-700'
                                }`}
                              >
                                {m}
                              </button>
                            ))}
                          </div>
                          <label className="flex items-center justify-between p-2 rounded bg-gray-50 border border-gray-200 text-[11px] cursor-pointer">
                            <span>结果页下方显示匹配产品列表</span>
                            <input
                              type="checkbox"
                              checked={stepLayoutCfg.showResultProductList}
                              onChange={(e) =>
                                updateStepLayout({ showResultProductList: e.target.checked })
                              }
                              className="accent-[#2563eb]"
                            />
                          </label>
                        </div>
                      ),
                    },
                    {
                      title: '实时面板模式',
                      body: (
                        <div className="space-y-1.5 text-[11px]">
                          <label className="flex items-center justify-between p-2 rounded bg-gray-50 border border-gray-200 cursor-pointer">
                            <span>分步配置 + 实时结果面板</span>
                            <input
                              type="checkbox"
                              checked={stepLayoutCfg.realtimePanel}
                              onChange={(e) =>
                                updateStepLayout({ realtimePanel: e.target.checked })
                              }
                              className="accent-[#2563eb]"
                            />
                          </label>
                          <label className="flex items-center justify-between p-2 rounded bg-gray-50 border border-gray-200 cursor-pointer">
                            <span>空态始终显示面板</span>
                            <input
                              type="checkbox"
                              checked={stepLayoutCfg.showEmptyPanel}
                              onChange={(e) =>
                                updateStepLayout({ showEmptyPanel: e.target.checked })
                              }
                              className="accent-[#2563eb]"
                            />
                          </label>
                        </div>
                      ),
                    },
                    {
                      title: '响应式配置',
                      anchorId: 'step-responsive-config',
                      body: (
                        <div className="space-y-2.5 text-[11px]">
                          <div className="text-[10px] text-gray-400 leading-relaxed">
                            桌面端列数自动同步「步骤编排」的每行列数；以下规则控制平板与手机端的响应式降级效果。
                          </div>

                          {/* Tablet max columns */}
                          <div className="space-y-1">
                            <div className="font-medium text-gray-700">平板端表单最大列数 (768~1023px)</div>
                            <div className="grid grid-cols-2 gap-1.5">
                              {([
                                [2, '最多 2 列'],
                                [1, '强制单列'],
                              ] as const).map(([val, label]) => (
                                <button
                                  key={val}
                                  type="button"
                                  onClick={() => updateStepResponsive({ tabletMaxColumns: val })}
                                  className={`py-1.5 px-2 rounded border text-[11px] font-medium ${
                                    stepLayoutCfg.responsive.tabletMaxColumns === val
                                      ? 'border-[#3b82f6] bg-[#eff6ff] text-[#2563eb]'
                                      : 'border-gray-200 text-gray-600'
                                  }`}
                                >
                                  {label}
                                </button>
                              ))}
                            </div>
                          </div>

                          {/* Mobile card columns */}
                          <div className="space-y-1">
                            <div className="font-medium text-gray-700">手机端选项卡片列数 (&lt;768px)</div>
                            <div className="grid grid-cols-2 gap-1.5">
                              {([
                                [1, '单列全宽'],
                                [2, '2 列紧凑'],
                              ] as const).map(([val, label]) => (
                                <button
                                  key={val}
                                  type="button"
                                  onClick={() => updateStepResponsive({ mobileCardColumns: val })}
                                  className={`py-1.5 px-2 rounded border text-[11px] font-medium ${
                                    stepLayoutCfg.responsive.mobileCardColumns === val
                                      ? 'border-[#3b82f6] bg-[#eff6ff] text-[#2563eb]'
                                      : 'border-gray-200 text-gray-600'
                                  }`}
                                >
                                  {label}
                                </button>
                              ))}
                            </div>
                          </div>

                          {/* Mobile step indicator fallback */}
                          <div className="space-y-1">
                            <div className="font-medium text-gray-700">手机端步骤导航降级策略</div>
                            <div className="grid grid-cols-3 gap-1">
                              {([
                                ['progress-bar', '进度条'],
                                ['scroll-tabs', '横滑页签'],
                                ['dropdown', '下拉切换'],
                              ] as [MobileIndicatorMode, string][]).map(([val, label]) => (
                                <button
                                  key={val}
                                  type="button"
                                  onClick={() => updateStepResponsive({ mobileIndicatorMode: val })}
                                  className={`py-1.5 px-1 rounded border text-[10px] font-medium ${
                                    stepLayoutCfg.responsive.mobileIndicatorMode === val
                                      ? 'border-[#3b82f6] bg-[#eff6ff] text-[#2563eb]'
                                      : 'border-gray-200 text-gray-600'
                                  }`}
                                >
                                  {label}
                                </button>
                              ))}
                            </div>
                          </div>

                          {/* Mobile realtime panel mode */}
                          <div className="space-y-1">
                            <div className="font-medium text-gray-700">手机端「选型条件」面板形态</div>
                            <div className="grid grid-cols-3 gap-1">
                              {([
                                ['bottom-drawer', '底部抽屉'],
                                ['top-collapse', '顶部折叠'],
                                ['hidden', '自动隐藏'],
                              ] as [MobilePanelMode, string][]).map(([val, label]) => (
                                <button
                                  key={val}
                                  type="button"
                                  onClick={() => updateStepResponsive({ mobilePanelMode: val })}
                                  className={`py-1.5 px-1 rounded border text-[10px] font-medium ${
                                    stepLayoutCfg.responsive.mobilePanelMode === val
                                      ? 'border-[#3b82f6] bg-[#eff6ff] text-[#2563eb]'
                                      : 'border-gray-200 text-gray-600'
                                  }`}
                                >
                                  {label}
                                </button>
                              ))}
                            </div>
                          </div>

                          {/* Mobile toggles */}
                          <div className="space-y-1.5 pt-0.5">
                            <label className="flex items-center justify-between p-2 rounded bg-gray-50 border border-gray-200 cursor-pointer">
                              <span>手机端紧凑顶部横幅</span>
                              <input
                                type="checkbox"
                                checked={stepLayoutCfg.responsive.mobileCompactBanner}
                                onChange={(e) =>
                                  updateStepResponsive({ mobileCompactBanner: e.target.checked })
                                }
                                className="accent-[#2563eb]"
                              />
                            </label>
                            <label className="flex items-center justify-between p-2 rounded bg-gray-50 border border-gray-200 cursor-pointer">
                              <span>手机端底部操作栏吸底固定</span>
                              <input
                                type="checkbox"
                                checked={stepLayoutCfg.responsive.mobileStickyFooter}
                                onChange={(e) =>
                                  updateStepResponsive({ mobileStickyFooter: e.target.checked })
                                }
                                className="accent-[#2563eb]"
                              />
                            </label>
                          </div>
                        </div>
                      ),
                    },
                  ].map((acc, idx) => (
                    <div
                      key={acc.title}
                      data-guide-anchor={'anchorId' in acc ? acc.anchorId : undefined}
                      className={`border border-gray-200 rounded-xl bg-white overflow-hidden ${
                        'anchorId' in acc && highlightAnchorId === acc.anchorId
                          ? 'ring-2 ring-blue-500 ring-offset-1'
                          : ''
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setOpenLayoutAcc(openLayoutAcc === idx ? -1 : idx)}
                        className="w-full px-3.5 py-3 hover:bg-gray-50/70 text-left flex items-center justify-between"
                      >
                        <span className="font-bold text-[12px] text-gray-900">{acc.title}</span>
                        {openLayoutAcc === idx ? (
                          <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
                        ) : (
                          <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
                        )}
                      </button>
                      {openLayoutAcc === idx && (
                        <div className="px-3.5 pb-3.5 pt-1 border-t border-gray-100">{acc.body}</div>
                      )}
                    </div>
                  ))}

                {/* 公共设置：其他设置（品类开关在「产品智能选型」与「分步选型」间共用同一状态，联动前台品类入口） */}
                <div className="border border-gray-200 rounded-xl bg-white overflow-hidden">
                  <div className="px-3.5 py-2.5 bg-gray-50/60 border-b border-gray-100 flex items-center justify-between">
                    <span className="font-bold text-[12px] text-gray-900">其他设置</span>
                    <span className="px-1.5 py-0.5 rounded bg-blue-50 text-[#2563eb] text-[10px] font-medium">
                      通用
                    </span>
                  </div>
                  <div className="p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <div className="text-[11px] font-medium text-gray-800">品类开关</div>
                        <div className="text-[10px] text-gray-400 mt-0.5">
                          所有选型模式共用，控制前台品类展开入口
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setDraft((p) => ({
                            ...p,
                            featureFlags: {
                              ...p.featureFlags,
                              enableFloatingCategoryDock: !p.featureFlags.enableFloatingCategoryDock,
                            },
                          }))
                        }
                        className={`w-9 h-5 rounded-full transition-colors p-0.5 flex-shrink-0 ${
                          draft.featureFlags.enableFloatingCategoryDock
                            ? 'bg-[#2563eb]'
                            : 'bg-gray-300'
                        }`}
                      >
                        <span
                          className={`block w-4 h-4 rounded-full bg-white shadow transition-transform ${
                            draft.featureFlags.enableFloatingCategoryDock
                              ? 'translate-x-4'
                              : 'translate-x-0'
                          }`}
                        />
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Wide Right 1:1 Live Preview (~78-80% width) */}
              <div className="flex-1 min-w-0 w-full">
                <PortalPreviewPane
                  draft={draft}
                  stepPreview={layoutStepPreview}
                />
              </div>
            </div>
          </div>
        )}

        {/* TAB 6: 风格设置 (1:1 Exact Replication of Reference Screenshot 3: Narrow Left + Wide 1:1 Live Preview) */}
        {activeTab === '风格设置' && (
          <div className="space-y-4">
            {/* Top Blue Intro Banner */}
            <div className="px-4 py-3 rounded-lg bg-[#eff6ff] border border-[#bfdbfe] text-[#334155] flex items-center gap-2 text-[12px]">
              <Palette className="w-4 h-4 text-[#2563eb] flex-shrink-0" />
              <span>
                个性化定制系统外观风格，包括Logo、配色方案、渐变色彩、背景图片等视觉元素，打造独特的品牌形象。
              </span>
            </div>

            <div className="flex flex-col lg:flex-row gap-4 items-start">
              {/* Narrow Left Style Config Column (~276px, 1:1 proportion to reference screenshot 3) */}
              <div className="w-full lg:w-[272px] xl:w-[284px] flex-shrink-0 space-y-2.5">
                {/* Primary Mode Switcher (Plan C: Synced with Layout Tab) */}
                <div
                  data-guide-anchor="style-mode-switcher"
                  className={`p-1 rounded-xl bg-gray-100 border border-gray-200/80 grid grid-cols-2 gap-1 ${
                    highlightAnchorId === 'style-mode-switcher'
                      ? 'ring-2 ring-blue-500 ring-offset-2'
                      : ''
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setLayoutStepPreview(false)}
                    className={`py-2 px-2 rounded-lg text-[11px] font-semibold transition-all ${
                      !layoutStepPreview
                        ? 'bg-[#2563eb] text-white shadow-xs'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    产品智能选型
                  </button>
                  <button
                    type="button"
                    onClick={() => setLayoutStepPreview(true)}
                    className={`py-2 px-2 rounded-lg text-[11px] font-semibold transition-all flex items-center justify-center gap-1 ${
                      layoutStepPreview
                        ? 'bg-[#2563eb] text-white shadow-xs'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    <span>分步选型</span>
                    {!draft.stepWizard.enabled && (
                      <span
                        className={`text-[9px] px-1 rounded ${
                          layoutStepPreview
                            ? 'bg-white/20 text-white'
                            : 'bg-gray-200 text-gray-500'
                        }`}
                      >
                        未启
                      </span>
                    )}
                  </button>
                </div>

                {[
                  {
                    title: '主题色设置',
                    Icon: Palette,
                    content: (
                      <div className="space-y-3.5">
                        {/* 预设颜色: 3-col x 8 swatch cards */}
                        <div className="space-y-2">
                          <div className="text-[11px] font-medium text-gray-600">预设颜色</div>
                          <div className="grid grid-cols-3 gap-2">
                            {COLOR_PRESETS.map((c) => {
                              const active =
                                draft.style.primaryColor.toLowerCase() === c.hex.toLowerCase();
                              return (
                                <button
                                  key={c.hex}
                                  type="button"
                                  onClick={() =>
                                    setDraft((p) => ({
                                      ...p,
                                      style: { ...p.style, primaryColor: c.hex },
                                    }))
                                  }
                                  className={`p-1.5 rounded-lg border flex flex-col items-center gap-1.5 transition-all bg-white ${
                                    active
                                      ? 'border-gray-900 ring-1 ring-gray-900/15'
                                      : 'border-gray-200 hover:border-gray-300'
                                  }`}
                                >
                                  <span
                                    className="w-full h-5 rounded"
                                    style={{ backgroundColor: c.hex }}
                                  />
                                  <span className="text-[11px] text-gray-700 font-medium leading-none pb-0.5">
                                    {c.name}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* 自定义颜色 */}
                        <div className="pt-3 border-t border-gray-100 space-y-1.5">
                          <div className="text-[11px] font-medium text-gray-600">自定义颜色</div>
                          <div className="flex items-center gap-2">
                            <label className="relative w-14 h-7 rounded border border-gray-200 overflow-hidden cursor-pointer flex items-center justify-center flex-shrink-0">
                              <input
                                type="color"
                                value={draft.style.primaryColor}
                                onChange={(e) =>
                                  setDraft((p) => ({
                                    ...p,
                                    style: { ...p.style, primaryColor: e.target.value },
                                  }))
                                }
                                className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                              />
                              <span
                                className="w-full h-full block"
                                style={{ backgroundColor: draft.style.primaryColor }}
                              />
                            </label>
                            <input
                              value={draft.style.primaryColor}
                              onChange={(e) =>
                                setDraft((p) => ({
                                  ...p,
                                  style: { ...p.style, primaryColor: e.target.value },
                                }))
                              }
                              placeholder="#3b82f6"
                              className="flex-1 min-w-0 h-7 px-2.5 border border-gray-200 rounded font-mono text-[11px] text-gray-700"
                            />
                          </div>
                          <div className="text-[10px] text-gray-400">
                            当前主题色将应用于按钮、链接等交互元素
                          </div>
                        </div>

                        {/* 效果预览 */}
                        <div className="pt-1 space-y-1.5">
                          <div className="text-[11px] font-medium text-gray-600">效果预览</div>
                          <div className="p-3 rounded-lg bg-white border border-gray-200 space-y-2.5">
                            <div>
                              <span
                                className="inline-block px-3.5 py-1 rounded-md text-white font-semibold text-[11px]"
                                style={{ backgroundColor: draft.style.primaryColor }}
                              >
                                主要按钮
                              </span>
                            </div>
                            <div className="flex items-center gap-2.5">
                              <span
                                className="px-2 py-0.5 rounded-full text-white text-[10px] font-medium"
                                style={{ backgroundColor: draft.style.primaryColor }}
                              >
                                徽章
                              </span>
                              <span
                                className="text-[11px] font-medium"
                                style={{ color: draft.style.primaryColor }}
                              >
                                链接文本
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    ),
                  },
                  {
                    title: '页面背景设置',
                    Icon: ImageIcon,
                    content: (
                      <div className="space-y-3">
                        <div className="grid grid-cols-2 rounded-md border border-gray-200 overflow-hidden">
                          {([
                            ['solid', '纯色背景'],
                            ['image', '图片背景'],
                          ] as const).map(([m, label]) => (
                            <button
                              key={m}
                              type="button"
                              onClick={() =>
                                setDraft((p) => ({ ...p, style: { ...p.style, pageBgMode: m } }))
                              }
                              className={`py-1.5 text-[11px] font-medium ${
                                draft.style.pageBgMode === m
                                  ? 'bg-[#2563eb] text-white'
                                  : 'bg-white text-gray-600'
                              }`}
                            >
                              {label}
                            </button>
                          ))}
                        </div>

                        {draft.style.pageBgMode === 'solid' ? (
                          <div className="space-y-2">
                            <div className="flex items-center gap-2">
                              <input
                                type="color"
                                value={draft.style.pageBgColor}
                                onChange={(e) =>
                                  setDraft((p) => ({
                                    ...p,
                                    style: { ...p.style, pageBgColor: e.target.value },
                                  }))
                                }
                                className="w-8 h-7 rounded border border-gray-200 cursor-pointer"
                              />
                              <input
                                value={draft.style.pageBgColor}
                                onChange={(e) =>
                                  setDraft((p) => ({
                                    ...p,
                                    style: { ...p.style, pageBgColor: e.target.value },
                                  }))
                                }
                                className="flex-1 h-7 px-2 border border-gray-200 rounded font-mono text-[11px]"
                              />
                            </div>
                            <div className="grid grid-cols-2 gap-1.5">
                              {['#ffffff', '#f8fafc', '#f3f4f6', '#eff6ff'].map((hex) => (
                                <button
                                  key={hex}
                                  type="button"
                                  onClick={() =>
                                    setDraft((p) => ({ ...p, style: { ...p.style, pageBgColor: hex } }))
                                  }
                                  className="px-2 py-1 rounded border border-gray-200 font-mono text-[10px] text-gray-700"
                                  style={{ backgroundColor: hex }}
                                >
                                  {hex}
                                </button>
                              ))}
                            </div>
                          </div>
                        ) : (
                          <div className="space-y-2.5">
                            <label className="block border-2 border-dashed border-gray-200 hover:border-blue-300 rounded-lg p-3 text-center text-gray-400 hover:text-blue-600 text-[11px] cursor-pointer transition-colors">
                              <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={(e) => {
                                  const file = e.target.files?.[0];
                                  if (!file) return;
                                  const reader = new FileReader();
                                  reader.onload = () => {
                                    if (typeof reader.result === 'string') {
                                      updateStyle({ pageBgImageUrl: reader.result });
                                      showToast('背景图已上传并实时预览', 'success');
                                    }
                                  };
                                  reader.readAsDataURL(file);
                                }}
                              />
                              <Upload className="w-4 h-4 mx-auto mb-1" />
                              <div>{draft.style.pageBgImageUrl ? '已上传背景图（点击更换）' : '点击上传行业背景图'}</div>
                            </label>
                            <div className="flex gap-1.5">
                              <button
                                type="button"
                                onClick={() => updateStyle({ pageBgImageUrl: '/assets/relay-1.png' })}
                                className="flex-1 py-1 rounded border border-gray-200 bg-gray-50 hover:bg-blue-50 text-[10px] text-gray-600"
                              >
                                使用示例工业背景
                              </button>
                              {draft.style.pageBgImageUrl && (
                                <button
                                  type="button"
                                  onClick={() => updateStyle({ pageBgImageUrl: '' })}
                                  className="px-2 py-1 rounded border border-red-200 text-[10px] text-red-500"
                                >
                                  清除
                                </button>
                              )}
                            </div>
                            <div>
                              <label className="block text-[11px] text-gray-600 mb-1">
                                背景透明度：{draft.style.heroBgOpacity}%
                              </label>
                              <input
                                type="range"
                                min={0}
                                max={100}
                                value={draft.style.heroBgOpacity}
                                onChange={(e) =>
                                  updateStyle({ heroBgOpacity: Number(e.target.value) })
                                }
                                className="w-full accent-[#2563eb]"
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    ),
                  },
                  {
                    title: '网站头部和底部',
                    Icon: PanelTop,
                    content: (
                      <div className="space-y-2.5">
                        <label className="flex items-center justify-between p-2.5 rounded-lg bg-gray-50 border border-gray-200 text-[11px] cursor-pointer">
                          <span className="font-medium text-gray-800">显示头部和底部</span>
                          <input
                            type="checkbox"
                            checked={draft.style.showSiteHeaderFooter}
                            onChange={(e) =>
                              updateStyle({ showSiteHeaderFooter: e.target.checked })
                            }
                            className="accent-[#2563eb]"
                          />
                        </label>
                        <div className="flex items-center gap-2 text-[11px]">
                          <span className="text-gray-600 whitespace-nowrap">距顶部：</span>
                          <input
                            type="number"
                            min={0}
                            max={160}
                            value={draft.style.headerTopOffset}
                            onChange={(e) => updateStyle({ headerTopOffset: e.target.value })}
                            className="flex-1 min-w-0 h-7 px-2 border border-gray-200 rounded"
                          />
                          <span className="text-gray-400">px</span>
                        </div>
                      </div>
                    ),
                  },
                  {
                    title: '视觉细节设置',
                    Icon: Sparkles,
                    content: (
                      <div className="space-y-2.5">
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="block text-[11px] text-gray-600 mb-1">圆角</label>
                            <input
                              value={draft.style.visualRadius}
                              onChange={(e) => updateStyle({ visualRadius: e.target.value })}
                              placeholder="12px"
                              className="w-full h-7 px-2 border border-gray-200 rounded text-[11px]"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] text-gray-600 mb-1">间距</label>
                            <input
                              value={draft.style.visualGap}
                              onChange={(e) => updateStyle({ visualGap: e.target.value })}
                              placeholder="16px"
                              className="w-full h-7 px-2 border border-gray-200 rounded text-[11px]"
                            />
                          </div>
                        </div>
                        <div>
                          <label className="block text-[11px] text-gray-600 mb-1">
                            阴影：{['默认', '无阴影', '轻微', '明显'][draft.style.visualShadow] ?? '默认'}
                          </label>
                          <input
                            type="range"
                            min={0}
                            max={3}
                            value={draft.style.visualShadow}
                            onChange={(e) => updateStyle({ visualShadow: Number(e.target.value) })}
                            className="w-full accent-[#2563eb]"
                          />
                          <div className="flex justify-between text-[10px] text-gray-400 mt-0.5">
                            <span>默认</span>
                            <span>无阴影</span>
                            <span>轻微</span>
                            <span>明显</span>
                          </div>
                        </div>
                      </div>
                    ),
                  },
                ].map(({ title, Icon, content }, idx) => (
                  <div key={title} className="border border-gray-200 rounded-xl bg-white overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setOpenStyleAcc(openStyleAcc === idx ? -1 : idx)}
                      className="w-full px-3.5 py-3 hover:bg-gray-50/70 text-left flex items-center justify-between transition-colors"
                    >
                      <span className="font-bold text-[12px] text-gray-900 flex items-center gap-2">
                        <Icon className="w-3.5 h-3.5 text-gray-500" />
                        <span>{title}</span>
                      </span>
                      {openStyleAcc === idx ? (
                        <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
                      ) : (
                        <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
                      )}
                    </button>
                    {openStyleAcc === idx && (
                      <div className="px-3.5 pb-3.5 pt-2 border-t border-gray-100">{content}</div>
                    )}
                  </div>
                ))}
              </div>

              {/* Wide Right 1:1 Live Preview (~78-80% width) */}
              <div className="flex-1 min-w-0 w-full">
                <PortalPreviewPane
                  draft={draft}
                  stepPreview={layoutStepPreview}
                />
              </div>
            </div>
          </div>
        )}

        {/* TAB 7: 语言与文字 (Key-Value Original -> Modified Rows + Search) */}
        {activeTab === '语言与文字' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-gray-50 border border-gray-200">
              <div>
                <span className="text-gray-500">当前语言：</span>
                <strong className="text-gray-900">中文简体</strong>
              </div>
              <div className="relative w-72">
                <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  value={copySearch}
                  onChange={(e) => setCopySearch(e.target.value)}
                  placeholder="请输入您要搜索的内容"
                  className="w-full h-8 pl-8 pr-3 border border-gray-300 rounded-md bg-white"
                />
              </div>
            </div>

            <div className="space-y-2.5">
              {COPY_KEY_ROWS.filter(
                (r) =>
                  !copySearch.trim() ||
                  `${r.key} ${r.defaultVal} ${draft.copy[r.copyField]}`
                    .toLowerCase()
                    .includes(copySearch.trim().toLowerCase())
              ).map((row) => (
                <div
                  key={row.key}
                  className="grid grid-cols-1 md:grid-cols-12 gap-2 items-center p-2.5 rounded-lg border border-gray-200 bg-white"
                >
                  <span className="md:col-span-2 font-mono text-[11px] text-gray-500 truncate">
                    {row.key}
                  </span>
                  <input
                    disabled
                    value={row.defaultVal}
                    className="md:col-span-4 h-8 px-2.5 rounded bg-gray-100 border border-gray-200 text-gray-500"
                  />
                  <span className="md:col-span-1 text-center text-gray-400">修改成</span>
                  <input
                    value={String(draft.copy[row.copyField])}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        copy: { ...prev.copy, [row.copyField]: e.target.value },
                      }))
                    }
                    className="md:col-span-5 h-8 px-2.5 rounded border border-blue-200 focus:border-blue-500 outline-none"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 8: 深度配置 (4 Full Sections + Interactive Edit Modals) */}
        {activeTab === '深度配置' && (
          <DeepConfigTab
            draft={draft}
            setDraft={setDraft}
            onExportJson={exportConfigJson}
            onResetDefault={resetConfig}
            showToast={showToast}
            highlightAnchorId={highlightAnchorId}
          />
        )}
      </div>

      {/* Bottom Action Bar (返回 / 保存并预览 / 保存 on Tabs 3-8) */}
      {showFooterBar && (
        <div className="pt-4 border-t border-gray-200 flex items-center justify-end gap-2.5">
          <button
            onClick={onBackToList}
            className="h-9 px-4 rounded-md border border-gray-300 bg-white text-xs text-gray-700 hover:bg-gray-100"
          >
            返回
          </button>
          <button
            onClick={() => handleSave(true)}
            className="h-9 px-4 rounded-md bg-[#2b8fd6] hover:bg-[#227cb9] text-white text-xs font-semibold"
          >
            保存并预览
          </button>
          <button
            onClick={() => handleSave(false)}
            className="h-9 px-5 rounded-md bg-[#2563eb] hover:bg-blue-700 text-white text-xs font-semibold"
          >
            保存
          </button>
        </div>
      )}

      {/* Touchpoint Field & Alias Config Modal (`服务配置：<名称>`) */}
      {tpModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-200 flex items-center justify-between">
              <h3 className="font-bold text-sm text-gray-900">服务配置：{tpModal.name}</h3>
              <button onClick={() => setTpModal(null)} className="p-1 rounded hover:bg-gray-100">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-4 text-xs">
              <div className="flex items-center gap-2">
                <select
                  value={newTpField}
                  onChange={(e) => setNewTpField(e.target.value)}
                  className="flex-1 h-8 px-2.5 border border-gray-300 rounded-md bg-white"
                >
                  {AVAILABLE_TP_FIELDS.map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
                <button
                  onClick={() => {
                    const cur = tpFieldsMap[tpModal.id] ?? [];
                    if (!cur.includes(newTpField)) {
                      setTpFieldsMap((prev) => ({
                        ...prev,
                        [tpModal.id]: [...cur, newTpField],
                      }));
                    }
                  }}
                  className="h-8 px-3 rounded-md bg-[#2563eb] text-white font-semibold flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" /> 添加字段
                </button>
              </div>

              <div className="space-y-2 max-h-60 overflow-y-auto">
                {(tpFieldsMap[tpModal.id] ?? []).map((f) => (
                  <div
                    key={f}
                    className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-blue-50/60 border border-blue-100"
                  >
                    <span className="font-semibold text-blue-900">{f}</span>
                    <div className="flex items-center gap-2">
                      {'hasAliases' in tpModal && tpModal.hasAliases && (
                        <input
                          maxLength={10}
                          value={tpAliases[`${tpModal.id}:${f}`] ?? ''}
                          onChange={(e) =>
                            setTpAliases((prev) => ({
                              ...prev,
                              [`${tpModal.id}:${f}`]: e.target.value,
                            }))
                          }
                          placeholder="请输入别名"
                          className="w-28 h-7 px-2 border border-gray-300 rounded bg-white text-[11px]"
                        />
                      )}
                      <button
                        onClick={() =>
                          setTpFieldsMap((prev) => ({
                            ...prev,
                            [tpModal.id]: (prev[tpModal.id] ?? []).filter((x) => x !== f),
                          }))
                        }
                        className="text-gray-400 hover:text-red-600"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="px-5 py-3 border-t border-gray-200 bg-gray-50 flex justify-end gap-2">
              <button
                onClick={() => setTpModal(null)}
                className="h-8 px-4 rounded-md border border-gray-300 text-xs text-gray-700"
              >
                取 消
              </button>
              <button
                onClick={() => {
                  showToast(`已保存「${tpModal.name}」字段配置`, 'success');
                  setTpModal(null);
                }}
                className="h-8 px-4 rounded-md bg-[#2563eb] text-white text-xs font-semibold"
              >
                确 定
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
