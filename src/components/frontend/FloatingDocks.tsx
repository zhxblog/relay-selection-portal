import React, { useState } from 'react';
import {
  LayoutGrid,
  Settings,
  X,
  Sparkles,
  CheckCircle2,
  UserRound,
} from 'lucide-react';
import { useSystemConfig } from '../../context/SystemConfigContext';
import { useCommerce } from '../../context/CommerceContext';

interface Props {
  onOpenTouchpointDrawer: () => void;
  onOpenQuickPasscode: () => void;
  onOpenSystemPasscode: () => void;
}

export const FloatingDocks: React.FC<Props> = ({
  onOpenSystemPasscode,
}) => {
  const { config } = useSystemConfig();
  const { activeMainView, setActiveMainView, setCsOpen } = useCommerce();
  const [categoryDrawerOpen, setCategoryDrawerOpen] = useState(false);
  const [showWizardHint, setShowWizardHint] = useState(true);

  return (
    <>
      {/* Middle-Left Floating Vertical Category Pill: 66x132px, py-4 px-3, gap-2, 40x40 blue box, 20px icon, 12px text */}
      {config.featureFlags.enableFloatingCategoryDock && (
        <button
          onClick={() => setCategoryDrawerOpen(true)}
          title="产品品类"
          className="fixed left-2.5 top-[34%] z-40 w-[66px] py-4 px-3 bg-white border border-gray-200/90 shadow-lg hover:shadow-xl rounded-[10px] flex flex-col items-center gap-2 transition-all"
        >
          <div
            className="w-10 h-10 rounded-[10px] text-white flex items-center justify-center shadow-xs"
            style={{ backgroundColor: config.style.primaryColor }}
          >
            <LayoutGrid className="w-5 h-5" />
          </div>
          <span className="text-xs leading-4 font-medium text-gray-700 [writing-mode:vertical-rl] tracking-widest">
            品类
          </span>
          <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
        </button>
      )}

      {/* Bottom-Left System Config Icon Button (管理入口与快捷入口按需求暂隐藏) */}
      <div className="fixed left-3 bottom-6 z-40 flex flex-col gap-2.5">
        <button
          onClick={onOpenSystemPasscode}
          title="系统配置（后台管理 · 口令 12345678）"
          aria-label="系统配置"
          className="w-10 h-10 rounded-full bg-white border border-gray-200 shadow-md hover:shadow-lg hover:border-blue-500 text-gray-500 hover:text-blue-600 flex items-center justify-center transition-all"
        >
          <Settings className="w-4 h-4" />
        </button>
      </div>

      {/* Category Drawer */}
      {categoryDrawerOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 flex">
          <div className="w-80 bg-white h-full shadow-2xl flex flex-col">
            <div className="px-5 py-4 border-b border-gray-200 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-base text-gray-900">产品品类</h3>
                <p className="text-xs text-gray-500">共 {config.categories.length} 个品类</p>
              </div>
              <button
                onClick={() => setCategoryDrawerOpen(false)}
                className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
              {config.categories.map((cat) => (
                <button
                  key={cat.id}
                  disabled={!cat.enabled}
                  onClick={() => setCategoryDrawerOpen(false)}
                  className={`w-full text-left p-4 rounded-xl border transition-all ${
                    cat.enabled
                      ? 'border-blue-500 bg-blue-50/70'
                      : 'border-gray-200 bg-gray-50 opacity-55 cursor-not-allowed'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-semibold text-sm text-gray-900">{cat.name}</span>
                    {cat.enabled ? (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                        <CheckCircle2 className="w-3 h-3" /> 当前启用
                      </span>
                    ) : (
                      <span className="text-xs text-gray-500 bg-gray-200 px-2 py-0.5 rounded-full">
                        示例 · 停用
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-gray-500 line-clamp-2">{cat.description}</p>
                </button>
              ))}
            </div>
          </div>
          <div className="flex-1" onClick={() => setCategoryDrawerOpen(false)} />
        </div>
      )}

      {/* Bottom-Right Floating Prompt & 64x64 Avatar (Exact match) */}
      <div className="fixed right-5 bottom-6 z-40 flex flex-col items-end gap-3">
        {showWizardHint &&
          config.stepWizard.mode === 'both' &&
          activeMainView !== 'smart-wizard' &&
          config.featureFlags.enableSmartSelection &&
          config.stepWizard.enabled && (
          <div className="relative">
            <button
              onClick={() => setActiveMainView('smart-wizard')}
              className="px-5 py-2.5 rounded-lg text-white shadow-lg hover:opacity-95 transition-opacity flex items-center gap-2 text-left"
              style={{
                background: `linear-gradient(135deg, ${config.style.seriesGradient[0]}, ${config.style.seriesGradient[1]})`,
              }}
            >
              <Sparkles className="w-4 h-4 flex-shrink-0" />
              <div className="leading-tight">
                <div className="text-sm font-medium">不知道如何选择？</div>
                <div className="text-xs text-blue-100 mt-0.5">点击使用智能选型向导</div>
              </div>
            </button>
            <button
              onClick={() => setShowWizardHint(false)}
              aria-label="关闭选型提示"
              className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-slate-800 text-white flex items-center justify-center shadow hover:bg-slate-700"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        )}

        {config.featureFlags.enableCustomerService && (
          <div className="flex items-center gap-3">
            <button
              onClick={() => setCsOpen(true)}
              className="px-4 py-2 rounded-lg bg-slate-800 text-white text-sm font-medium shadow-lg hover:bg-slate-700 transition-colors"
            >
              需要帮助？点击咨询
            </button>
            <button
              onClick={() => setCsOpen(true)}
              aria-label="打开智慧客服"
              className="relative w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-xl ring-4 ring-blue-100 hover:scale-105 transition-transform flex items-center justify-center"
            >
              <UserRound className="w-7 h-7" />
              <span className="absolute -top-0.5 -right-0.5 w-6 h-6 rounded-full bg-red-500 text-white text-xs font-bold flex items-center justify-center border-2 border-white">
                3
              </span>
            </button>
          </div>
        )}
      </div>
    </>
  );
};
