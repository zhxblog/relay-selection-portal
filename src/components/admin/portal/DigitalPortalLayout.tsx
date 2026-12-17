import React, { useState } from 'react';
import {
  Search,
  Bell,
  ChevronDown,
  MapPin,
  PlayCircle,
  CreditCard,
  QrCode,
  Sliders,
  Calculator,
  ClipboardList,
  ArrowLeft,
  HelpCircle,
  ArrowUp,
  Sparkles,
  History,
} from 'lucide-react';
import { useSystemConfig } from '../../../context/SystemConfigContext';
import { CHANGELOG_ENTRIES } from '../../../data/changelog';
import { ChangelogGuideTarget } from '../../../types';
import { ChangelogDrawer } from './ChangelogDrawer';

export type PortalSubPage = 'filter-list' | 'filter-setting' | 'sample-form' | 'inquiry-form';

interface Props {
  activeSubPage: PortalSubPage;
  onSelectSubPage: (page: PortalSubPage) => void;
  onBackToFrontend: () => void;
  onSelectGuide?: (guide: ChangelogGuideTarget) => void;
  breadcrumbLeaf: string;
  showVideoGuide?: boolean;
  children: React.ReactNode;
}

const TOP_NAV_ITEMS = [
  '概况',
  '网站管理',
  '营销管理',
  '客户管理',
  '业务中心',
  '服务中心',
  '安全中心',
  '数据分析',
  '管理设置',
];

const SIDEBAR_GROUPS = [
  {
    id: 'order',
    title: '订购支付',
    icon: CreditCard,
    items: [
      { id: 'order-process', label: '订单处理' },
      { id: 'order-shipping', label: '物流配送' },
      { id: 'order-pay', label: '支付方式' },
      { id: 'order-flow', label: '流程设置' },
      { id: 'order-trade', label: '交易设置' },
    ],
  },
  {
    id: 'code',
    title: '生码管理',
    icon: QrCode,
    items: [
      { id: 'code-batch', label: '批次产品管理' },
      { id: 'code-gen', label: '批量生码' },
      { id: 'code-tpl', label: '防伪码模版' },
    ],
  },
  {
    id: 'filter',
    title: '产品智能选型',
    icon: Sliders,
    items: [
      { id: 'filter-list', label: '筛选配置' },
      { id: 'sample-form', label: '样品申请表单' },
      { id: 'inquiry-form', label: '提交询价表单' },
    ],
  },
  {
    id: 'calc',
    title: '产品计算器',
    icon: Calculator,
    items: [{ id: 'calc-main', label: '产品计算器' }],
  },
  {
    id: 'proj',
    title: '项目进展查询',
    icon: ClipboardList,
    items: [
      { id: 'proj-cfg', label: '项目配置' },
      { id: 'proj-info', label: '项目信息' },
    ],
  },
];

export const DigitalPortalLayout: React.FC<Props> = ({
  activeSubPage,
  onSelectSubPage,
  onBackToFrontend,
  onSelectGuide,
  breadcrumbLeaf,
  showVideoGuide = true,
  children,
}) => {
  const { config, showToast } = useSystemConfig();
  const [activeTopNav, setActiveTopNav] = useState('业务中心');
  // Collapsed by default just like the live Digital Portal screenshots!
  const [helperCollapsed, setHelperCollapsed] = useState(true);
  const [changelogOpen, setChangelogOpen] = useState(false);

  const isFilterActive = activeSubPage === 'filter-list' || activeSubPage === 'filter-setting';

  return (
    <div className="h-screen overflow-hidden bg-white flex flex-col text-gray-800">
      {/* Top 60px Cyan-to-Blue Gradient Navbar — all 10 nav items + AI + account fit cleanly at 1440px */}
      <header
        className="h-[60px] flex-shrink-0 text-white px-4 flex items-center justify-between z-40 shadow-xs"
        style={{
          background: 'linear-gradient(90deg, #1ea7c6 0%, #2b8fd6 52%, #3d8ae0 100%)',
        }}
      >
        <div className="flex items-center gap-3 min-w-0">
          {/* Brand Logo */}
          <div className="flex items-center gap-2 flex-shrink-0 pr-3">
            <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center font-bold text-xs">
              CE
            </div>
            <div className="leading-tight">
              <div className="font-bold text-[15px] tracking-wide">数字门户</div>
              <div className="text-[8px] tracking-widest opacity-85">CE DIGITAL PORTAL</div>
            </div>
          </div>

          {/* 9 Nav Items + AI */}
          <nav className="flex items-center h-[60px]">
            {TOP_NAV_ITEMS.map((item) => {
              const active = activeTopNav === item;
              return (
                <button
                  key={item}
                  onClick={() => {
                    setActiveTopNav(item);
                    if (item !== '业务中心') {
                      showToast(`演示后台聚焦「业务中心 → 产品智能选型」`, 'info');
                    }
                  }}
                  className={`relative h-[60px] px-3 text-[13px] font-medium whitespace-nowrap transition-colors ${
                    active ? 'bg-white/15 text-white font-semibold' : 'text-white/90 hover:bg-white/10'
                  }`}
                >
                  {item}
                  {active && (
                    <span className="absolute bottom-0 left-2.5 right-2.5 h-[3px] bg-white rounded-t-full" />
                  )}
                </button>
              );
            })}
            <button
              onClick={() => showToast('AI 助手已就绪', 'info')}
              title="AI"
              className="h-[60px] px-3 flex items-center gap-1 text-[13px] font-bold text-white/95 hover:bg-white/10 whitespace-nowrap"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>AI</span>
            </button>
          </nav>
        </div>

        {/* Right Utility Icons + Account + Back to Frontend */}
        <div className="flex items-center gap-2 flex-shrink-0">
          <button
            onClick={() => showToast('全局搜索（演示）', 'info')}
            className="p-1.5 rounded hover:bg-white/15"
            title="搜索"
          >
            <Search className="w-4 h-4" />
          </button>
          <button
            onClick={() => showToast('暂无未读系统通知', 'info')}
            className="p-1.5 rounded hover:bg-white/15"
            title="系统通知"
          >
            <Bell className="w-4 h-4" />
          </button>
          <div className="hidden xl:flex items-center gap-1 text-xs text-white/95 px-2 py-1 rounded hover:bg-white/10 cursor-pointer">
            <span>readmin@300.cn</span>
            <ChevronDown className="w-3.5 h-3.5 opacity-80" />
          </div>
          <button
            onClick={onBackToFrontend}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded bg-white text-[#2b8fd6] hover:bg-blue-50 text-xs font-semibold shadow-xs transition-colors whitespace-nowrap"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>返回前台</span>
          </button>
        </div>
      </header>

      {/* Body: 180px Left Sidebar + Main Column */}
      <div className="flex-1 flex min-h-0 overflow-hidden">
        {/* Left Sidebar (180px) */}
        <aside className="w-[180px] flex-shrink-0 bg-white border-r border-gray-200 flex flex-col select-none overflow-y-auto">
          <div className="px-4 py-3.5 border-b border-gray-100 font-bold text-sm text-gray-900">
            业务中心
          </div>
          <div className="py-3 space-y-4">
            {SIDEBAR_GROUPS.map((group) => {
              const Icon = group.icon;
              const isGroupActive = group.id === 'filter';
              return (
                <div key={group.id}>
                  <div
                    className={`px-4 py-1.5 flex items-center gap-2 text-xs font-semibold ${
                      isGroupActive ? 'text-[#2b8fd6]' : 'text-gray-700'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 flex-shrink-0" />
                    <span>{group.title}</span>
                  </div>
                  <div className="mt-1 space-y-0.5">
                    {group.items.map((item) => {
                      const active =
                        (item.id === 'filter-list' && isFilterActive) ||
                        item.id === activeSubPage;
                      return (
                        <button
                          key={item.id}
                          onClick={() => {
                            if (
                              item.id === 'filter-list' ||
                              item.id === 'sample-form' ||
                              item.id === 'inquiry-form'
                            ) {
                              onSelectSubPage(item.id);
                            } else {
                              showToast(`当前演示聚焦「产品智能选型」模块（${item.label}为门户占位菜单）`, 'info');
                            }
                          }}
                          className={`w-full text-left pl-9 pr-3 py-2 text-xs transition-colors ${
                            active
                              ? 'bg-[#eff6ff] text-[#2b8fd6] font-semibold border-r-2 border-[#2b8fd6]'
                              : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                          }`}
                        >
                          {item.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </aside>

        {/* Main Content Column — clean white canvas matching Screenshots 1-3 */}
        <div className="flex-1 min-w-0 flex flex-col bg-white overflow-hidden">
          {/* Fixed 53px Breadcrumb Bar */}
          <div className="h-[53px] flex-shrink-0 bg-white border-b border-gray-100 px-6 flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs text-gray-500">
              <MapPin className="w-3.5 h-3.5 text-[#2b8fd6]" />
              <span>首页</span>
              <span>&gt;</span>
              <span>业务中心</span>
              <span>&gt;</span>
              <span>产品智能选型</span>
              <span>&gt;</span>
              <span className="text-gray-800 font-medium">{breadcrumbLeaf}</span>
            </div>
            <div className="flex items-center gap-4">
              <button
                onClick={() => setChangelogOpen(true)}
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-blue-50 hover:bg-blue-100 text-[#2563eb] border border-blue-200 text-xs font-semibold transition-colors"
              >
                <History className="w-3.5 h-3.5" />
                <span>迭代记录 ({CHANGELOG_ENTRIES[0]?.version ?? config.version})</span>
              </button>
              {showVideoGuide && (
                <button
                  onClick={() => showToast('正在打开「产品智能选型 2.0」视频快速上手教程', 'info')}
                  className="flex items-center gap-1.5 text-xs text-gray-600 hover:text-[#2b8fd6] font-medium"
                >
                  <PlayCircle className="w-4 h-4" />
                  <span>视频快速上手</span>
                </button>
              )}
            </div>
          </div>

          {/* Independently Scrollable Page Content */}
          <div className="flex-1 overflow-y-auto px-6 py-4">{children}</div>
        </div>
      </div>

      {/* Floating Right Helper Dock (Collapsed to sleek blue `<` edge tab by default, exact match!) */}
      <div className="fixed right-0 top-1/2 -translate-y-1/2 z-30 flex items-center">
        {!helperCollapsed && (
          <div className="bg-white border border-gray-200 rounded-l-xl shadow-lg py-2 px-1.5 flex flex-col items-center gap-3 text-[10px] text-gray-600">
            <button
              onClick={() => showToast('运营助手：可快速诊断选型配置与表单数据', 'info')}
              className="flex flex-col items-center gap-0.5 hover:text-[#2b8fd6]"
            >
              <div className="w-7 h-7 rounded-full bg-blue-50 text-[#2b8fd6] flex items-center justify-center font-bold">
                99+
              </div>
              <span>业务</span>
            </button>
            <button
              onClick={() => showToast('帮助文档中心', 'info')}
              className="flex flex-col items-center gap-0.5 hover:text-[#2b8fd6]"
            >
              <HelpCircle className="w-4 h-4" />
              <span>帮助</span>
            </button>
            <button
              onClick={() => setHelperCollapsed(true)}
              className="flex flex-col items-center gap-0.5 hover:text-[#2b8fd6]"
            >
              <ArrowUp className="w-4 h-4" />
              <span>收起</span>
            </button>
          </div>
        )}
        <button
          onClick={() => setHelperCollapsed((v) => !v)}
          className="w-5 h-12 bg-[#3b82f6] hover:bg-blue-600 text-white rounded-l-md flex items-center justify-center text-xs shadow-md"
          title={helperCollapsed ? '展开运营助手' : '收起运营助手'}
        >
          {helperCollapsed ? '<' : '>'}
        </button>
      </div>
      <ChangelogDrawer
        open={changelogOpen}
        onClose={() => setChangelogOpen(false)}
        onSelectGuide={onSelectGuide}
      />
    </div>
  );
};
